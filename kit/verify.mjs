// Optional second stage. No imports from NARQUE.
export const spec={name:"sources",version:1,input:"leads",output:"links",description:"Group leads by upstream URL, retaining source PRs."}
export function run(leads){
 const groups=new Map()
 for(const {source,via,url} of leads){
  if(!groups.has(url))groups.set(url,[])
  groups.get(url).push([source,via])
 }
 return Array.from(groups,([url,evidence])=>({url,evidence}))
}
