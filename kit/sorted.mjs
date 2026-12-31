export const spec = {name:'sorted', version:1, input:'paths', output:'paths',
  description:'Remove duplicate paths and sort by UTF-16 code units.'}
export const run = paths => [...new Set(paths)].sort()
