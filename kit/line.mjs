import {unique} from './native.mjs'
export const spec={name:'unique',version:1,input:'paths',output:'paths',description:'GNU sort (line delimiter)'}
export const run=xs=>unique(xs,false)
