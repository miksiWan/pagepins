import { clearMarkers, describe, findScope, isExcluded, isReadable, pathMatches, selector } from './dom'
import { tag } from './schema'
import type { Anchor, PointAnchor } from './schema'

// A bounded, non-security equality hint. Don't persist surrounding article
// paragraphs, image URLs, form values or labels in the note.
function fingerprint(element: Element): string {
  let sample = element.getAttribute('alt') || element.getAttribute('aria-label') || ''
  if (element instanceof HTMLImageElement && !sample) {
    const src = element.currentSrc || element.src
    if (/^https?:/i.test(src) && URL.canParse(src)) sample = new URL(src).pathname
  }
  if (!sample) {
    const tree = document.createTreeWalker(element, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) =>
      node instanceof Element
        ? isExcluded(node)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_SKIP
        : NodeFilter.FILTER_ACCEPT,
    )
    let visited = 0
    for (let n = tree.nextNode(); n && sample.length < 128 && visited < 24; n = tree.nextNode()) {
      sample += (n.nodeValue ?? '').slice(0, 128).trim()
      visited++
    }
  }
  sample = sample.slice(0, 128).replace(/\s+/gu, '')
  if (!sample) return ''
  let hash = 0x811c9dc5
  for (let i = 0; i < sample.length; i++) hash = Math.imul(hash ^ sample.charCodeAt(i), 0x01000193)
  return (hash >>> 0).toString(16).padStart(8, '0')
}

function locate(anchor: PointAnchor): Element | null {
  const target = anchor.target
  const root = findScope(target.scope)
  if (!root || !isReadable(root)) return null
  if (!target.path.length) return root
  if (target.attr) {
    const byKey = root.querySelectorAll(selector(target.attr))
    if (byKey.length === 1) return byKey[0]
  }
  const query = target.tag + target.classes.map((name) => '.' + CSS.escape(name)).join('')
  let candidates = root.querySelectorAll(query)
  // A stable unique class plus the local path survives a changing price.
  if (target.classes.length && candidates.length === 1 && pathMatches(candidates[0], target))
    return candidates[0]
  if (!candidates.length && target.classes.length) candidates = root.querySelectorAll(target.tag)
  if (candidates.length === 1 && target.scope && !anchor.fingerprint) return candidates[0]
  if (candidates.length > 2_000 || !anchor.fingerprint) return null
  let match: Element | null = null
  for (const el of candidates) {
    if (isReadable(el) && fingerprint(el) === anchor.fingerprint) {
      if (match) return null
      match = el
    }
  }
  return match
}

export function locatePoint(anchor: PointAnchor): Element | null {
  const element = locate(anchor)
  return element && isReadable(element) && element.getClientRects().length ? element : null
}

function fraction(value: number): number {
  return Math.min(1, Math.max(0, value))
}

export function capturePoint(element: Element, x: number, y: number): Anchor {
  clearMarkers()
  // Small icons and repeated inline spans often have no lasting identity.
  // Move up only as far as necessary to describe a unique, readable container.
  for (
    let el: Element | null = element;
    el && el !== document.body && el !== document.documentElement;
    el = el.parentElement
  ) {
    if (!tag(el.localName) || !isReadable(el)) continue
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) continue
    const target = describe(el)
    const root = findScope(target.scope)
    if (!root) continue
    // A repeated price class or test-id is a weak clue. It must not become
    // authoritative if one of two identical cards disappears on a later visit.
    if (el !== root) {
      if (target.attr && root.querySelectorAll(selector(target.attr)).length !== 1) target.attr = null
      const query = target.tag + target.classes.map((name) => '.' + CSS.escape(name)).join('')
      if (target.classes.length && root.querySelectorAll(query).length !== 1) target.classes = []
    }
    const point: PointAnchor = {
      kind: 'point',
      target,
      fingerprint: fingerprint(el),
      x: fraction((x - rect.left) / rect.width),
      y: fraction((y - rect.top) / rect.height),
    }
    if (locate(point) === el) return point
  }
  return { kind: 'free', x: x + window.scrollX, y: y + window.scrollY }
}
