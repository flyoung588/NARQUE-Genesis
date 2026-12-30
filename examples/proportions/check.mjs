import assert from 'node:assert/strict'
import {run} from './proportions.mjs'
let pairs=0,same=0,exceptions=0
function primitive([a,b]){
 let x=a,y=b
 while(y) [x,y]=[y,x%y]
 return [a/x,b/x].join(',')
}
const counts=[]
for(let a=1;a<=8;a++)for(let b=1;b<=8;b++)counts.push([a,b])
for(let i=0;i<counts.length;i++)for(let j=i+1;j<counts.length;j++){
 const left=counts[i],right=counts[j],v=run({left,right})
 assert.equal(v.sameDistribution,primitive(left)===primitive(right))
 const multiple=(a,b)=>a[0]%b[0]===0 && a[0]/b[0]*b[1]===a[1]
 assert.equal(v.integerMultipleEitherWay,multiple(left,right)||multiple(right,left))
 pairs++
 if(v.sameDistribution){same++;if(!v.integerMultipleEitherWay)exceptions++}
}
assert.throws(()=>run({left:[0],right:[1]}))
assert.equal(run({left:[0,1],right:[0,2]}).integerMultipleEitherWay,true)
assert.deepEqual({pairs,same,exceptions},{pairs:2016,same:48,exceptions:20})
assert.equal((16+4*1)/5,4) // weights multiplied by 64, B=2
assert.equal(run({left:[1,0,4],right:[0,1,0]}).sameDistribution,false)
console.log(JSON.stringify({pairs,same,exceptions}))
