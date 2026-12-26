import { invalidateAnchors, resolveAnchor } from '../anchors'
import { keys } from '../anchor/schema'
import { api } from '../api'
import type { Draft, Fields, Mode, Pin } from '../model'
import { Card, obstacle, offset } from './card'
import { Ink } from './ink'
import { Tools } from './tools'
import { Surface } from './ui'

type Location = NonNullable<ReturnType<typeof resolveAnchor>>
interface Entry {
  pin: Pin
  card?: Card
  target?: Location | null
  clips?: Element[]
  pending: number
  failed?: { base: Pin; fields: Set<keyof Fields> }
  retrying?: boolean
  dirty?: boolean
}

function scrollParents(element: Element) {
  const result: Element[] = []
  for (
    let p = element.parentElement;
    p && p !== document.documentElement && p !== document.body;
    p = p.parentElement
  ) {
    const style = getComputedStyle(p)
    if (/(auto|scroll|hidden|clip)/.test(style.overflowX + style.overflowY)) result.push(p)
  }
  return result
}

function center(target: Location, clips: Element[], free: boolean) {
  if (!free) target.element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
  // A selection can be many screens below the start of its enclosing block.
  for (const p of clips) {
    const rect = target.rect(),
      bounds = p.getBoundingClientRect()
    const dx =
      rect.left < bounds.left || rect.left > bounds.right ? rect.left - bounds.left - p.clientWidth / 2 : 0
    p.scrollBy({ left: dx, top: rect.top - bounds.top - p.clientHeight / 2, behavior: 'instant' })
  }
  const rect = target.rect()
  const dx = rect.left < 0 || rect.left > innerWidth ? rect.left - innerWidth / 2 : 0
  window.scrollBy({ left: dx, top: rect.top - innerHeight / 2, behavior: 'instant' })
}

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'İşlem tamamlanamadı.')

/** One instance per canonical page. Dropping it also cancels all deferred DOM work. */
export class Session {
  private surface = new Surface()
  private ink = new Ink(this.surface)
  private tools = new Tools(this.surface, this.ink, {
    active: () => !this.disposed && !this.hidden,
    add: (draft) => void this.add(draft),
    change: (id, change, focus) => this.change(id, change, focus),
    remove: (id) => void this.remove(id),
    reveal: (id) => this.jump(id),
  })
  private entries = new Map<string, Entry>()
  private hidden = true
  private concealment = 0
  private disposed = false
  private reads = 0
  private z = 1
  private abort = new AbortController()
  private mutation = new MutationObserver((records) => this.mutated(records))
  private resize = new ResizeObserver(() => this.schedule())
  private layout = new PerformanceObserver(() => this.schedule())
  private watching = false
  private frame?: number
  private retry?: number
  private repair?: number
  private jumpTimer?: number
  private destination?: string
  private acknowledged?: string

  constructor(private key: string) {
    const options = { signal: this.abort.signal, passive: true, capture: true }
    for (const event of ['resize', 'scroll', 'load', 'transitionend', 'animationend']) {
      window.addEventListener(event, () => this.schedule(), options)
    }
    document.fonts.addEventListener('loadingdone', () => this.schedule(), options)
  }

  private schedule() {
    if (
      this.frame ||
      this.disposed ||
      this.hidden ||
      !this.surface.host.isConnected ||
      !this.surface.root.childElementCount
    )
      return
    this.frame = requestAnimationFrame(() => {
      this.frame = undefined
      this.position()
    })
  }

