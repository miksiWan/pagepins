import { editable, validPin, validateBatch } from './backup'
import type { Page, Draft, Pin, Fields } from './model'

function request<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}

export function connect(name = 'pagepins'): Promise<IDBDatabase> {
  const db = indexedDB.open(name, 2)
  db.onupgradeneeded = (event) => {
    const pins =
      event.oldVersion === 0
        ? db.result.createObjectStore('pins', { keyPath: 'id' })
        : db.transaction!.objectStore('pins')
    if (!pins.indexNames.contains('page')) pins.createIndex('page', 'page.key')
    if (!db.result.objectStoreNames.contains('visibility')) db.result.createObjectStore('visibility')
    // Schema 2 adds per-record revisions, tags and favorites to unversioned local cards.
    if (event.oldVersion === 1) {
      const cursor = pins.openCursor()
      cursor.onsuccess = () => {
        const c = cursor.result
        if (!c) return
        c.update({ revision: 1, tags: [], favorite: false, deletedAt: null, ...c.value })
        c.continue()
      }
    }
  }
  return request(db)
}

function checked<T extends object>(data: T) {
  if (
    !data ||
    typeof data !== 'object' ||
    !Object.keys(data).length ||
    Object.keys(data).some((k) => !(editable as readonly string[]).includes(k))
  )
    throw new Error('Bu alan değiştirilemez.')
  return data
}

function verify(pin: Pin) {
  if (!validPin(pin)) throw new Error('Not kaydedilemedi. Metni, boyutu ve konumu kontrol edin.')
  return pin
}

