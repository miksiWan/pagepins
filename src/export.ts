import { identify } from './identity'
import { colors, type Page, type Pin } from './model'
import { tasks } from './tasks'

export interface PageGroup {
  page: Page
  pins: Pin[]
}

// Keep the selected column order. Within a page, edits should not shuffle the
// reading order. Distinct URLs can intentionally resolve to the same page key.
export function groupByPage(pins: Pin[]): PageGroup[] {
  const pages = new Map<string, PageGroup>()
  for (const pin of pins) {
    const key = pin.page.key
    if (!pages.has(key)) pages.set(key, { page: pin.page, pins: [] })
    pages.get(key)!.pins.push(pin)
  }
  for (const group of pages.values()) {
    group.pins.sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id, 'en'))
    group.page = group.pins[group.pins.length - 1].page
  }
  return [...pages.values()]
}

const lines = /\r\n|[\n\r\u2028\u2029]/u
const normalize = (s: string) => s.normalize('NFC').toLocaleLowerCase('tr-TR').replace(/\s+/gu, ' ').trim()

export function comparisonRows(groups: PageGroup[]) {
  const rows = new Map<string, { label: string; columns: Map<string, string>[] }>()
  groups.forEach(({ pins }, i) => {
    for (const pin of pins) {
      // Only lines the user wrote count. Neither quotes nor page metadata are criteria.
      for (const line of pin.text.split(lines)) {
        const split = line.indexOf(':')
        if (split < 1 || split > 64) continue
        const label = line.slice(0, split).trim().replace(/\s+/gu, ' ')
        const value = line.slice(split + 1).trim()
        if (!/^[\p{L}][\p{L}\p{M}\p{N} /()+%._-]{0,47}$/u.test(label) || !value || value.startsWith('//'))
          continue
        const key = normalize(label).replaceAll('ı', 'i')
        if (/^(?:https?|ftp|mailto|tel|data|javascript|file)$/u.test(key)) continue
        if (!rows.has(key)) rows.set(key, { label, columns: groups.map(() => new Map()) })
        const column = rows.get(key)!.columns[i]
        const comparable = normalize(value)
        if (!column.has(comparable)) column.set(comparable, value)
      }
    }
  })
  return [...rows.values()].map(({ label, columns }) => ({
    label,
    values: columns.map((column) => [...column.values()]),
    different: columns.some(
      (column) => column.size !== columns[0].size || [...column.keys()].some((key) => !columns[0].has(key)),
    ),
  }))
}

// All structure is ours. Imported titles, quotes, tags and user-authored body
// lines stay plain text, including links, image syntax and HTML.
function literal(value: string): string {
  return value
    .replace(/[\p{Cc}\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu, ' ')
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/([\\\u0060*_[\]~|#])/gu, '\\$1')
    .replace(/\]\(/gu, ']\\(')
    .replace(/^([=+-])/u, '\\$1')
    .replace(/^(\d{1,9})([.)])(?=\s|$)/u, '$1\\$2')
    .replace(/\b(https?|ftp|mailto|javascript|data):/giu, '$1&#58;')
    .replace(/\bwww\./giu, 'www&#46;')
    .replace(/@/g, '&#64;')
}

function noteBody(text: string): string {
  const rows = text.split(lines)
  const checklist = new Map(tasks(rows.join('\n')).map((task) => [task.line, task]))
  const output: string[] = []
  let inTasks = false
  rows.forEach((raw, index) => {
    const task = checklist.get(index)
    if (output.length && Boolean(task) !== inTasks && output.at(-1) && raw.trim()) output.push('')
    inTasks = Boolean(task)
    output.push(task ? (task.done ? '- [x] ' : '- [ ] ') + literal(task.label) : literal(raw))
  })
  return output
    .map((line, i) => (line && output[i + 1] && !line.startsWith('- [') ? line + '  ' : line))
    .join('\n')
    .trim()
}

function sourceLink(page: Page): string {
  const safe = identify(page.url)
  if (!safe || safe.key !== page.key) return ''
  // A bracketed link destination plus quoting of delimiters prevents specially
  // crafted paths from closing the URL or changing the surrounding Markdown.
  const href = safe.url
    .replace(/[()<>[\]\\\u0060"']/gu, (ch) => '%' + ch.charCodeAt(0).toString(16).toUpperCase())
    .replace(/&/g, '&amp;')
  return '[' + literal(safe.host) + '](<' + href + '>)'
}

export function markdown(pins: Pin[]): string {
  const parts = ['# PagePins']
  for (const { page, pins: notes } of groupByPage(pins)) {
    parts.push('## ' + literal(page.title), sourceLink(page))
    notes.forEach((pin, i) => {
      const quote = pin.anchor.kind === 'text' ? pin.anchor.quote : ''
      const kind = quote ? (pin.card ? 'Notlu vurgu' : 'Vurgu') : 'Not'
      parts.push('### ' + kind + ' ' + (i + 1) + ' · ' + colors[pin.color])
      if (quote)
        parts.push(
          quote
            .split(lines)
            .map((line) => '> ' + literal(line))
            .join('\n'),
        )
      if (pin.text.trim()) parts.push(noteBody(pin.text))
      if (pin.tags.length) parts.push('**Etiketler** · ' + pin.tags.map(literal).join(' · '))
    })
  }
  return parts.filter(Boolean).join('\n\n') + '\n'
}

export function downloadMarkdown(pins: Pin[]): void {
  if (!pins.length) return
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([markdown(pins)], { type: 'text/markdown;charset=utf-8' }))
  link.download = 'PagePins-' + new Date().toISOString().slice(0, 10) + '.md'
  try {
    link.click()
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  }
}
