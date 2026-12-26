import { Check, X, createElement } from 'lucide'
import { colors, papers, type Color } from '../model'
import styles from './paper.css'

export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
export type Icon = Parameters<typeof createElement>[0]

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, name: string, label?: string) {
  const node = document.createElement(tag)
  node.className = name
  if (label !== undefined) node.textContent = label
  return node
}

export function icon(node: Icon, size = 16) {
  return createElement(node, { width: size, height: size, 'stroke-width': 1.9, 'aria-hidden': 'true' })
}

export function button(name: string, label: string, graphic?: Icon, action?: () => void, visible = false) {
  const btn = el('button', name)
  btn.type = 'button'
  btn.title = label
  btn.setAttribute('aria-label', label)
  if (graphic) btn.append(icon(graphic))
  if (visible) btn.append(label)
  if (action) btn.addEventListener('click', action)
  return btn
}

export function swatches(action: (color: Color) => void, current?: Color) {
  const group = el('div', 'swatches')
  group.role = 'group'
  group.ariaLabel = 'Renk seçin'
  for (const color of Object.keys(colors) as Color[]) {
    const swatch = button('swatch', colors[color], Check, () => action(color))
    swatch.setAttribute('aria-pressed', String(color === current))
    swatch.style.setProperty('--paper', papers[color])
    swatch.dataset.color = color
    group.append(swatch)
  }
  return group
}

// The only page-visible node is a transparent, untabbable host. Contents, including
// private text, stay in the closed shadow tree and never affect layout.
export class Surface {
  host = el('div', '')
  root = this.host.attachShadow({ mode: 'closed' })
  private notice?: HTMLElement
  private timer?: number

  constructor() {
    this.host.setAttribute('data-pagepins-host', '')
    this.host.setAttribute('data-pagepins', '')
    this.host.lang = 'tr'
    this.host.dir = 'ltr'
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(styles)
    this.root.adoptedStyleSheets = [sheet]
    for (const type of [
      'keydown',
      'keypress',
      'keyup',
      'input',
      'change',
      'beforeinput',
      'paste',
      'cut',
      'copy',
      'click',
      'dblclick',
      'contextmenu',
      'mousedown',
      'mouseup',
      'pointerdown',
      'pointerup',
      'pointermove',
      'touchstart',
      'touchend',
    ])
      this.root.addEventListener(type, (e) => e.stopPropagation())
  }

  mount() {
    if (!this.host.isConnected) document.documentElement.append(this.host)
    return this.root
  }

  dismiss() {
    clearTimeout(this.timer)
    this.notice?.remove()
    this.notice = undefined
  }

  toast(message: string, label?: string, action?: () => void, duration = 5200) {
    this.dismiss()
    const notice = (this.notice = el('div', 'toast'))
    notice.role = 'status'
    notice.append(el('span', '', message))
    if (action && label)
      notice.append(
        button(
          'undo',
          label,
          undefined,
          () => {
            this.dismiss()
            action()
          },
          true,
        ),
      )
    notice.append(button('close', 'Kapat', X, () => this.dismiss()))
    this.mount().append(notice)
    if (duration) this.timer = window.setTimeout(() => this.dismiss(), duration)
  }

  dispose() {
    this.dismiss()
    this.host.remove()
  }
}
