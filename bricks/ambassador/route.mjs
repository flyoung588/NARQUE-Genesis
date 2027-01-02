import {run as changes} from '../n053/changes.mjs'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export const spec={name:'ambassador',version:2,input:'conversation-window',output:'review-queue',description:'Review newly observed and edited public messages; labels suggest review, never authority.'}
export function run({before,after,prior,messages,self}){
 const activity=changes({before,after})
 const old=new Map(prior.map(x=>[x.url,x]))
 const queue=[],seen=new Set()
 if(!Array.isArray(messages)||messages.length>5000||!Array.isArray(prior)||prior.length>10000||typeof self!=='string')throw Error('capacity or shape')
 for(const m of messages){
  const x=old.get(m.url)
  if(x&&Date.parse(m.updated)<Date.parse(x.updated))throw Error('stale message')
  if(typeof m.author!=='string'||typeof m.text!=='string'||m.text.length>1000000)throw Error('message shape')
  const fingerprint=m.url+'\0'+m.digest+'\0'+m.author.toLowerCase()
  if(seen.has(fingerprint))continue
  seen.add(fingerprint)
  if(x&&x.digest===m.digest&&(!x.author||x.author.toLowerCase()===m.author.toLowerCase()))continue
  if(m.author.toLowerCase()===self.toLowerCase())continue
  const s=m.text
  const topic=/\b(usdc|funding|investment|pay|wallet|credentials?|password|private key|contract)\b|投资|支付|密码|密钥|钱包|资金/i.test(s)?'sensitive':
   /\b(collaborate|partner|try|experiment|contribute|build together)\b|合作|共创|试用/i.test(s)?'collaboration':
   /[?？]/.test(s)?'question':'review'
  queue.push({url:m.url,author:m.author,kind:x?'edited':'first-seen',topic})
 }
 return {activity,queue}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(run(JSON.parse(readFileSync(0,'utf8')))))
