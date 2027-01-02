// Pure metadata comparison. No network, file access or execution of issue content.
export const spec={name:'issue-changes',version:1,input:'issue-snapshots',output:'issue-events',
 description:'Find newly seen GitHub issues, replies and activity between two observations.'}
function index(rows) {
 if(!Array.isArray(rows)) throw Error('Expected a snapshot')
 const m=new Map()
 for(const x of rows){
  if(!x || typeof x.url!=='string'||!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/[1-9]\d*$/.test(x.url)||
     !Number.isSafeInteger(x.comments)||x.comments<0||typeof x.updated!=='string'||
     !Number.isFinite(Date.parse(x.updated))||!['open','closed'].includes(x.state)||m.has(x.url))
    throw Error('Invalid or duplicate issue')
  m.set(x.url,x)
 }
 return m
}
export function run({before,after}){
 const prior=index(before),events=[]
 for(const [url,x] of index(after)){
  const y=prior.get(url)
  if(y && Date.parse(x.updated)<Date.parse(y.updated))throw Error('Stale observation')
  const kind=!y?'first-seen':x.comments>y.comments?'more-comments':
    x.state!==y.state||x.updated!==y.updated||x.comments!==y.comments?'changed':null
  if(kind)events.push({url,kind,comments:x.comments,state:x.state,updated:x.updated})
 }
 return events.sort((a,b)=>a.url<b.url?-1:a.url>b.url?1:0)
}
