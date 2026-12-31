// The consumer supplies both the comparison and exact service IDs it trusts.
import {isDeepStrictEqual} from 'node:util'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {connect} from './client.mjs'

export async function choose(origin, request, allowed) {
  const {input, output, checks} = request
  const label = value => typeof value === 'string' && /^[a-z][a-z0-9._-]{0,63}$/.test(value)
  if (!label(input) || !label(output) || !Array.isArray(checks) ||
      checks.length < 1 || checks.length > 16 ||
      checks.some(c => !c || !Object.hasOwn(c,'value') || !Object.hasOwn(c,'expected'))) {
    throw Error('Provide type labels and 1 to 16 checks with value and expected')
  }
  const trusted = new Set(allowed)
  if (!trusted.size || trusted.size > 8) throw Error('Specify 1 to 8 approved leaf IDs')
  const {discover, call} = connect(origin)
  const catalog = await discover(input, output)
  const reports = []
  for (const item of catalog) {
    if (!trusted.has(item.id) || item.steps) continue
    let passed = 0
    let status = 'pass'
    for (const check of checks) {
      try {
        const result = await call(item.id, check.value)
        if (!isDeepStrictEqual(result, check.expected)) {
          status = 'mismatch'
          break
        }
        passed++
      } catch {
        status = 'call-failed'
        break
      }
    }
    reports.push({id:item.id, name:item.name, passed, status})
  }
  const matches = reports.filter(r => r.status === 'pass')
  const decision = matches.length === 1 ? 'selected' : matches.length ? 'tie' : 'none'
  return {decision, selected:decision === 'selected' ? matches[0].id : null, reports,
    skipped: [...trusted].filter(id => !reports.some(r => r.id === id))}
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [origin, file, ...ids] = process.argv.slice(2)
  const request = JSON.parse(readFileSync(file, 'utf8'))
  console.log(JSON.stringify(await choose(origin, request, ids), null, 2))
}
