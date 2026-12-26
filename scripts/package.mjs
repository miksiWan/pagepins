import { zipSync, unzipSync } from 'fflate'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const files = {}
for (const path of await readdir('dist', { recursive: true, withFileTypes: true })) {
  if (!path.isFile()) continue
  const full = join(path.parentPath, path.name)
  const name = relative('dist', full)
  assert.match(
    name,
    /^(manifest\.json|THIRD_PARTY\.txt|icons\/(16|32|48|128)\.png|fonts\/[\w-]+\.woff2|(dashboard|popup)\.(js|css|html)|(content|worker)\.js)$/,
  )
  files[name] = await readFile(full)
}
const manifest = JSON.parse(files['manifest.json'])
for (const name of [
  'content.js',
  manifest.background.service_worker,
  manifest.action.default_popup,
  manifest.options_ui.page,
  ...Object.values(manifest.icons),
])
  assert.ok(files[name])
const path = 'release/pagepins-v' + manifest.version + '.zip'
const archive = zipSync(files, { level: 9, mtime: new Date(2026, 0, 1) })
await mkdir('release', { recursive: true })
await writeFile(path, archive)
const extracted = unzipSync(await readFile(path))
for (const [name, buf] of Object.entries(files)) assert.ok(buf.equals(extracted[name]))
const hash = createHash('sha256').update(archive).digest('hex')
await writeFile(path + '.sha256', hash + '  ' + path + '\n')
console.log(path, archive.length, 'bytes,', Object.keys(files).length, 'files verified', hash)
