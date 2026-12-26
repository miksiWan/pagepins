import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Repository, connect } from '../src/repository'
import { makeBackup, parseBackup, validPin, splitBackup } from '../src/backup'
import { identify } from '../src/identity'
import type { Draft } from '../src/model'

const page = identify('https://a.example/', 'İstanbul')!
const draft: Draft = {
  anchor: { kind: 'free', x: 4, y: 150 },
  card: true,
  text: '<b>Merhaba</b>',
  color: 'rose',
}
const repo = () => new Repository(crypto.randomUUID())

test('strict writes, independent pages and field-level concurrency', async () => {
  const db = repo()
  const p = await db.add(page, draft)
  await db.add(identify('https://b.example/')!, draft)
  assert.equal((await db.forPage(page.key)).length, 1)
  assert.equal((await db.all()).length, 2)
  const editor = (text: string, base = p.text) => db.patch(page.key, p.id, 1, { text: base }, { text })
  const updates = await Promise.all([
    editor('A'),
    editor('B', 'A'),
    editor('C', 'B'),
    db.patch(page.key, p.id, 1, { favorite: false }, { favorite: true }),
  ])
  assert.equal(updates[3].text, 'C')
  assert.equal(updates[3].favorite, true)
  await assert.rejects(editor('stale'), /başka bir sekmede/)
  await assert.rejects(db.patch('unknown', p.id, 5, { text: 'C' }, { text: 'X' }))
  await assert.rejects(db.patch(page.key, p.id, 5, {}, { width: -1 }))
  assert.equal((await db.get(p.id))?.text, 'C')
})
test('trash with undo, rev-checked permanent deletion and visibility through reconnect', async () => {
  const name = crypto.randomUUID()
  const db = new Repository(name)
  const p = await db.add(page, draft)
  await db.hide(page.key, true)
  await assert.rejects(db.purge(p.id, p.revision))
  const trashed = await db.patch(page.key, p.id, 1, {}, { deletedAt: Date.now() })
  assert.deepEqual(await db.forPage(page.key), [])
  await assert.rejects(db.patch(page.key, p.id, 1, { text: draft.text }, { text: 'lost' }))
  const db2 = new Repository(name)
  assert.ok(await db2.hidden(page.key))
  await db2.patch(page.key, p.id, trashed.revision, {}, { deletedAt: null })
  assert.equal((await db.forPage(page.key))[0].text, draft.text)
  const again = await db.patch(page.key, p.id, 3, {}, { deletedAt: Date.now() })
  await assert.rejects(db.purge(p.id, trashed.revision))
  await db2.purge(p.id, again.revision)
  assert.equal((await db.all()).length, 0)
})
test('backup round trip preserves existing records and rejects malformed imports before committing', async () => {
  const db = repo()
  const p = await db.add(page, draft)
  const encoded = makeBackup([p, p])
  assert.deepEqual(parseBackup(encoded), [p])
  const db2 = repo()
  assert.equal(await db2.restore(parseBackup(encoded)), 1)
  assert.equal(await db2.restore([{ ...p, text: 'changed' }]), 0)
  assert.deepEqual(await db2.all(), [p])
  for (const value of [
    { ...p, page: { ...page, url: 'javascript:alert(1)' } },
    { ...p, page: { ...page, key: 'wrong' } },
    { ...p, id: 'foo' },
    { ...p, color: '__proto__' },
    { ...p, anchor: { kind: 'free', x: Infinity, y: 5 } },
    { ...p, extra: true },
    { ...p, tags: ['bad', 'bad'] },
  ]) {
    assert.equal(validPin(value), false)
    assert.throws(() => parseBackup(JSON.stringify({ app: 'PagePins', version: 1, pins: [value] })))
    assert.throws(() => db.restore([{ ...p, id: crypto.randomUUID() }, value as typeof p]))
  }
  assert.throws(() => parseBackup('{"version":2,"app":"PagePins","pins":[]}'))
  assert.throws(() => parseBackup('invalid'))
  assert.equal((await db.all()).length, 1)
})
test('version 1 database upgrades without losing annotations', async () => {
  const original = await repo().add(page, draft)
  const legacy = JSON.parse(JSON.stringify(original))
  for (const key of ['tags', 'revision', 'favorite', 'deletedAt']) delete legacy[key]
  const name = crypto.randomUUID()
  const req = indexedDB.open(name, 1)
  req.onupgradeneeded = () => req.result.createObjectStore('pins', { keyPath: 'id' }).add(legacy)
  await new Promise<void>((resolve, reject) => {
    req.onsuccess = () => {
      req.result.close()
      resolve()
    }
    req.onerror = () => reject(req.error)
  })
  const db = await connect(name)
  assert.equal(db.version, 2)
  db.close()
  assert.deepEqual(await new Repository(name).forPage(page.key), [original])
})
test('stale optimistic values at current revision cannot erase concurrent text', async () => {
  const db = repo()
  const p = await db.add(page, draft)
  const latest = await db.patch(page.key, p.id, p.revision, { text: p.text }, { text: 'other' })
  await assert.rejects(
    db.patch(page.key, p.id, latest.revision, { text: p.text }, { text: 'overwrite' }),
    /başka bir sekmede/,
  )
  assert.equal((await db.get(p.id))?.text, 'other')
  assert.throws(
    () => parseBackup(JSON.stringify({ app: 'PagePins', version: 1, pins: [p, latest] })),
    /kimliğe/,
  )
})
test('large UTF-8 libraries split before byte and record limits and preserve every ID', async () => {
  const db = repo()
  const original = await db.add(page, draft)
  const many = Array.from({ length: 20001 }, () => ({ ...original, id: crypto.randomUUID() }))
  assert.deepEqual(
    splitBackup(many).map((group) => group.length),
    [20000, 1],
  )
  const huge = many.slice(0, 600).map((pin) => ({ ...pin, text: '🏠'.repeat(9900) }))
  huge.push(...many.slice(600, 900).map((pin) => ({ ...pin, text: '文'.repeat(20000) })))
  const groups = splitBackup(huge)
  assert.equal(groups.length, 2)
  assert.deepEqual(
    groups.flatMap((part) => parseBackup(makeBackup(part))).map((p) => p.id),
    huge.map((p) => p.id),
  )
})

