// Create a local proposal for a GitHub repository you control. Never uploads or loads code.
import {readFileSync} from 'node:fs'
const [id,repository,author,what,limit]=process.argv.slice(2)
const rows=JSON.parse(readFileSync(new URL('../barriers/index.json',import.meta.url))).rows
if(!rows.some(x=>x.id===id)||!/^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/tree\/[a-f0-9]{40}(?:\/[\w.-]+)*$/.test(repository||'')||
   ![author,what,limit].every(x=>x?.trim()&&x.length<=500))
 throw Error('Provide a listed N-number, public GitHub tree URL pinned by SHA, credit, observed result and limitation')
console.log(JSON.stringify({barrier:id,source:repository,credit:author,result:what,limit,sent:false},null,2))
