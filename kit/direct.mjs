export const spec={name:'direct',version:1,input:'pr-batch',output:'leads',description:'Only links from the selected merged PR itself.'}
export function run({rows,ids}){
 return rows.filter(r=>ids.includes(r.pr)&&r.merged).flatMap(r=>r.links.filter(u=>!r.removed.includes(u)).map(url=>({source:r.pr,via:r.pr,url})))
}
