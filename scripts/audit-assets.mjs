import { readFile } from 'node:fs/promises'
import { unzipSync } from 'fflate'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
const archive = 'release/pagepins-v' + JSON.parse(await readFile('package.json')).version + '.zip'
const bytes = await readFile(archive)
const files = unzipSync(bytes)
const meta = JSON.parse(Buffer.from(files['manifest.json']).toString())
assert.equal(meta.version, JSON.parse(await readFile('package.json')).version)
for (const [size, name] of Object.entries(meta.icons)) {
  const { width, height } = await sharp(files[name]).metadata()
  assert.equal(+size, width)
  assert.equal(width, height)
}
for (const file in files) {
  assert.deepEqual(Buffer.from(files[file]), await readFile('dist/' + file))
  if (!/\.(js|css|html)$/.test(file)) continue
  const code = Buffer.from(files[file]).toString()
  assert.doesNotMatch(
    code,
    /localhost|127\.0\.0\.1|pagepins-test-|sourceMappingURL|\.qa\/|service_role|\/home\/miksiku/,
  )
  if (file.endsWith('html'))
    for (const [, asset] of code.matchAll(/(?:href|src)="([^"]+)"/g)) assert.ok(files[asset], asset)
  if (file.endsWith('css'))
    for (const [, asset] of code.matchAll(/url\(["']?(?:\.\/)?([^"')]+)["']?\)/g))
      assert.ok(files[asset], asset)
}
const sha = createHash('sha256').update(bytes).digest('hex')
assert.equal((await readFile(archive + '.sha256', 'utf8')).split(' ')[0], sha)
console.log(
  'File count',
  Object.keys(files).length,
  'ZIP byte length',
  bytes.length,
  'manifest',
  meta.name,
  meta.version,
  'icons and references OK',
)
console.log('SHA-256', sha)
