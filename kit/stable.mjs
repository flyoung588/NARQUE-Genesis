export const spec = {name:'stable', version:1, input:'paths', output:'paths',
  description:'Remove duplicate paths, keeping the first occurrence.'}
export const run = paths => [...new Set(paths)]
