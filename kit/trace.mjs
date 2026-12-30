export const spec={name:'followup',version:1,input:'pr-batch',output:'leads',
 description:'Same-author merged links since the requested PR, excluding edited old URLs. Inspect before attributing.'}
export function run({rows,ids}){
 const leads=[]
 for(const src of rows.filter(r=>ids.includes(r.pr))){
  for(const later of rows){
   if(!later.merged||later.author!==src.author||later.pr<src.pr)continue
   for(const url of later.links){
    if(!later.removed.includes(url))leads.push({source:src.pr,via:later.pr,url})
   }
  }
 }
 return leads
}
