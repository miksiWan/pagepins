import { ArrowRight, Check, Highlighter, Link2, MousePointer2, StickyNote, Trash2, X } from 'lucide'
import { capturePoint, captureText, isEditable } from '../anchors'
import { blockOf } from '../anchor/dom'
import { papers, type Color, type Draft, type Fields, type Mode, type Pin } from '../model'
import { obstacle, offset, size } from './card'
import type { Ink } from './ink'
import { button, clamp, el, icon, swatches, type Surface } from './ui'

// At placement time prefer a clear margin beside the paragraph. For a very
// large block use the selection itself, keeping the note close to the quote.
function textPosition(range: Range, root: ShadowRoot) {
  const rect = [...range.getClientRects()].find((r) => r.width && r.height) ?? range.getBoundingClientRect()
  const block = blockOf(range.commonAncestorContainer).getBoundingClientRect()
  const readingArea = block.height <= 160 && block.width <= innerWidth ? block : undefined
  return offset(rect.left, rect.top, root, obstacle(range.getBoundingClientRect(), true), size, readingArea)
}

interface Actions {
  active: () => boolean
  add: (draft: Draft) => void
  change: (id: string, change: Partial<Fields>, focus?: boolean) => void
  remove: (id: string) => void
  reveal: (id: string) => void
}

export class Tools {
  private toolbar?: HTMLElement
  private placement?: HTMLElement
  private hint?: HTMLElement
  private rebind?: Pin
  private selectTimer?: number
  private keyboard = false
  private pointing = false
  private abort = new AbortController()
  private lastColor: Color = 'lemon'
  private placeKey?: (key: string) => boolean
  private redraw?: () => void

