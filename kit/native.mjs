import {execFileSync} from 'node:child_process'
// Adapter for the operator's installed GNU sort. No file access by path from the sample.
export function unique(xs,nul) {
  if (!Array.isArray(xs) || xs.some(x=>typeof x!=='string'||!x.isWellFormed()||x.includes('\0'))) throw Error('UTF-8 paths only')
  if (!xs.length) return []
  const sep=nul?'\0':'\n'
  const data=execFileSync('sort',[nul?'-zu':'-u'],{input:xs.join(sep)+sep,encoding:'utf8',
    env:{PATH:process.env.PATH,LC_ALL:'C'},timeout:2000,maxBuffer:1048576})
  return data.slice(0,-1).split(sep)
}
