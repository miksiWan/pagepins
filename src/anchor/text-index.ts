import { isBlock, isEditable, isExcluded } from './dom'
import { MAX_QUOTE } from './schema'

interface Run {
  node: Text
  start: number
  end: number
  section: number
}

// One run per nonempty Text node. Only the two actual boundary nodes need a
// reverse mapping from normalized offsets to DOM UTF-16 offsets.
function rawOffset(run: Run, at: number): number | null {
  let index = run.start
  for (const word of run.node.data.matchAll(/\S+/gu)) {
    if (at < index + word[0].length) return word.index + at - index
    index += word[0].length + 1
  }
  return null
}

function normalizedOffset(run: Run, offset: number): number {
  const count = run.node.data.slice(0, offset).trimStart().replace(/\s+/gu, ' ').length
  return Math.min(run.start + count, run.end)
}

function lowerBound(runs: Run[], predicate: (run: Run) => boolean): number {
  let lo = 0
  let hi = runs.length
  while (lo < hi) {
    const middle = (lo + hi) >>> 1
    if (predicate(runs[middle])) hi = middle
    else lo = middle + 1
  }
  return lo
}

export class TextIndex {
  readonly text: string
  readonly #runs: Run[] = []

  constructor(root: Element) {
    const parts: string[] = []
    let position = 0
    let gap = false
    let section = 0
    // Iterative depth-first traversal preserves inline word splits and inserts
    // synthetic spaces between paragraphs, table cells, <br>s and list items.
    let node: Node | null = root.firstChild
    while (node) {
      let descend = true
      if (node instanceof Element) {
        if (isExcluded(node)) {
          if (isEditable(node)) {
            section++
            gap = true
          }
          descend = false
        } else if (isBlock(node)) gap = true
      } else if (node instanceof Text && node.length) {
        const raw = node.data
        const content = raw.trim().replace(/\s+/gu, ' ')
        if (!content) gap = true
        else {
          if (position && (gap || /^\s/u.test(raw))) {
            parts.push(' ')
            position++
          }
          const end = position + content.length
          this.#runs.push({ node, start: position, end, section })
          parts.push(content)
          position = end
          gap = /\s$/u.test(raw)
        }
      }
      if (descend && node.firstChild) {
        node = node.firstChild
      } else {
        while (node && node !== root && !node.nextSibling) {
          node = node.parentNode
          if (node instanceof Element && isBlock(node)) gap = true
        }
        node = node === root ? null : (node?.nextSibling ?? null)
      }
    }
    this.text = parts.join('')
  }

  offsets(range: Range): { start: number; end: number } | null {
    const runs = this.#runs
    const first = runs[lowerBound(runs, (run) => range.comparePoint(run.node, run.node.length) >= 0)]
    const last = runs[lowerBound(runs, (run) => range.comparePoint(run.node, 0) > 0) - 1]
    if (!first || !last || first.section !== last.section) return null
    let start = first.node === range.startContainer ? normalizedOffset(first, range.startOffset) : first.start
    let end = last.node === range.endContainer ? normalizedOffset(last, range.endOffset) : last.end
    if (this.text[start] === ' ') start++
    if (this.text[end - 1] === ' ') end--
    if (start >= end || end - start > MAX_QUOTE) return null
    return { start, end }
  }

  range(start: number, end: number): Range | null {
    const runs = this.#runs
    const first = runs[lowerBound(runs, (run) => run.end > start)]
    const last = runs[lowerBound(runs, (run) => run.end >= end)]
    if (
      !first ||
      !last ||
      first.section !== last.section ||
      !first.node.isConnected ||
      !last.node.isConnected
    )
      return null
    const a = rawOffset(first, start)
    const b = rawOffset(last, end - 1)
    if (a === null || b === null) return null
    const range = document.createRange()
    range.setStart(first.node, a)
    range.setEnd(last.node, b + 1)
    return range
  }
}

const cache = new Map<Element, TextIndex>()
let cachedLength = 0
export function textIndex(root: Element): TextIndex {
  const existing = cache.get(root)
  if (existing) return existing
  const index = new TextIndex(root)
  if (cache.size >= 256 || cachedLength > 3_000_000) clearTextIndices()
  cache.set(root, index)
  cachedLength += index.text.length
  return index
}

export function clearTextIndices(records?: MutationRecord[]): void {
  if (!records || records.length > 100) {
    cache.clear()
    cachedLength = 0
    return
  }
  for (const [root, index] of cache) {
    if (
      !root.isConnected ||
      records.some(
        (record) =>
          root.contains(record.target) ||
          (record.type === 'childList' && Array.from(record.addedNodes).some((node) => node.contains(root))),
      )
    ) {
      cache.delete(root)
      cachedLength -= index.text.length
    }
  }
}
