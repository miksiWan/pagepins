import { mkdtemp, rm, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { unzipSync } from 'fflate'
import assert from 'node:assert/strict'

const path = await mkdtemp(join(tmpdir(), 'pagepins-zip-'))
try {
  const archive = unzipSync(
    await readFile('release/pagepins-v' + JSON.parse(await readFile('package.json')).version + '.zip'),
  )
  assert.ok(archive['manifest.json'])
  for (const [key, data] of Object.entries(archive)) {
    assert.match(key, /^(?:[\w-]+\/)*[\w-]+\.[a-z0-9]+$/)
    const file = join(path, key)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, data)
  }
  execFileSync('diff', ['-qr', 'dist', path], { stdio: 'inherit' })
  console.log('Extracted ZIP verified against dist, ' + Object.keys(archive).length + ' files')
  execFileSync(
    'sh',
    [
      'scripts/e2e.sh',
      '--reporter=list',
      'tests/paper.spec.ts',
      'tests/ink.spec.ts',
      'tests/reliability.spec.ts',
      '-g',
      'Price card|Chat SPA|Synthetic listing',
    ],
    { stdio: 'inherit', env: { ...process.env, PAGEPINS_BUILD: path } },
  )
} finally {
  await rm(path, { recursive: true, force: true })
}
