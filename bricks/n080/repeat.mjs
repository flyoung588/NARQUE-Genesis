// All evidence is supplied as data. No network, signing or submission.
export const spec={name:'returning-requests',version:1,input:'market-window',output:'review-leads',
 description:'Group open work by requester on the same chain and show related awarded requests.'}
const link=id=>'https://taskmarket.dev/tasks/'+id
function phrases(t){
 const w=t.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]
 return new Set(w.slice(2).map((_,i)=>w.slice(i,i+3).join(' ')))
}
export function run({now,open,history,seen=[]}){
 if(!Number.isFinite(Date.parse(now))||![open,history,seen].every(Array.isArray))throw Error('Invalid window')
 const previous=new Set(seen),out=[],ids=new Set()
 for(const t of [...open,...history]){
  if(!/^0x[a-f0-9]{64}$/.test(t.id)||ids.has(t.id)||!Number.isSafeInteger(t.chain)||!(/^[a-f0-9]{64}$/.test(t.buyer))||
    !Array.isArray(t.signals)||typeof t.head!=='string'||!Number.isFinite(Date.parse(t.created)))throw Error('Invalid row')
  ids.add(t.id)
 }
 for(const t of open){
  if(!t.match||t.available!==true||Date.parse(t.created)>Date.parse(now)||!(Date.parse(t.expires)>Date.parse(now)))continue
  const prior=history.filter(h=>h.buyer===t.buyer&&h.chain===t.chain&&h.awards>0&&Date.parse(h.created)<Date.parse(t.created))
  const words=phrases(t.head)
  const related=[]
  for(const h of prior){
   const common=[...phrases(h.head)].filter(x=>words.has(x))
   if(common.length)related.push({url:link(h.id),phrases:common,awards:h.awards,newlyMentioned:t.signals.filter(s=>!h.signals.includes(s))})
  }
  out.push({url:link(t.id),reference:t.ref,chain:t.chain,signals:t.signals,expires:t.expires,submissions:t.count,
    observation:!seen.length?'baseline':previous.has(t.id)?'seen':'absent-from-previous-page',
    olderAwardedListings:prior.length,related,reviewOnly:true})
 }
 return out.sort((a,b)=>b.related.length-a.related.length||b.olderAwardedListings-a.olderAwardedListings)
}
