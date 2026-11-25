await Bun.build({
  entrypoints: ['../src/index.ts'],
  outdir: '../dist',
  minify: true,
  env: 'disable',
  target: 'bun',
  splitting: false,
})