export class Repository {
  private connection?: Promise<IDBDatabase>
  constructor(private name = 'pagepins') {}
  private async run<T>(
    store: string,
    mode: IDBTransactionMode,
    operation: (s: IDBObjectStore) => Promise<T>,
  ): Promise<T> {
    if (!this.connection)
      this.connection = connect(this.name)
        .then((db) => {
          db.onversionchange = db.onclose = () => {
            this.connection = undefined
            db.close()
          }
          return db
        })
        .catch((e) => {
          this.connection = undefined
          throw e
        })
    const db = await this.connection
    const tx = db.transaction(store, mode, { durability: 'strict' })
    // Resolve only after the commit itself succeeds, including late quota errors.
    const committed = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error ?? new Error('Kayıt işlemi iptal edildi.'))
    })
    try {
      const result = await operation(tx.objectStore(store))
      await committed
      return result
    } catch (error) {
      try {
        tx.abort()
      } catch {
        /* Already settled */
      }
      await committed.catch(() => {})
      throw error
    }
  }
  all(): Promise<Pin[]> {
    return this.run('pins', 'readonly', (s) => request(s.getAll()))
  }
  get(id: string): Promise<Pin | undefined> {
    return this.run('pins', 'readonly', (s) => request(s.get(id)))
  }
  async forPage(key: string): Promise<Pin[]> {
    const pins: Pin[] = await this.run('pins', 'readonly', (s) => request(s.index('page').getAll(key)))
    return pins.filter((p) => !p.deletedAt).sort((a, b) => b.updatedAt - a.updatedAt)
  }
  async hidden(key: string) {
    return Boolean(await this.run('visibility', 'readonly', (s) => request(s.get(key))))
  }
  async hide(key: string, hidden: boolean) {
    await this.run('visibility', 'readwrite', async (s) => {
      if (hidden) await request(s.put(true, key))
      else await request(s.delete(key))
    })
  }
  add(page: Page, draft: Draft): Promise<Pin> {
    return this.run('pins', 'readwrite', async (s) => {
      const now = Date.now()
      const pin = verify({
        dx: 0,
        dy: 0,
        width: 244,
        height: 184,
        minimized: false,
        favorite: false,
        tags: [],
        ...checked(draft),
        deletedAt: null,
        id: crypto.randomUUID(),
        page,
        revision: 1,
        createdAt: now,
        updatedAt: now,
      })
      await request(s.add(pin))
      return pin
    })
  }
  patch(
    key: string,
    id: string,
    revision: number,
    base: Partial<Fields>,
    change: Partial<Fields>,
  ): Promise<Pin> {
    return this.run('pins', 'readwrite', async (s) => {
      const old: Pin | undefined = await request(s.get(id))
      if (!old || old.page.key !== key) throw new Error('Not bulunamadı.')
      const keys = Object.keys(checked(change)) as (keyof Fields)[]
      // Consecutive optimistic input events may still carry the preceding revision.
      // Only merge fields whose original value still matches the stored value.
      if (
        (old.deletedAt && !keys.includes('deletedAt')) ||
        !Number.isSafeInteger(revision) ||
        revision < 1 ||
        revision > old.revision ||
        keys.some(
          (k) =>
            (revision !== old.revision || Object.hasOwn(base, k)) &&
            JSON.stringify(old[k]) !== JSON.stringify(base[k]) &&
            JSON.stringify(old[k]) !== JSON.stringify(change[k]),
        )
      ) {
        throw new Error('Not başka bir sekmede değişti. Son sürümü kontrol edin.')
      }
      const pin = verify({
        ...old,
        ...change,
        revision: old.revision + 1,
        updatedAt: Math.max(Date.now(), old.updatedAt + 1),
      })
      await request(s.put(pin))
      return pin
    })
  }
  purge(id: string, revision: number) {
    return this.run('pins', 'readwrite', async (s) => {
      const old: Pin | undefined = await request(s.get(id))
      if (!old?.deletedAt || old.revision !== revision)
        throw new Error('Not değişti. Çöp kutusunu yeniden kontrol edin.')
      await request(s.delete(id))
      return old.page.key
    })
  }
  tag(refs: Pick<Pin, 'id' | 'revision'>[], tag: string): Promise<number> {
    if (
      typeof tag !== 'string' ||
      !tag.trim() ||
      tag.length > 40 ||
      tag !== tag.trim() ||
      /[,\r\n]/.test(tag)
    )
      throw new Error('Virgül içermeyen, en fazla 40 karakterlik bir etiket yazın.')
    if (
      !Array.isArray(refs) ||
      !refs.length ||
      refs.length > 20000 ||
      refs.some((r) => typeof r?.id !== 'string' || !Number.isSafeInteger(r.revision)) ||
      new Set(refs.map((r) => r.id)).size !== refs.length
    )
      throw new Error('Seçimi kontrol edin. Bir kerede en fazla 20.000 kayıt etiketlenebilir.')
    // The single transaction rolls back earlier writes if even the last card is stale.
    return this.run('pins', 'readwrite', async (store) => {
      let count = 0
      const now = Date.now()
      for (const { id, revision } of refs) {
        const pin: Pin | undefined = await request(store.get(id))
        if (!pin || pin.deletedAt || pin.revision !== revision)
          throw new Error('Seçilen kayıtlardan biri değişti. Hiçbir etiket eklenmedi. Seçimi kontrol edin.')
        if (pin.tags.includes(tag)) continue
        if (pin.tags.length >= 12)
          throw new Error('Bir kayıt 12 etiket sınırına ulaştı. Hiçbir etiket eklenmedi.')
        store.put(
          verify({
            ...pin,
            tags: [...pin.tags, tag],
            revision: revision + 1,
            updatedAt: Math.max(now, pin.updatedAt + 1),
          }),
        )
        count++
      }
      return count
    })
  }
  restore(pins: Pin[]) {
    validateBatch(pins)
    return this.run('pins', 'readwrite', async (s) => {
      const ids = new Set(await request(s.getAllKeys()))
      let count = 0
      for (const p of pins) {
        if (ids.has(p.id)) continue
        ids.add(p.id)
        s.add(p)
        count++
      }
      return count
    })
  }
}
