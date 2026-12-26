import {
  Check,
  CircleAlert,
  Ellipsis,
  GripHorizontal,
  ListChecks,
  Minus,
  Palette,
  Pencil,
  Star,
  StickyNote,
  Trash2,
} from 'lucide'
import { MAX_TEXT, papers, type Fields, type Pin } from '../model'
import { taskContinuation, taskStart, tasks, toggleChecklist, toggleTask, type Task } from '../tasks'
import { button, clamp, el, icon, swatches, type Surface } from './ui'

export type WriteState = 'pending' | 'failed' | 'saved'
type Actions = {
  change: (fields: Partial<Fields>) => void
  remove: () => void
  retry: () => void
  raise: () => number
}

export const size = { width: 242, height: 170 }
const minWidth = 194
const minHeight = 124
const marker = 32

const viewportWidth = () => Math.min(innerWidth, document.documentElement.clientWidth || innerWidth)
const viewportHeight = () => Math.min(innerHeight, document.documentElement.clientHeight || innerHeight)

function overlap(left: number, top: number, width: number, height: number, rect: DOMRect) {
  const w = Math.min(rect.right + 5, left + width) - Math.max(rect.left - 5, left)
  const h = Math.min(rect.bottom + 5, top + height) - Math.max(rect.top - 5, top)
  return Math.max(w, 0) * Math.max(h, 0)
}

/** A compact price or quote should stay legible, a large photo can host paper. */
export function obstacle(rect: DOMRect, text: boolean) {
  if (!rect.width || !rect.height) return
  if (text ? rect.height <= 180 : rect.width <= 300 && rect.height <= 88) return rect
}

function candidates(x: number, y: number, width: number, height: number, avoid?: DOMRect) {
  const left = (avoid?.left ?? x) - width - 16
  const right = (avoid?.right ?? x) + 16
  const below = (avoid?.bottom ?? y) + 12
  const above = (avoid?.top ?? y) - height - 12
  return [
    [right, y - 19],
    [left, y - 19],
    [x + 16, below],
    [x + 16, above],
    [x - width + 8, below],
    [x - width + 8, above],
    [right, below + height],
    [left, below + height],
  ]
}

export function offset(
  x: number,
  y: number,
  root: ShadowRoot,
  avoid?: DOMRect,
  dimensions = size,
  readingArea?: DOMRect,
) {
  const busy = [...root.querySelectorAll<HTMLElement>('.card:not([hidden])')].map((card) =>
    card.getBoundingClientRect(),
  )
  const { width, height } = dimensions
  let best = Infinity
  let result = { dx: 16, dy: 12 }
  for (const [preferredX, preferredY] of candidates(x, y, width, height, avoid)) {
    const left = clamp(preferredX, 8, viewportWidth() - width - 8)
    const top = clamp(preferredY, 8, viewportHeight() - height - 8)
    const covered = busy.reduce((sum, rect) => sum + overlap(left, top, width, height, rect), 0)
    const score =
      covered +
      (readingArea ? 0.25 * overlap(left, top, width, height, readingArea) : 0) +
      (avoid ? 2 * overlap(left, top, width, height, avoid) : 0) +
      Math.abs(left - preferredX) +
      Math.abs(top - preferredY) +
      0.1 * Math.abs(top - y)
    if (score < best) {
      best = score
      result = { dx: Math.round(left - x), dy: Math.round(top - y) }
    }
  }
  return result
}

export class Card {
  private box = el('section', 'card')
  private marker = button('pin', 'Notu aç', StickyNote, () => {
    this.actions.change({ minimized: false })
    this.focus()
  })
  private tether = el('div', 'tether')
  private input = el('textarea', 'body')
  private checklist = button('checklist', 'Kontrol listesine dönüştür', ListChecks, () => this.convertList())
  private editTasks = button('task-edit', 'Listeyi düzenle', Pencil, () => this.edit())
  private list = el('div', 'body task-list')
  private progress = el('span', 'task-progress')
  private renderedText?: string
  private undoTask?: { before: string; after: string }
  private status = el('span', 'save-status')
  private retry = button('retry', 'Tekrar dene', CircleAlert, () => this.actions.retry(), true)
  private favorite = button('favorite', 'Favori', Star, () =>
    this.actions.change({ favorite: !this.pin.favorite }),
  )
  private palette = button('palette', 'Rengi değiştir', Palette, () => this.showColors(!this.choices))
  private choices?: HTMLElement
  private position?: { x: number; y: number; visible: boolean; avoid?: DOMRect; clip?: DOMRect }
  private preview?: Partial<Fields>
  private state?: WriteState
  private z = 1

