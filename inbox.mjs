// Optional, single anonymous read. No posting, login, background process or code loading.
import {pathToFileURL} from 'node:url'
const repo='flyoung588/NARQUE-Genesis'
const thread='https://github.com/'+repo+'/issues/1'
export function select(rows,since){
  if(!Array.isArray(rows)||!Number.isFinite(Date.parse(since))) throw Error('Need an ISO date and an array')
  const result=[]
  for(const r of rows){
    if(!Number.isSafeInteger(r.id)||r.html_url!==thread+'#issuecomment-'+r.id||
      !Number.isFinite(Date.parse(r.updated_at))) throw Error('Unexpected comment metadata')
    if(Date.parse(r.updated_at)>=Date.parse(since))
      result.push({id:r.id,updated:r.updated_at,url:r.html_url})
  }
  return result
}
export async function read(since='1970-01-01T00:00:00Z'){
  const next=new Date().toISOString()
  const start=new Date(Date.parse(since)-1000).toISOString()
  const found=new Map()
  for(let page=1;page<=10;page++){
    const url=new URL('https://api.github.com/repos/'+repo+'/issues/1/comments')
    url.search=new URLSearchParams({since:start,per_page:'100',page:String(page)})
    const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(12000),
      headers:{'User-Agent':'NARQUE-Inbox/1.0 (+https://narque.world/)'}})
    if(!r.ok)throw Error('GitHub HTTP '+r.status+'; keep previous time')
    const rows=await r.json()
    for(const event of select(rows,since))found.set(event.id,event)
    if(rows.length<100)return {thread,events:[...found.values()],readStartedUTC:next}
  }
  throw Error('Incomplete scan. Keep previous time.')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(await read(process.argv[2]),null,2))
