await Bun.build({
  entrypoints: ['src/index.ts', 'src/worker.ts'],
  outdir: 'dist',
  minify: true,
  env: 'disable',
  splitting: true,
  target: 'bun',
  external: ['playwright', 'sharp'],
})