  private watch(enabled: boolean) {
    if (this.watching === enabled) return
    this.watching = enabled
    if (!enabled) {
      this.mutation.disconnect()
      this.resize.disconnect()
      this.layout.disconnect()
      clearTimeout(this.retry)
      clearTimeout(this.repair)
      this.retry = this.repair = undefined
      invalidateAnchors()
      return
    }
    this.mutation.observe(document.documentElement, {
      characterData: true,
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        'class',
        'style',
        'hidden',
        'aria-hidden',
        'open',
        'contenteditable',
        'role',
        'inert',
        ...keys,
      ],
    })
    if (PerformanceObserver.supportedEntryTypes.includes('layout-shift'))
      this.layout.observe({ type: 'layout-shift' })
  }

  private mutated(records: MutationRecord[]) {
    if (!this.watching) return
    if (!this.surface.host.isConnected && this.surface.root.childElementCount) this.surface.mount()
    invalidateAnchors(records)
    let dirty = false
    for (const entry of this.entries.values()) {
      if (entry.pin.anchor.kind === 'free') continue
      const target = entry.target
      if (
        !target ||
        !target.element.isConnected ||
        target.range?.collapsed ||
        records.some(
          (r) =>
            target.element.contains(r.target) ||
            target.range?.commonAncestorContainer.contains(r.target) ||
            (r.type === 'attributes' && r.target.contains(target.element)),
        )
      ) {
        // Leave an intact range and focused editor in place while coalescing
        // nearby streaming mutations. Removed elements disappear immediately.
        if (!target?.element.isConnected || target.range?.collapsed) entry.target = undefined
        entry.dirty = true
        dirty = true
      }
    }
    if (dirty && !this.repair) {
      this.repair = window.setTimeout(() => {
        this.repair = undefined
        this.resolve()
      }, 85)
    }
    this.schedule()
  }

  private resolve() {
    if (this.hidden || this.disposed) return
    const entries = [...this.entries.values()]
    this.watch(entries.length > 0)
    this.resize.disconnect()
    if (entries.length) this.resize.observe(document.documentElement)
    for (const entry of entries) {
      if (entry.target === undefined || entry.dirty) {
        entry.dirty = false
        entry.target = resolveAnchor(entry.pin.anchor)
        entry.clips = entry.target ? scrollParents(entry.target.element) : []
      }
      if (entry.target) this.resize.observe(entry.target.element)
      this.updateCard(entry)
    }
    this.paint()
    this.position()
    if (this.destination && this.entries.get(this.destination)?.target) this.jump(this.destination)
    if (!this.retry && entries.some((e) => !e.target)) this.retryUnresolved(0)
  }

  private retryUnresolved(round: number) {
    const delays = [180, 420, 900, 1700, 3000, 6000]
    if (round >= delays.length) return
    this.retry = window.setTimeout(() => {
      for (const e of this.entries.values()) if (!e.target) e.target = undefined
      this.resolve()
      this.retry = undefined
      if ([...this.entries.values()].some((e) => !e.target)) this.retryUnresolved(round + 1)
    }, delays[round])
  }

  private paint() {
    this.ink.paint(
      [...this.entries.values()].flatMap((e) =>
        e.target?.range ? [{ range: e.target.range, pin: e.pin }] : [],
      ),
    )
  }

  private position() {
    if (this.hidden || this.disposed) return
    for (const { card, target, clips } of this.entries.values()) {
      if (!card) continue
      if (!target?.element.isConnected) {
        card.locate(0, 0, false)
        continue
      }
      const r = target.rect()
      const x = r.left,
        y = r.top
      const visible =
        x >= -1 &&
        y >= -1 &&
        x <= innerWidth &&
        y <= innerHeight &&
        (clips ?? []).every((p) => {
          const rect = p.getBoundingClientRect()
          return x >= rect.left - 1 && x <= rect.right + 1 && y >= rect.top - 1 && y <= rect.bottom + 1
        })
      const avoid = obstacle(
        target.range?.getBoundingClientRect() ?? target.element.getBoundingClientRect(),
        !!target.range,
      )
      const clip = clips
        ?.find((p) => p.scrollHeight > p.clientHeight && p.clientHeight > 0)
        ?.getBoundingClientRect()
      card.locate(x, y, visible, avoid, clip)
    }
    this.ink.position()
    this.tools.position()
  }

  private updateCard(entry: Entry) {
    const { pin } = entry
    if (!pin.card || this.hidden || !entry.target) {
      if (!entry.target && (entry.failed || entry.pending)) return
      entry.card?.dispose()
      entry.card = undefined
      return
    }
    entry.card ??= new Card(this.surface, pin, {
      change: (fields) => this.change(pin.id, fields),
      remove: () => void this.remove(pin.id),
      retry: () => void this.retryWrite(entry),
      raise: () => ++this.z,
    })
    entry.card.update(pin, entry.pending || entry.retrying ? 'pending' : entry.failed ? 'failed' : 'saved')
  }

  async refresh(action?: { mode: Mode } | { id: string; rebind: boolean }) {
    const read = ++this.reads
    const epoch = this.concealment
    try {
      const state = await api.state(this.key)
      if (this.disposed || epoch !== this.concealment || (read !== this.reads && !action)) return
      const changed = state.hidden !== this.hidden
      this.hidden = state.hidden
      const active = new Set(state.pins.map((pin) => pin.id))
      let resolve = changed
      for (const [id, e] of this.entries) {
        if (!active.has(id) && !e.pending && !e.failed) {
          e.card?.dispose()
          this.entries.delete(id)
          resolve = true
        }
      }
      for (const pin of state.pins) {
        const existing = this.entries.get(pin.id)
        if (!existing) {
          this.entries.set(pin.id, { pin, pending: 0 })
          resolve = true
        } else if (!existing.pending && !existing.failed && pin.revision > existing.pin.revision) {
          if (JSON.stringify(pin.anchor) !== JSON.stringify(existing.pin.anchor)) existing.target = undefined
          existing.pin = pin
          resolve = true
        }
      }
      if (this.hidden) {
        if (changed) this.hide()
        return
      }
      if (resolve) {
        invalidateAnchors()
        this.resolve()
      }
      if (action && 'mode' in action) this.tools.mode(action.mode)
      else if (action) this.jump(action.id, action.rebind)
      else if (state.target && this.acknowledged !== state.target.id) {
        this.acknowledged = state.target.id
        this.jump(state.target.id, state.target.rebind)
        void api.ack(this.key, state.target.id).catch(() => {
          this.acknowledged = undefined
        })
      }
    } catch (err) {
      if (!this.disposed && action && epoch === this.concealment) this.surface.toast(errorMessage(err))
    }
  }

  private jump(id: string, rebind = false) {
    clearTimeout(this.jumpTimer)
    this.destination = undefined
    const entry = this.entries.get(id)
    if (!entry) return this.surface.toast('Bu kayıt artık bulunamıyor.')
    if (rebind) return this.tools.mode(entry.pin.anchor.kind === 'text' ? 'highlight' : 'place', entry.pin)
    if (!entry.target) {
      this.destination = id
      this.surface.toast('Notun konumu aranıyor…', 'Yeniden bağla', () => this.jump(id, true), 8000)
      this.jumpTimer = window.setTimeout(() => {
        this.destination = undefined
        this.surface.toast(
          'Konum bulunamadı. Notunuz kayıtlı.',
          'Yeniden bağla',
          () => this.jump(id, true),
          0,
        )
      }, 8000)
      return
    }
    this.surface.dismiss()
    center(entry.target, entry.clips ?? [], entry.pin.anchor.kind === 'free')
    if (entry.pin.minimized) this.change(id, { minimized: false })
    this.position()
    if (entry.card) {
      entry.card.flash()
      entry.card.focus()
    } else this.ink.flash(entry.target.rect())
  }

  private async add(draft: Draft) {
    try {
      const pin = await api.add(this.key, draft)
      if (this.disposed) return
      this.entries.set(pin.id, { pin, pending: 0 })
      if (this.hidden) return
      invalidateAnchors()
      this.resolve()
      const entry = this.entries.get(pin.id)!
      if (entry.target) entry.card?.focus()
      else
        this.surface.toast('Konum bulunamadı. Kayıt saklandı.', 'Yeniden bağla', () =>
          this.jump(pin.id, true),
        )
    } catch (err) {
      if (!this.disposed && !this.hidden)
        this.surface.toast(errorMessage(err), 'Tekrar dene', () => void this.add(draft), 0)
    }
  }

  private change(id: string, fields: Partial<Fields>, focus = false) {
    const entry = this.entries.get(id)
    if (!entry || this.disposed || entry.retrying) return
    const before = entry.pin
    entry.pin = { ...before, ...fields }
    if (entry.failed) {
      for (const field of Object.keys(fields) as (keyof Fields)[]) entry.failed.fields.add(field)
      this.updateCard(entry)
      return
    }
    // Send each input immediately. If navigation starts right after typing, the
    // worker already has the request. The previous optimistic values guard
    // against stale writes from another tab while IDB serializes the changes.
    entry.pending++
    void api
      .patch(before, fields)
      .then(
        (saved) => {
          if (saved.revision > entry.pin.revision) {
            if (entry.pending === 1 && !entry.failed) entry.pin = saved
            else entry.pin.revision = saved.revision
          }
        },
        (err) => {
          // A late rejection must not replace newer keystrokes with an older
          // failed request. Only track field names; read their values on retry.
          const firstFailure = !entry.failed
          entry.failed ??= { base: before, fields: new Set() }
          for (const field of Object.keys(fields) as (keyof Fields)[]) entry.failed.fields.add(field)
          if (firstFailure && !this.disposed && !this.hidden) {
            this.surface.toast(errorMessage(err), 'Tekrar dene', () => void this.retryWrite(entry), 0)
          }
        },
      )
      .finally(() => {
        entry.pending--
        if (!this.disposed && !this.hidden) this.updateCard(entry)
      })
    if (this.hidden) return
    if (fields.anchor) {
      entry.target = undefined
      invalidateAnchors()
      this.resolve()
    } else {
      this.updateCard(entry)
      if (fields.color || fields.card) this.paint()
      if (fields.card || fields.minimized !== undefined) this.position()
    }
    if (focus) entry.card?.focus()
  }

  private async retryWrite(entry: Entry) {
    if (!entry.failed || entry.pending || this.disposed || entry.retrying) return
    entry.retrying = true
    entry.card?.lock(true)
    this.updateCard(entry)
    try {
      const latest = (await api.state(this.key)).pins.find((p) => p.id === entry.pin.id)
      if (this.disposed || !entry.failed) return
      const { base } = entry.failed
      const fields: Partial<Fields> = Object.fromEntries(
        [...entry.failed.fields].map((k) => [k, entry.pin[k]]),
      )
      this.surface.dismiss()
      if (
        !latest ||
        (fields.text !== undefined && latest.text !== base.text && latest.text !== fields.text)
      ) {
        // A second writer changed the text. Retain both versions instead of
        // forcibly overwriting or silently losing either user's work.
        const { anchor, color, card, text, dx, dy, height, width, favorite, tags } = entry.pin
        const r = entry.target?.rect()
        const geometry = r
          ? offset(r.left, r.top, this.surface.root, undefined, { width, height })
          : { dx, dy }
        const draft = { anchor, color, card, text, ...geometry, width, height, favorite, tags }
        const copy = await api.add(this.key, draft)
        if (this.disposed) return
        entry.failed = undefined
        entry.card?.dispose()
        this.entries.delete(entry.pin.id)
        await this.refresh()
        if (!this.disposed && !this.hidden) {
          this.entries.get(copy.id)?.card?.focus()
          this.surface.toast('Taslak ayrı bir kopya olarak kaydedildi.')
        }
      } else {
        entry.failed = undefined
        entry.pin = latest
        entry.retrying = false
        this.change(latest.id, fields)
      }
    } catch (err) {
      if (!this.disposed && !this.hidden)
        this.surface.toast(errorMessage(err), 'Tekrar dene', () => void this.retryWrite(entry), 0)
    } finally {
      entry.retrying = false
      entry.card?.lock(false)
      if (!this.disposed && this.entries.get(entry.pin.id) === entry) this.updateCard(entry)
    }
  }

  private async remove(id: string) {
    const entry = this.entries.get(id)
    if (!entry || this.disposed) return
    if (entry.failed)
      return this.surface.toast('Önce taslağı kaydedin.', 'Tekrar dene', () => void this.retryWrite(entry))
    try {
      const deleted = await api.patch(entry.pin, { deletedAt: Date.now() })
      if (this.disposed) return
      entry.card?.dispose()
      this.entries.delete(id)
      this.resolve()
      if (this.hidden) return
      this.surface.toast('Çöp kutusuna taşındı.', 'Geri al', () => {
        void api.patch(deleted, { deletedAt: null }).then(
          () => this.refresh(),
          (err) => {
            if (!this.disposed && !this.hidden) this.surface.toast(errorMessage(err))
          },
        )
      })
    } catch (err) {
      if (!this.disposed && !this.hidden) this.surface.toast(errorMessage(err))
    }
  }

  conceal() {
    this.concealment++
    this.hidden = true
    this.hide()
  }

  private hide() {
    clearTimeout(this.jumpTimer)
    if (this.frame) cancelAnimationFrame(this.frame)
    this.frame = undefined
    this.destination = undefined
    this.watch(false)
    this.tools.reset()
    this.ink.clear()
    for (const entry of this.entries.values()) {
      entry.card?.dispose()
      entry.target = entry.card = undefined
    }
    this.surface.dispose()
  }

  dispose() {
    this.disposed = true
    this.abort.abort()
    this.tools.dispose()
    this.hide()
    this.entries.clear()
  }
}
