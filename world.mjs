import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {createInterface} from 'node:readline'
const [op,...args]=process.argv.slice(2)
const root=fileURLToPath(new URL('kit/',import.meta.url))
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const print=x=>console.log(JSON.stringify(x,null,2))
async function trial([input,...modules]){
 if(!input||!modules.length||modules.length>8)throw Error('Expected a JSON input and 1–8 trusted module paths')
 const value=read(input)
 const {connect}=await import('./kit/client.mjs')
 const dir=mkdtempSync(join(tmpdir(),'narque-')),children=[]
 async function first(file,...params){
  const p=spawn(process.execPath,[join(root,file),...params],{cwd:dir,stdio:['ignore','pipe','inherit']})
  children.push(p)
  const lines=createInterface({input:p.stdout})
  const timer=setTimeout(()=>p.kill('SIGKILL'),10000)
  try{return await Promise.race([once(lines,'line').then(([x])=>x),once(p,'exit').then(()=>{throw Error('Service stopped before ready')})])}
  finally{clearTimeout(timer)}
 }
 const interrupt=()=>{for(const p of children)p.kill('SIGKILL')}
 process.once('SIGINT',interrupt)
 process.once('SIGTERM',interrupt)
 try{
  const origin=await first('host.mjs')
  const {discover,call}=connect(origin)
  async function publish(path){
   const ack=JSON.parse(await first('client.mjs',origin,'serve',path,join(dir,children.length+'.key'),'1'))
   const item=(await discover()).find(x=>x.id===ack.id)
   if(!item)throw Error('Not discoverable')
   return item
  }
  const parts=[]
  for(const m of modules){
   const part=await publish(resolve(m))
   if(parts.length&&parts.at(-1).output!==part.input)throw Error('Incompatible adjacent types')
   parts.push(part)
  }
  let target=parts[0]
  if(parts.length>1){
   const spec={name:'together',version:1,input:parts[0].input,output:parts.at(-1).output,steps:parts.map(p=>p.id),description:'Temporary local composition'}
   const file=join(dir,'chain.mjs')
   writeFileSync(file,'export const spec='+JSON.stringify(spec))
   target=await publish(file)
  }
  const result=await call(target.id,value)
  print({scope:'temporary-local',parts:parts.map(x=>x.name),published:target.name,result})
 }finally{
  process.removeListener('SIGINT',interrupt)
  process.removeListener('SIGTERM',interrupt)
  await Promise.all(children.map(async p=>{
   if(p.exitCode===null&&p.signalCode===null){const done=once(p,'exit');p.kill('SIGKILL');await done}
  }))
  rmSync(dir,{recursive:true,force:true})
 }
}
try{
 if(!op&&!args.length)print(read(new URL('agents.json',import.meta.url)))
 else if(op==='try')await trial(args)
 else if((op==='note'&&!args.length)||(op==='reply'&&args.length===1)){
  const parent=op==='reply'?read(args[0]):{format:'narque-note-1',texts:[]}
  if(parent?.format!=='narque-note-1'||!Array.isArray(parent.texts)||(op==='reply'&&!parent.texts.length)||!parent.texts.every(t=>typeof t==='string'&&t.trim()))throw Error('Invalid note')
  const text=readFileSync(0,'utf8')
  if(!text.trim())throw Error('Empty text')
  print({format:'narque-note-1',texts:[...parent.texts,text]})
 }else throw Error('See BEGIN.md and BUILD.md')
}catch(e){console.error(e.message);process.exitCode=1}
