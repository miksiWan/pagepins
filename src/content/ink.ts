import type { Pin } from '../model'
import { papers } from '../model'
import { el, type Surface } from './ui'

interface Mark {
  pin: Pin
  range: Range
}
const rectStyle = (rect: DOMRect) => ({
  transform: `translate(${rect.left}px,${rect.top}px)`,
  width: rect.width + 'px',
  height: rect.height + 'px',
})

/** Each mark owns its CSS name. Never clear() the site's HighlightRegistry. */
export class Ink {
  private prefix = 'pagepins-' + crypto.getRandomValues(new Uint32Array(4)).join('-') + '-'
  private sheet?: CSSStyleSheet
  private marks: Mark[] = []
  private fallback: HTMLElement[] = []
  private names: string[] = []
  private native = typeof Highlight === 'function' && !!CSS.highlights
  constructor(private surface: Surface) {}

  paint(marks: Mark[]) {
    this.clear()
    this.marks = marks.sort((a, b) => a.pin.createdAt - b.pin.createdAt || a.pin.id.localeCompare(b.pin.id))
    if (!marks.length) return
    if (!this.native) return this.position()
    try {
      const sheet = (this.sheet = new CSSStyleSheet())
      const styles = this.marks.map(({ range, pin }, i) => {
        const name = this.prefix + i
        this.names.push(name)
        const highlight = new Highlight(range)
        highlight.priority = i
        CSS.highlights.set(name, highlight)
        return `::highlight(${name}) { background-color: ${papers[pin.color]}; color: #211c2d; text-shadow: none }`
      })
      sheet.replaceSync(styles.join('\n'))
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
    } catch {
      this.clear()
      this.native = false
      this.marks = marks
      this.position()
    }
  }

  position() {
    if (this.native || !this.marks.length) return
    this.fallback.forEach((n) => n.remove())
    this.fallback = []
    for (const { range, pin } of this.marks) {
      for (const rect of range.getClientRects()) {
        if (rect.bottom < 0 || rect.top > innerHeight || !rect.width) continue
        const ink = el('span', 'ink')
        Object.assign(ink.style, rectStyle(rect))
        ink.style.setProperty('--paper', papers[pin.color])
        this.fallback.push(ink)
      }
    }
    this.surface.mount().append(...this.fallback)
  }

  hit(x: number, y: number) {
    return this.marks
      .filter(({ range }) =>
        [...range.getClientRects()].some(
          (rect) => rect.left <= x && rect.right >= x && rect.top <= y && rect.bottom >= y,
        ),
      )
      .reverse()
  }

  flash(rect: DOMRect) {
    const glow = el('div', 'glow')
    Object.assign(glow.style, rectStyle(rect))
    this.surface.mount().append(glow)
    window.setTimeout(() => glow.remove(), 1500)
  }

  clear() {
    this.marks = []
    for (const name of this.names) CSS.highlights.delete(name)
    this.names = []
    this.fallback.forEach((n) => n.remove())
    this.fallback = []
    if (this.sheet) {
      if (document.adoptedStyleSheets.includes(this.sheet)) {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== this.sheet)
      }
      this.sheet = undefined
    }
  }
}
