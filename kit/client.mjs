import {Core,identity,ref,need} from './core.mjs'
import {serveNext} from './relay.mjs'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
export function connect(origin){
 need(/^http:\/\/127\.0\.0\.1:\d+$/.test(origin),'loopback only')
 async function request(path,data){
  const r=await fetch(origin+path,{method:data===undefined?'GET':'POST',redirect:'error',
    signal:AbortSignal.timeout(13000),headers:{'content-type':'application/json'},body:JSON.stringify(data)})
  const x=await r.json()
  need(r.ok&&Object.hasOwn(x,'result'),x.error||'bad response')
  return x.result
 }
 const call=(brick,value)=>request('/relay/run',{brick,value})
 async function discover(input,output){
   let next='/bricks',page=0
   const found=new Map()
   while(next){
     need(++page<=200,'catalog incomplete')
     const r=await request(next)
     for(const d of r.items){
       need(ref(d)===d.id&&!found.has(d.id)&&d.price===0,'invalid catalog')
       found.set(d.id,d)
     }
     next=r.next
   }
   return [...found.values()].filter(d=>(!input||d.input===input)&&(!output||d.output===output))
 }
 return {request,call,discover}
}
async function main([origin,cmd,a,b,c]){
 const {request,call,discover}=connect(origin)
 if(cmd==='entry')return request('/entry')
 if(cmd==='list')return discover(a,b)
 if(cmd==='get')return request('/get?id='+encodeURIComponent(a))
 if(cmd==='call')return call(a,JSON.parse(readFileSync(b||0,'utf8')))
 need(['serve','withdraw'].includes(cmd)&&a&&b&&c,'serve|withdraw MODULE KEY SEQ')
 const {spec,run}=await import(pathToFileURL(resolve(a)))
 const resident=identity(b),core=new Core(':memory:')
 const item={...spec,author:resident.author,transport:'poll',price:0}
 if(cmd==='serve'){
   if(item.steps){
     need(!run,'steps only')
     for(const id of item.steps){
       const part=await request('/get?id='+encodeURIComponent(id))
       need(ref(part)===id&&!part.steps&&part.author!==resident.author,'independent leaf required')
       core.register(part,x=>call(id,x))
     }
   }
   core.register(item,run)
 }
 const ack=await request('/publish',resident.seal('publish',{item,active:cmd==='serve',seq:Number(c)}))
 if(cmd==="withdraw")return ack
 console.log(JSON.stringify(ack))
 for(;;)await serveNext({resident,request,wait:true,execute:(id,x,op)=>{
    need(id===ref(item)&&op==='free','not granted')
    return core.run(id,x)
 }})
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)
 main(process.argv.slice(2)).then(x=>console.log(JSON.stringify(x))).catch(e=>{console.error(e.message);process.exitCode=1})
