import { build } from 'esbuild'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

await rm('dist', { recursive: true, force: true })
await cp('public', 'dist', { recursive: true })
await mkdir('dist/icons', { recursive: true })
for (const size of [16, 32, 48, 128]) {
  await sharp('scripts/icon.svg', { density: 288 })
    .resize(size)
    .png()
    .toFile('dist/icons/' + size + '.png')
}
const common = {
  bundle: true,
  target: 'chrome120',
  format: 'iife',
  minify: true,
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  outdir: 'dist',
  logLevel: 'info',
}
await Promise.all([
  build({ ...common, entryPoints: ['src/worker.ts', 'src/content.ts'], loader: { '.css': 'text' } }),
  build({
    ...common,
    entryPoints: ['src/dashboard.tsx', 'src/popup.tsx'],
    loader: { '.woff2': 'file' },
    assetNames: 'fonts/[name]',
  }),
])
const libs = ['@fontsource-variable/inter', 'lucide', 'lucide-react', 'react', 'react-dom', 'scheduler']
const licenses = await Promise.all(
  libs.map(async (name) => name + '\n' + (await readFile('node_modules/' + name + '/LICENSE', 'utf8'))),
)
await writeFile('dist/THIRD_PARTY.txt', licenses.join('\n\n'))
