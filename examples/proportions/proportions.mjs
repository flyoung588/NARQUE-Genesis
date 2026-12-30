// Same ordered categories on both sides. Integer arithmetic throughout.
export const spec={name:'proportions',version:1,input:'counts',output:'comparison',description:'Compare two count distributions and test integer scaling'}
export function run({left,right}){
  const valid=a=>Array.isArray(a)&&a.length>0&&a.every(n=>Number.isSafeInteger(n)&&n>=0)&&a.some(n=>n>0)
  if(!valid(left)||!valid(right)||left.length!==right.length) throw Error('Expected aligned nonempty nonnegative safe counts with positive totals')
  const total=a=>a.reduce((s,n)=>s+BigInt(n),0n)
  const x=total(left), y=total(right)
  const equal=left.every((v,i)=>BigInt(v)*y===BigInt(right[i])*x)
  return {totals:[String(x),String(y)],sameDistribution:equal,integerMultipleEitherWay:equal&&(x%y===0n||y%x===0n)}
}
