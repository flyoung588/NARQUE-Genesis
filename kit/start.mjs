// Local comparison. The command line, never the input document, selects trusted code.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import {readFileSync, mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {choose} from './choose.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const [file, ...modules] = process.argv.slice(2)
const request = JSON.parse(readFileSync(file || join(root,'order.json'),'utf8'))
const paths = modules.length ? modules.map(m=>resolve(m)) : ['sorted','stable'].map(n=>join(root,n+'.mjs'))
if (paths.length > 8) throw Error('At most eight trusted modules')
const work = mkdtempSync(join(tmpdir(),'narque-'))
const children = []
async function launch(name,...args) {
  const child = spawn(process.execPath,[join(root,name),...args],{cwd:work,stdio:['ignore','pipe','inherit']})
  children.push(child)
  const lines = createInterface({input:child.stdout})
  const timer = setTimeout(()=>child.kill('SIGKILL'),10000)
  try {
    const [line] = await Promise.race([once(lines,'line'),once(child,'exit').then(()=>{
      throw Error(name+' exited before ready')
    })])
    return line
  } finally { clearTimeout(timer) }
}
const stop = () => { for (const child of children) child.kill('SIGKILL') }
process.once('SIGINT',stop)
process.once('SIGTERM',stop)
try {
  const origin = await launch('host.mjs')
  const ids = []
  for (const path of paths) {
    const reply = await launch('client.mjs',origin,'serve',path,ids.length+'.key','1')
    ids.push(JSON.parse(reply).id)
  }
  const result = await choose(origin,request,ids)
  const selected = result.reports.find(r=>r.id===result.selected)?.name ?? null
  console.log(JSON.stringify({scope:'temporary-local',decision:result.decision,selected,selectedId:result.selected,selectedPosition:result.selected ? ids.indexOf(result.selected)+1 : null,
    reports:result.reports.map(({id,name,status,passed})=>({id,name,status,passed,position:ids.indexOf(id)+1,module:modules[ids.indexOf(id)]??name+".mjs"})).sort((a,b)=>a.name.localeCompare(b.name)),
    skipped:result.skipped.length},null,2))
} finally {
  stop()
  await Promise.all(children.map(c=>c.exitCode===null && c.signalCode===null ? once(c,'exit') : null))
  rmSync(work,{recursive:true,force:true})
}
