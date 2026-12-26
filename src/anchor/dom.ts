import { keys, PATH_DEPTH, tag, token } from './schema'
import type { Marker, Target } from './schema'

const editors = [
  'input',
  'textarea',
  'select',
  'option',
  'button[contenteditable]',
  '[contenteditable]:not([contenteditable="false" i])',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="combobox"]',
  '[role="spinbutton"]',
  '.monaco-editor',
  '.cm-editor',
  '.CodeMirror',
  '[data-pagepins-host]',
].join(',')
const excluded = 'script,style,noscript,template,iframe,canvas,object,[hidden],[inert],[aria-hidden="true" i]'

export function isEditable(element: Element | null): boolean {
  return (
    !!element &&
    (document.designMode.toLowerCase() === 'on' ||
      (element instanceof HTMLElement && element.isContentEditable) ||
      !!element.closest(editors))
  )
}

export function isExcluded(element: Element): boolean {
  return element.matches(editors) || element.matches(excluded)
}

export function isReadable(element: Element): boolean {
  return (
    element.isConnected &&
    element.getRootNode() === document &&
    !isEditable(element) &&
    !element.closest(excluded)
  )
}

const blocks = new Set(
  (
    'address article aside blockquote br dd details dialog div dl dt fieldset figcaption figure footer form ' +
    'h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre section summary table tbody td tfoot th thead tr ul'
  ).split(' '),
)

export function isBlock(element: Element): boolean {
  return blocks.has(element.localName)
}

export function blockOf(node: Node): Element {
  let el = node instanceof Element ? node : (node.parentElement ?? document.body)
  while (!isBlock(el) && el !== document.body && el.parentElement) el = el.parentElement
  return el
}

const markerCache = new Map<string, Element | null>()
export function clearMarkers(): void {
  markerCache.clear()
}

export function selector(marker: Marker): string {
  return '[' + marker.key + '="' + CSS.escape(marker.value) + '"]'
}

/** A duplicate DOM id must not silently select the first matching record. */
export function findScope(marker: Marker | null): Element | null {
  if (!marker) return document.body
  const query = selector(marker)
  if (markerCache.has(query)) return markerCache.get(query) ?? null
  const results = document.querySelectorAll(query)
  const match = results.length === 1 ? results[0] : null
  if (markerCache.size >= 4096) markerCache.clear()
  markerCache.set(query, match)
  return match
}

function markers(el: Element): Marker[] {
  const result: Marker[] = []
  for (const key of keys) {
    const value = el.getAttribute(key)
    if (!token(value)) continue
    // Generated UI ids and positional chat turn numbers are not durable identities.
    if (key === 'id' && /^(?::|_r_|radix-|headlessui-|react-|mui-|ember\d)/i.test(value)) continue
    if (key === 'data-testid' && /^conversation-turn-\d+$/i.test(value)) continue
    result.push({ key, value })
  }
  return result
}

function binding(el: Element): Marker | null {
  let nearest: Marker | null = null
  for (let parent: Element | null = el; parent && parent !== document.body; parent = parent.parentElement) {
    for (const marker of markers(parent)) {
      // Message identity wins over a code block's id or a moving "turn" number.
      const message = marker.key === 'data-message-id' || marker.key === 'data-turn-id'
      if ((!nearest || message) && findScope(marker) === parent) {
        if (message) return marker
        nearest = marker
      }
    }
  }
  return nearest
}

function ordinal(el: Element): number {
  let index = 0
  let sibling = el.previousElementSibling
  while (sibling) {
    if (sibling.localName === el.localName) index++
    sibling = sibling.previousElementSibling
  }
  return index
}

// Never take CSS or HTML from the page as an executable selector.
export function describe(el: Element): Target {
  const scope = binding(el)
  const root = findScope(scope)
  const path: Target['path'] = []
  for (
    let node: Element | null = el;
    node && node !== root && path.length < PATH_DEPTH;
    node = node.parentElement
  ) {
    path.push({ tag: tag(node.localName) ? node.localName : 'div', index: ordinal(node) })
  }
  const classes = Array.from(el.classList).filter(token).slice(0, 4)
  return {
    scope,
    tag: tag(el.localName) ? el.localName : 'div',
    attr: markers(el)[0] ?? null,
    classes,
    path: path.reverse(),
  }
}

export function pathMatches(el: Element, target: Target): boolean {
  let node: Element | null = el
  for (let i = target.path.length - 1; i >= 0; i--) {
    const step = target.path[i]
    if (!node || node.localName !== step.tag || ordinal(node) !== step.index) return false
    node = node.parentElement
  }
  return !target.path.length || target.path.length === PATH_DEPTH || node === findScope(target.scope)
}

export function attrMatches(el: Element, t: Target): boolean {
  return t.attr !== null && el.getAttribute(t.attr.key) === t.attr.value
}
export function classMatches(el: Element, t: Target): boolean {
  return t.classes.length > 0 && t.classes.every((name) => el.classList.contains(name))
}
