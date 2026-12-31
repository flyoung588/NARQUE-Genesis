import {unique} from './native.mjs'
export const spec={name:'unique',version:1,input:'paths',output:'paths',description:'GNU sort (zero delimiter)'}
export const run=xs=>unique(xs,true)
