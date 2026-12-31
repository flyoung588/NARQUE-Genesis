// Local comparison. The command line, never the input document, selects trusted code.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import {readFileSync, mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {choose} from './choose.mjs'

const root = fileURLToPath(new URL('./', import.meta.url))
const args = process.argv.slice(2)
const cut = args.indexOf('--')
if(cut<1 || cut>32 || cut===args.length-1) throw Error('REQUEST.json ... -- TRUSTED.mjs ...')
const files=args.slice(0,cut)
const requests=files.map(f=>JSON.parse(readFileSync(f,'utf8')))
const modules=args.slice(cut+1)
const paths=modules.map(f=>resolve(f))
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
  // Preserve source position even when different providers share a name.
  const tools=ids.map((id,i)=>({id,module:modules[i],position:i+1,passes:[],untried:[]}))
  const needs=[]
  for (const [i,request] of requests.entries()) {
    const r=await choose(origin,request,ids)
    const outcomes=tools.map(t=>{
      const report=r.reports.find(row=>row.id===t.id)
      if (!report) t.untried.push(i+1)
      if (report?.status==='pass') t.passes.push(i+1)
      return {position:t.position,status:report?.status??'skipped',passed:report?.passed??0}
    })
    needs.push({request:files[i],decision:r.decision,
      selected:tools.find(t=>t.id===r.selected)?.position??null,outcomes})
  }
  console.log(JSON.stringify({scope:'local samples only',needs,tools},null,2))
} finally {
  stop()
  await Promise.all(children.map(c=>c.exitCode===null && c.signalCode===null ? once(c,'exit') : null))
  rmSync(work,{recursive:true,force:true})
}
