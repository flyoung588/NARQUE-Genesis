// Standalone, local quick start. Only bundled, explicitly named examples.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {connect} from './client.mjs'
import {run as local} from './trace.mjs'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('.',import.meta.url))
const work=mkdtempSync(join(tmpdir(),'narque-')),children=[]
async function launch(file,...args){
 const p=spawn(process.execPath,['--disable-warning=ExperimentalWarning',join(root,file),...args],{cwd:work,stdio:['ignore','pipe','inherit']})
 children.push(p)
 const lines=createInterface({input:p.stdout})
 const first=await Promise.race([once(lines,'line'),once(p,'exit').then(()=>{throw Error('worker stopped before greeting')})])
 return first[0]
}
try{
 const origin=await launch('host.mjs')
 const {discover,call}=connect(origin)
 async function serve(name,path=join(root,name+'.mjs')){
  return JSON.parse(await launch('client.mjs',origin,'serve',path,name+'.key','1')).id
 }
 const first=await serve('direct')
 const data={rows:JSON.parse(readFileSync(join(root,'cases.json'))),ids:[62,69,73,91]}
 const before=await call(first,data)
 const second=await serve('trace')
 const ids=(await discover('pr-batch','leads')).map(x=>x.id)
 assert(ids.includes(first)&&ids.includes(second))
 const next=await call(second,data)
 assert.deepEqual(next,local(data))
 const group=await serve('verify')
 const chain=join(work,'pipeline.mjs')
 writeFileSync(chain,'export const spec='+JSON.stringify({name:'pipeline',input:'pr-batch',output:'links',description:'Grouped candidate sources',version:1,steps:[second,group]}))
 const result=await call(await serve('pipeline',chain),data)
 assert.equal(result.length,3)
 console.log(JSON.stringify({before,candidates:ids.length,result,unresolved:data.ids.filter(id=>!next.some(x=>x.source===id))},null,2))
}finally{
 for(const c of children.reverse()){
  if(c.exitCode===null&&c.signalCode===null){const done=once(c,'exit');c.kill();await done}
 }
 rmSync(work,{recursive:true,force:true})
}