test('atomic batch tags preserve order, existing labels and unchanged record revisions', async () => {
  const db = repo()
  const a = await db.add(page, { ...draft, tags: ['Konut'] })
  const b = await db.add(identify('https://b.example/')!, { ...draft, tags: ['İzmir'] })
  assert.equal(await db.tag([a, b], 'İzmir'), 1)
  assert.deepEqual(await db.get(b.id), b)
  const changed = (await db.get(a.id))!
  assert.deepEqual(changed.tags, ['Konut', 'İzmir'])
  assert.equal(changed.revision, 2)
  assert.equal(await db.tag([changed, b], 'İzmir'), 0)
  assert.deepEqual(await db.get(a.id), changed)
  assert.throws(() => db.tag([b, b], 'Ev'))
  for (const tag of ['', ' ', 'a,b', 'A\nB', 'z'.repeat(41)]) assert.throws(() => db.tag([b], tag))
})

test('batch tagging rolls back all writes for stale, missing, deleted or full records', async () => {
  const db = repo()
  const a = await db.add(page, draft)
  const stale = await db.add(page, draft)
  const deleted = await db.patch(page.key, stale.id, 1, {}, { deletedAt: Date.now() })
  const full = await db.add(page, { ...draft, tags: Array.from({ length: 12 }, (_, i) => String(i)) })
  for (const other of [stale, deleted, full, { id: crypto.randomUUID(), revision: 1 }]) {
    await assert.rejects(db.tag([a, other], 'Ek'))
    assert.deepEqual(await db.get(a.id), a)
  }
})