  constructor(
    private surface: Surface,
    private ink: Ink,
    private actions: Actions,
  ) {
    const options = { capture: true, signal: this.abort.signal }
    const outside = (e: Event) => e.target !== surface.host
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!outside(e)) return
        this.pointing = true
        this.keyboard = false
        this.closeToolbar()
      },
      options,
    )
    document.addEventListener(
      'pointercancel',
      () => {
        this.pointing = false
      },
      options,
    )
    document.addEventListener(
      'pointerup',
      (e) => {
        this.pointing = false
        if (!outside(e) || e.button !== 0 || !e.isPrimary || !actions.active() || this.placement) return
        const target = e.target
        if (!(target instanceof Element) || isEditable(target)) return
        if (!getSelection()?.isCollapsed) return this.scheduleSelection()
        if (target.closest('a, button, summary, [role=button], [role=link]') && !e.altKey) return
        const hit = ink.hit(e.clientX, e.clientY)
        if (hit.length && !this.rebind) this.edit(hit)
      },
      options,
    )
    document.addEventListener(
      'selectionchange',
      () => {
        if (this.pointing || this.placement || !actions.active()) return
        if (!getSelection()?.isCollapsed) this.scheduleSelection()
        else if (this.toolbar?.dataset.action === 'select') this.closeToolbar()
      },
      options,
    )
    document.addEventListener(
      'keydown',
      (e) => {
        if (e.isComposing) return
        if (e.key === 'Escape' && (this.toolbar || this.hint)) {
          e.preventDefault()
          e.stopImmediatePropagation()
          this.reset()
        } else if (this.placeKey && this.placeKey(e.key)) {
          e.preventDefault()
          e.stopImmediatePropagation()
        } else if (e.key === 'Tab' && this.toolbar && !this.toolbar.hidden && outside(e) && !e.shiftKey) {
          e.preventDefault()
          this.toolbar.querySelector('button')?.focus({ preventScroll: true })
        } else if (outside(e)) this.keyboard = true
      },
      options,
    )
  }

  private closeToolbar() {
    clearTimeout(this.selectTimer)
    this.toolbar?.remove()
    this.toolbar = this.redraw = undefined
  }

  reset() {
    this.closeToolbar()
    this.hint?.remove()
    this.placement?.remove()
    this.hint = this.placement = this.rebind = this.placeKey = undefined
  }

  dispose() {
    this.abort.abort()
    this.reset()
  }

  position() {
    this.redraw?.()
  }

  mode(mode: Mode, pin?: Pin) {
    this.reset()
    this.rebind = pin
    const hint = (this.hint = el('div', 'hint'))
    const place = mode === 'place'
    const label = pin
      ? place
        ? 'Yeni konuma tıklayın'
        : 'Bağlamak istediğiniz metni seçin'
      : place
        ? 'Not bırakmak için tıklayın'
        : 'Vurgulamak için metin seçin'
    hint.append(
      icon(pin ? Link2 : place ? MousePointer2 : Highlighter),
      el('span', '', label),
      button('close', 'İptal (Esc)', X, () => this.reset()),
    )
    hint.role = 'status'
    this.surface.mount().append(hint)
    if (!place) {
      if (!pin) this.selection()
      else getSelection()?.removeAllRanges()
      return
    }
    const layer = (this.placement = el('div', 'placement'))
    const preview = el('div', 'preview', pin ? 'Yeni konum' : 'Yeni not')
    preview.style.setProperty('--paper', papers[pin?.color ?? this.lastColor])
    layer.append(preview)
    this.surface.root.append(layer)
    let x = innerWidth / 2,
      y = innerHeight / 2
    const move = (left: number, top: number) => {
      x = clamp(left, 0, innerWidth - 1)
      y = clamp(top, 0, innerHeight - 1)
      preview.style.transform = `translate(${clamp(x + 14, 4, innerWidth - 115)}px, ${clamp(y + 9, 4, innerHeight - 82)}px)`
    }
    const commit = (free: boolean) => {
      const target = free
        ? document.body
        : document.elementsFromPoint(x, y).find((e) => e !== this.surface.host)
      if (!target || isEditable(target)) {
        this.surface.toast('Yazı alanının dışında bir konum seçin.')
        return
      }
      this.reset()
      const anchor = capturePoint(target, x, y)
      const geometry = offset(x, y, this.surface.root, obstacle(target.getBoundingClientRect(), false))
      if (pin) this.actions.change(pin.id, { anchor, ...geometry, minimized: false }, true)
      else this.actions.add({ anchor, ...geometry, ...size, card: true, text: '', color: this.lastColor })
    }
    move(x, y)
    layer.onpointermove = (e) => move(e.clientX, e.clientY)
    layer.onpointerdown = (e) => e.preventDefault()
    layer.onclick = (e) => {
      e.preventDefault()
      move(e.clientX, e.clientY)
      commit(e.shiftKey)
    }
    this.placeKey = (key) => {
      if (key === 'Enter') commit(false)
      else if (key === 'ArrowUp') move(x, y - 12)
      else if (key === 'ArrowDown') move(x, y + 12)
      else if (key === 'ArrowLeft') move(x - 12, y)
      else if (key === 'ArrowRight') move(x + 12, y)
      else return false
      return true
    }
  }

  private scheduleSelection() {
    clearTimeout(this.selectTimer)
    this.selectTimer = window.setTimeout(() => this.selection(), this.keyboard ? 180 : 45)
  }

  private selection() {
    if (!this.actions.active() || this.placement || this.pointing) return
    const selection = getSelection()
    if (!selection || !selection.rangeCount || selection.isCollapsed) return
    const range = selection.getRangeAt(0).cloneRange()
    const start =
      range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement
    const end = range.endContainer instanceof Element ? range.endContainer : range.endContainer.parentElement
    if (
      !start ||
      !end ||
      isEditable(start) ||
      isEditable(end) ||
      (document.activeElement !== this.surface.host && isEditable(document.activeElement)) ||
      range.startContainer.getRootNode() !== document ||
      range.endContainer.getRootNode() !== document ||
      range.startContainer === this.surface.host ||
      range.endContainer === this.surface.host
    )
      return
    // Wait until explicit confirmation to read any text beyond the selection.
    const pin = this.rebind
    const save = (color: Color, card: boolean) => {
      const anchor = captureText(range)
      if (!anchor) {
        this.surface.toast('Bu metin vurgulanamadı. Daha kısa bir bölüm seçin.')
        this.closeToolbar()
        return
      }
      const geometry = textPosition(range, this.surface.root)
      this.lastColor = color
      this.reset()
      selection.removeAllRanges()
      if (pin) this.actions.change(pin.id, { anchor, ...geometry, minimized: false }, card)
      else this.actions.add({ anchor, ...geometry, ...size, color, card, text: '' })
    }
    const bar = this.createToolbar(range, 'select')
    if (pin) bar.append(button('confirm', 'Yeniden bağla', Check, () => save(pin.color, pin.card), true))
    else
      bar.append(
        swatches((color) => save(color, false)),
        button('attach', 'Not ekle', StickyNote, () => save(this.lastColor, true), true),
      )
    this.position()
  }

  private edit(hits: ReturnType<Ink['hit']>, index = 0) {
    const { pin, range } = hits[index]
    const bar = this.createToolbar(range, 'edit')
    bar.append(
      swatches((color) => {
        this.lastColor = color
        this.closeToolbar()
        this.actions.change(pin.id, { color })
      }, pin.color),
    )
    bar.append(
      button(
        'attach',
        pin.card ? 'Notu aç' : 'Not ekle',
        StickyNote,
        () => {
          this.closeToolbar()
          if (pin.card) this.actions.reveal(pin.id)
          else {
            const geometry = textPosition(range, this.surface.root)
            this.actions.change(pin.id, { ...geometry, card: true, minimized: false }, true)
          }
        },
        true,
      ),
    )
    bar.append(
      button('delete', pin.card ? 'Vurguyu ve notu çöpe taşı' : 'Vurguyu çöpe taşı', Trash2, () => {
        this.closeToolbar()
        this.actions.remove(pin.id)
      }),
    )
    if (hits.length > 1)
      bar.append(
        button(
          'next',
          `${index + 1}/${hits.length}`,
          ArrowRight,
          () => this.edit(hits, (index + 1) % hits.length),
          true,
        ),
      )
    this.position()
  }

  private createToolbar(range: Range, action: 'select' | 'edit') {
    this.closeToolbar()
    const bar = (this.toolbar = el('div', 'toolbar'))
    bar.role = 'group'
    bar.ariaLabel = 'Vurgu araçları'
    bar.dataset.action = action
    bar.onpointerdown = (event) => event.preventDefault()
    this.surface.mount().append(bar)
    this.redraw = () => {
      const rect = range.getBoundingClientRect()
      if (range.collapsed || !range.startContainer.isConnected || !rect.width || !rect.height)
        return this.closeToolbar()
      bar.hidden = rect.bottom < 0 || rect.top > innerHeight || rect.right < 0 || rect.left > innerWidth
      if (bar.hidden) return
      const w = bar.offsetWidth,
        h = bar.offsetHeight
      const top = rect.top > h + 13 ? rect.top - h - 10 : rect.bottom + 10
      bar.style.left = clamp(rect.left + rect.width / 2 - w / 2, 6, innerWidth - w - 6) + 'px'
      bar.style.top = clamp(top, 6, innerHeight - h - 6) + 'px'
    }
    return bar
  }
}