  constructor(
    private surface: Surface,
    private pin: Pin,
    private actions: Actions,
  ) {
    this.box.ariaLabel = 'Yapışkan not'
    this.box.dataset.id = this.marker.dataset.id = pin.id
    this.box.hidden = this.marker.hidden = this.tether.hidden = true
    const grip = button('grip', 'Taşı · Sürükleyin veya ok tuşlarını kullanın', GripHorizontal)
    const collapse = button('collapse', 'Küçült', Minus, () => {
      this.actions.change({ minimized: true })
      this.marker.focus({ preventScroll: true })
    })
    const head = el('div', 'head')
    head.append(grip, this.editTasks, this.checklist, this.favorite, this.palette, collapse)
    this.list.role = 'group'
    this.list.ariaLabel = 'Kontrol listesi'
    this.progress.role = 'progressbar'
    this.progress.ariaLabel = 'Tamamlanan görevler'
    this.list.addEventListener('change', (event) => {
      if (!(event.target instanceof HTMLInputElement)) return
      const before = this.pin.text
      const after = toggleTask(before, Number(event.target.dataset.line))
      if (before === after) return
      // The native checkbox already changed. Keep its focus, keyboard state
      // and scroll position intact while the optimistic write is pending.
      this.renderedText = after
      this.undoTask = { before, after }
      this.actions.change({ text: after })
    })
    this.list.addEventListener('keydown', (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        event.key.toLowerCase() === 'z' &&
        this.undoTask
      ) {
        event.preventDefault()
        this.undo(this.undoTask)
      }
    })
    this.input.placeholder = 'Bir not yazın…'
    this.input.ariaLabel = 'Not metni'
    this.input.maxLength = MAX_TEXT
    this.input.autocomplete = 'off'
    this.input.spellcheck = false
    this.input.addEventListener('input', () => this.actions.change({ text: this.input.value }))
    this.input.addEventListener('blur', () => this.syncList())
    this.input.addEventListener('keydown', (event) => {
      if (event.isComposing) return
      if (event.key === 'Escape' || (event.key === 'Enter' && (event.ctrlKey || event.metaKey))) {
        event.preventDefault()
        this.input.blur()
      } else if (event.key === 'Enter' && !event.shiftKey && !event.altKey) this.continueList(event)
    })
    const remove = button('delete', 'Çöpe taşı', Trash2, this.actions.remove)
    const resize = button('resize', 'Boyutlandır · Sürükleyin veya ok tuşlarını kullanın')
    const foot = el('div', 'foot')
    foot.append(remove, this.progress, this.status, this.retry, resize)
    this.box.append(head, this.input, this.list, foot)
    this.box.addEventListener('focusin', () => this.raise())
    this.box.addEventListener('pointerdown', () => this.raise())
    this.box.addEventListener('focusout', (e) => {
      if (!this.box.contains(e.relatedTarget as Node | null)) this.showColors(false)
    })
    this.box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.choices) {
        this.showColors(false)
        this.palette.focus({ preventScroll: true })
      }
    })
    this.handle(grip, false)
    this.handle(resize, true)
    this.surface.mount().append(this.tether, this.box, this.marker)
    this.raise()
    this.update(pin, 'saved')
  }

  private convertList() {
    const before = this.pin.text
    const after = toggleChecklist(before)
    if (after.length > MAX_TEXT) return this.surface.toast('Liste için yeterli yer yok. Notu biraz kısaltın.')
    this.actions.change({ text: after })
    if (!tasks(after).length) this.edit()
    if (tasks(before).some((task) => task.done)) {
      this.surface.toast('Liste düz metne dönüştürüldü.', 'Geri al', () => this.undo({ before, after }))
    }
  }

  private undo({ before, after }: { before: string; after: string }) {
    if (!this.box.isConnected || this.pin.text !== after) return
    this.undoTask = undefined
    this.actions.change({ text: before })
    this.focus()
  }

  private continueList(event: KeyboardEvent) {
    const { value, selectionStart, selectionEnd } = this.input
    const edit = taskContinuation(value, selectionStart, selectionEnd)
    if (!edit) return
    event.preventDefault()
    if (value.length + edit.insert.length - (edit.end - edit.start) > MAX_TEXT)
      return this.surface.toast('Notta yeni madde için yeterli yer yok.')
    this.input.setRangeText(edit.insert, edit.start, edit.end, 'end')
    if (selectionEnd === value.length) this.input.scrollTop = this.input.scrollHeight
    this.actions.change({ text: this.input.value })
  }

  private syncList(incoming = false) {
    const text = this.pin.text
    if (this.undoTask?.after !== text) this.undoTask = undefined
    const items = tasks(text)
    const active = items.length > 0 || !!taskStart(text)
    this.checklist.setAttribute('aria-pressed', String(active))
    this.checklist.title = active ? 'Düz metne dönüştür' : 'Kontrol listesine dönüştür'
    this.checklist.ariaLabel = this.checklist.title
    // Background tabs retain their previous activeElement. A dashboard edit
    // can turn a focused plaintext note into a checklist while that tab sleeps.
    const show = items.length > 0 && (incoming || this.surface.root.activeElement !== this.input)
    this.input.hidden = show
    this.list.hidden = this.editTasks.hidden = !show
    this.progress.hidden = !items.length
    if (!items.length) return
    const completed = items.filter((item) => item.done).length
    this.progress.textContent = completed + '/' + items.length
    this.progress.ariaValueNow = String(completed)
    this.progress.ariaValueMax = String(items.length)
    this.progress.title =
      this.progress.ariaValueText = `${items.length} görevden ${completed} tanesi tamamlandı`
    this.progress.style.setProperty('--done', (completed / items.length) * 100 + '%')
    if (show && this.renderedText !== text) this.renderList(text, items)
  }

  private renderList(text: string, items: Task[]) {
    const fragment = document.createDocumentFragment()
    const rows = text.split(/\r?\n/)
    let line = 0
    const prose = (end: number) => {
      if (end > line) fragment.append(el('div', 'task-copy', rows.slice(line, end).join('\n')))
    }
    for (const item of items) {
      prose(item.line)
      const row = el('label', 'task-row')
      const check = el('input', 'task-check')
      check.type = 'checkbox'
      check.checked = item.done
      check.dataset.line = row.dataset.line = String(item.line)
      row.append(check, el('span', '', item.label))
      fragment.append(row)
      line = item.line + 1
    }
    prose(rows.length)
    this.list.replaceChildren(fragment)
    this.renderedText = text
  }

  private showColors(open: boolean) {
    this.palette.setAttribute('aria-expanded', String(open))
    // Removing the focused chip can synchronously fire focusout.
    const old = this.choices
    this.choices = undefined
    old?.remove()
    if (!open) return
    const list = swatches((color) => {
      this.showColors(false)
      this.actions.change({ color })
      this.focus()
    }, this.pin.color)
    this.choices = list
    this.box.append(list)
    list.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus({ preventScroll: true })
  }

  private handle(handle: HTMLButtonElement, resizing: boolean) {
    const difference = (rect: DOMRect, dx: number, dy: number): Partial<Fields> => {
      if (!this.position) return {}
      return resizing
        ? {
            width: Math.round(clamp(rect.width + dx, minWidth, Math.min(1400, innerWidth - rect.x - 8))),
            height: Math.round(clamp(rect.height + dy, minHeight, Math.min(1400, innerHeight - rect.y - 8))),
          }
        : {
            dx: Math.round(clamp(rect.x + dx, 8, innerWidth - rect.width - 8) - this.position.x),
            dy: Math.round(clamp(rect.y + dy, 8, innerHeight - rect.height - 8) - this.position.y),
          }
    }
    handle.addEventListener('pointerdown', (start) => {
      if (start.button !== 0 || !start.isPrimary) return
      start.preventDefault()
      handle.setPointerCapture(start.pointerId)
      this.showColors(false)
      this.box.classList.add('moving')
      const rect = this.box.getBoundingClientRect()
      handle.onpointermove = (event) => {
        if (event.pointerId !== start.pointerId) return
        this.preview = difference(rect, event.clientX - start.clientX, event.clientY - start.clientY)
        this.draw()
      }
      const finish = (event: PointerEvent) => {
        if (event.pointerId !== start.pointerId) return
        handle.onpointermove = handle.onpointerup = handle.onlostpointercapture = null
        this.box.classList.remove('moving')
        const changes = this.preview
        this.preview = undefined
        if (changes && event.type === 'pointerup') this.actions.change(changes)
        this.draw()
      }
      handle.onpointerup = handle.onlostpointercapture = finish
    })
    handle.addEventListener('keydown', (event) => {
      const step = event.shiftKey ? 1 : 10
      const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0
      const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0
      if (!dx && !dy) return
      event.preventDefault()
      this.actions.change(difference(this.box.getBoundingClientRect(), dx, dy))
    })
  }

  private raise() {
    this.z = this.actions.raise()
    this.box.style.zIndex = this.marker.style.zIndex = String(this.z)
  }

  update(pin: Pin, state: WriteState) {
    const changed = !this.state || this.pin.text !== pin.text
    this.pin = pin
    for (const target of [this.box, this.marker, this.tether])
      target.style.setProperty('--paper', papers[pin.color])
    const incoming = changed && this.input.value !== pin.text
    if (incoming) this.input.value = pin.text
    if (changed) this.syncList(incoming)
    this.favorite.setAttribute('aria-pressed', String(pin.favorite))
    if (state !== this.state) {
      this.state = state
      this.box.dataset.state = state
      this.status.hidden = state === 'failed'
      this.retry.hidden = state !== 'failed'
      this.status.replaceChildren(
        icon(state === 'saved' ? Check : Ellipsis, 13),
        state === 'saved' ? 'Kaydedildi' : 'Kaydediliyor',
      )
    }
    this.draw()
  }

  locate(x: number, y: number, visible: boolean, avoid?: DOMRect, clip?: DOMRect) {
    this.position = { x, y, visible, avoid, clip }
    this.draw()
  }

  private draw() {
    const pos = this.position
    const hidden = !pos?.visible
    const pin = this.preview ? { ...this.pin, ...this.preview } : this.pin
    this.box.hidden = hidden || pin.minimized
    this.marker.hidden = hidden || !pin.minimized
    this.tether.hidden = hidden || pin.minimized
    if (!pos || hidden) return
    let { x, y } = pos
    const { avoid, clip } = pos
    const vw = viewportWidth(),
      vh = viewportHeight()
    if (pin.minimized) {
      const markerX = avoid
        ? avoid.right + marker + 9 <= vw
          ? avoid.right + 4
          : avoid.left - marker - 4
        : x + 4
      const markerY = markerX < 4 ? (avoid?.top ?? y) - marker : y - marker / 2
      // Individual translate applies outside the entrance scale. Scaling a
      // transform: translate(...) would move the hit area across the page.
      this.marker.style.translate = `${clamp(markerX, 4, vw - marker - 6)}px ${clamp(markerY, 4, vh - marker - 6)}px`
      return
    }
    const width = Math.min(Math.max(pin.width, minWidth), vw - 16)
    const height = Math.min(Math.max(pin.height, minHeight), vh - 16)
    // In a scrolling conversation, avoid placing a note over the fixed composer.
    let minY = 8,
      maxY = vh - height - 8
    if (clip && !this.preview && Math.min(vh, clip.bottom) - Math.max(0, clip.top) >= height + 16) {
      minY = Math.max(8, clip.top + 8)
      maxY = Math.min(maxY, clip.bottom - height - 8)
    }
    let left = clamp(x + pin.dx, 8, vw - width - 8)
    let top = clamp(y + pin.dy, minY, maxY)
    // Preserve manual positions when they fit. If reflow pushed paper over the
    // selected text, try the other side before allowing the overlap.
    if (
      !this.preview &&
      avoid &&
      (left !== x + pin.dx || top !== y + pin.dy) &&
      overlap(left, top, width, height, avoid)
    ) {
      for (const [cx, cy] of candidates(x, y, width, height, avoid)) {
        const fitX = clamp(cx, 8, vw - width - 8)
        const fitY = clamp(cy, minY, maxY)
        if (!overlap(fitX, fitY, width, height, avoid)) {
          left = fitX
          top = fitY
          break
        }
      }
    }
    if (avoid) {
      if (left > avoid.right) x = avoid.right + 4
      else if (left + width < avoid.left) x = avoid.left - 4
      else if (top > avoid.bottom) y = avoid.bottom + 3
      else if (top + height < avoid.top) y = avoid.top - 3
    }
    this.box.style.width = width + 'px'
    this.box.style.height = height + 'px'
    this.box.style.transform = `translate(${Math.round(left)}px,${Math.round(top)}px)`
    const dx = clamp(x, left + 12, left + width - 12) - x
    const dy = clamp(y, top + 12, top + height - 12) - y
    const length = Math.hypot(dx, dy)
    this.tether.classList.toggle('far', length > 70)
    this.tether.style.width = length + 'px'
    this.tether.style.transform = `translate(${x}px,${y}px) rotate(${Math.atan2(dy, dx)}rad)`
  }

  focus() {
    this.raise()
    if (this.pin.minimized) this.marker.focus({ preventScroll: true })
    else if (!this.list.hidden) this.editTasks.focus({ preventScroll: true })
    else this.edit()
  }

  private edit() {
    this.list.hidden = this.editTasks.hidden = true
    this.input.hidden = false
    this.input.focus({ preventScroll: true })
    this.input.setSelectionRange(this.input.value.length, this.input.value.length)
  }

  lock(value: boolean) {
    this.box.inert = this.marker.inert = value
  }

  flash() {
    const target = this.pin.minimized ? this.marker : this.box
    target.classList.remove('flash')
    void target.offsetWidth
    target.classList.add('flash')
    window.setTimeout(() => target.classList.remove('flash'), 1500)
    this.raise()
  }

  dispose() {
    this.box.remove()
    this.marker.remove()
    this.tether.remove()
  }
}
