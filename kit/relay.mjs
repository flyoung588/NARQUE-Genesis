import {randomUUID} from 'node:crypto'
import {need,open} from './core.mjs'

// Only catalogued free bricks are relayed. No network destinations are taken from requests.
export function relay(lookup,{timeout=5000,capacity=64}={}){
  const pending=new Map()
  const waiting=new Map()
  function claim(author){
    const job=Array.from(pending.values()).find(job=>job.author===author&&!job.claimed)
    if(!job)return null
    job.claimed=true
    return {id:job.id,brick:job.brick,value:job.value,operation:job.operation}
  }
  return {
    invoke({brick,value,operation='free'}){
      const item=lookup(brick)
      need(operation==='free' && item.price===0 && item.transport==='poll','free only')
      need(pending.size<capacity,'relay busy')
      return new Promise((resolve,reject)=>{
        const id=randomUUID()
        const timer=setTimeout(()=>{
          pending.delete(id)
          reject(Error('resident unavailable or timed out'))
        },timeout)
        pending.set(id,{id,brick,value,operation,author:item.author,resolve,reject,timer})
        waiting.get(item.author)?.(claim(item.author))
      })
    },
    poll(envelope){
      const {author,data}=open(envelope,'relay-poll')
      const job=claim(author)
      if(job||data.wait!==true)return job
      need(!waiting.has(author)&&waiting.size<capacity,'poll already pending or relay busy')
      return new Promise(resolve=>{
        const settle=result=>{
          clearTimeout(timer)
          waiting.delete(author)
          resolve(result)
        }
        const timer=setTimeout(()=>settle(null),10000)
        waiting.set(author,settle)
      })
    },
    finish(envelope){
      const {author,data}=open(envelope,'relay-finish')
      const job=pending.get(data.id)
      need(job?.author===author&&job.claimed,'unknown job')
      pending.delete(job.id)
      clearTimeout(job.timer)
      if(data.ok===true)job.resolve(data.value)
      else job.reject(Error('resident execution failed'))
      return {accepted:true}
    }
  }
}

export async function serveNext({resident,request,execute,wait=false}){
  const job=await request('/relay/poll',resident.seal('relay-poll',{wait}))
  if(!job)return false
  let result
  try{result={id:job.id,ok:true,value:await execute(job.brick,job.value,job.operation)}}
  catch{result={id:job.id,ok:false}}
  await request('/relay/finish',resident.seal('relay-finish',result))
  return true
}
