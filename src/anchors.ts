import {
  attrMatches,
  blockOf,
  classMatches,
  clearMarkers,
  describe,
  findScope,
  isReadable,
  pathMatches,
} from './anchor/dom'
import { locatePoint } from './anchor/point'
import { CONTEXT } from './anchor/schema'
import type { Anchor, TextAnchor } from './anchor/schema'
import { clearTextIndices, TextIndex, textIndex } from './anchor/text-index'
export { isEditable } from './anchor/dom'
export { capturePoint } from './anchor/point'
export { isAnchor } from './anchor/schema'
export type { Anchor, PointAnchor, TextAnchor } from './anchor/schema'

export interface ResolvedAnchor {
  element: Element
  range?: Range
  rect: () => DOMRect
}

export function invalidateAnchors(records?: MutationRecord[]): void {
  clearMarkers()
  clearTextIndices(records)
}

function container(node: Node): Element | null {
  return node instanceof Element ? node : node.parentElement
}

export function captureText(range: Range): TextAnchor | null {
  const a = container(range.startContainer)
  const b = container(range.endContainer)
  if (range.collapsed || !a || !b || !isReadable(a) || !isReadable(b)) return null
  // Capture can happen before the asynchronous observer runs, or when no
  // annotations exist and there is intentionally no observer on the page.
  invalidateAnchors()
  const target = describe(blockOf(range.commonAncestorContainer))
  const root = findScope(target.scope)
  if (!root || !root.contains(a) || !root.contains(b)) return null
  const index = new TextIndex(root)
  const offsets = index.offsets(range)
  if (!offsets) return null
  const { start, end } = offsets
  const text = index.text
  const quote = text.slice(start, end)
  return {
    kind: 'text',
    target,
    start,
    end,
    quote,
    unique: text.indexOf(quote) === text.lastIndexOf(quote),
    prefix: text.slice(Math.max(0, start - CONTEXT), start),
    suffix: text.slice(end, end + CONTEXT),
  }
}

// A previous amount should not match inside a new, longer number such as 13,80.
function sameNumber(anchor: TextAnchor, left: string, right: string): boolean {
  const before = /\p{N}[., ]?$/u
  const after = /^[., ]?\p{N}/u
  return (
    (!/^\p{N}/u.test(anchor.quote) || before.exec(left)?.[0] === before.exec(anchor.prefix)?.[0]) &&
    (!/\p{N}$/u.test(anchor.quote) || after.exec(right)?.[0] === after.exec(anchor.suffix)?.[0])
  )
}

function contextScore(anchor: TextAnchor, left: string, right: string): number {
  let a = 0
  let b = 0
  while (a < anchor.prefix.length && anchor.prefix.at(-1 - a) === left.at(-1 - a)) a++
  while (b < anchor.suffix.length && anchor.suffix[b] === right[b]) b++
  return a + b
}

function firstRect(range: Range): DOMRect {
  for (const rect of range.getClientRects()) if (rect.width && rect.height) return rect
  return range.getBoundingClientRect()
}

function locateText(anchor: TextAnchor): ResolvedAnchor | null {
  const root = findScope(anchor.target.scope)
  if (!root || !isReadable(root)) return null
  const index = textIndex(root)
  const { text } = index
  const { quote, target } = anchor
  // Exact quote and stable scope are mandatory. Ordinals and old offsets
  // contribute only weak evidence: inserting a sibling must not win a tie.
  let winner: Range | null = null
  let bestContext = -1
  let best = -1
  let runnerUp = -1
  let count = 0
  for (let start = text.indexOf(quote); start !== -1; start = text.indexOf(quote, start + 1)) {
    if (++count > 1024) return null
    const end = start + quote.length
    const left = text.slice(Math.max(0, start - CONTEXT), start)
    const right = text.slice(end, end + CONTEXT)
    if (!sameNumber(anchor, left, right)) continue
    const range = index.range(start, end)
    if (!range) continue
    const block = blockOf(range.commonAncestorContainer)
    const context = contextScore(anchor, left, right)
    let score = context
    if (attrMatches(block, target)) score += 4
    if (classMatches(block, target)) score += 2
    if (start === anchor.start) score++
    if (block.localName === target.tag && pathMatches(block, target)) score++
    if (score > best) {
      runnerUp = best
      best = score
      bestContext = context
      winner = range
    } else runnerUp = Math.max(runnerUp, score)
  }
  if (!winner) return null
  // The sole surviving copy could be the wrong one. Stable message ids
  // already scope independent chat turns before this test.
  if (!anchor.unique && count === 1) return null
  // A small, unscoped quote such as a price or a single word can move to an
  // unrelated paragraph. Even a unique occurrence needs corroborating context.
  if (!target.scope && quote.length < 24 && count === 1) {
    const available = anchor.prefix.length + anchor.suffix.length
    if (available ? bestContext < Math.min(6, available) : text !== quote) return null
  }
  if ((!anchor.unique || count > 1) && (best < 10 || best - runnerUp < 6)) return null
  const range = winner
  const element = container(range.startContainer)
  if (!element || !isReadable(element) || !firstRect(range).height) return null
  return { element, range, rect: () => firstRect(range) }
}

export function resolveAnchor(anchor: Anchor): ResolvedAnchor | null {
  if (anchor.kind === 'text') return locateText(anchor)
  if (anchor.kind === 'free') {
    const element = document.documentElement
    return {
      element,
      rect: () =>
        new DOMRect(
          Math.min(element.scrollWidth, anchor.x) - window.scrollX,
          Math.min(element.scrollHeight, anchor.y) - window.scrollY,
        ),
    }
  }
  const element = locatePoint(anchor)
  if (!element) return null
  return {
    element,
    rect: () => {
      const rect = element.getBoundingClientRect()
      return new DOMRect(rect.left + rect.width * anchor.x, rect.top + rect.height * anchor.y)
    },
  }
}
