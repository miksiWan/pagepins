// The source of truth is ordinary note text. Never renumber mixed-in prose or
// normalize line endings when changing one task in a pasted Markdown snippet.
export interface Task {
  line: number
  label: string
  done: boolean
}

const marker = /^([ \t]*-[ \t]+\[)([ xX])\](?:[ \t]|(?=\r?$))/
export const taskPrefix = '- [ ] '

export function tasks(text: string): Task[] {
  const result: Task[] = []
  text.split('\n').forEach((row, line) => {
    const match = marker.exec(row)
    if (!match) return
    const label = row.slice(match[0].length).trim()
    if (label) result.push({ line, label, done: match[2] !== ' ' })
  })
  return result
}

export function toggleTask(text: string, line: number): string {
  if (!Number.isSafeInteger(line) || line < 0) return text
  const rows = text.split('\n')
  if (line >= rows.length) return text
  const row = rows[line]
  const match = marker.exec(row)
  if (!match || !row.slice(match[0].length).trim()) return text
  const i = match[1].length
  rows[line] = row.slice(0, i) + (match[2] === ' ' ? 'x' : ' ') + row.slice(i + 1)
  return rows.join('\n')
}

export function toggleChecklist(text: string): string {
  const rows = text.split('\n')
  if (rows.some((row) => marker.test(row))) {
    return rows.map((row) => row.replace(marker, (prefix) => prefix.slice(0, prefix.indexOf('-')))).join('\n')
  }
  if (!text.trim()) return taskPrefix + text
  return rows.map((row) => (row.trim() ? taskPrefix + row : row)).join('\n')
}

export function taskStart(row: string): string | undefined {
  return marker.exec(row)?.[0]
}

// Both editors insert a fresh unchecked item after Enter. Press Enter on an
// empty item to end the list. Multiline replacements use native editing.
export function taskContinuation(value: string, selectionStart: number, selectionEnd: number) {
  const start = selectionStart ? value.lastIndexOf('\n', selectionStart - 1) + 1 : 0
  const next = value.indexOf('\n', selectionStart)
  const end = next === -1 ? value.length : next
  const row = value.slice(start, end)
  const prefix = taskStart(row)
  if (!prefix || selectionStart < start + prefix.length || selectionEnd > end) return
  if (!row.slice(prefix.length).trim()) return { start, end, insert: '' }
  const insert = '\n' + prefix.slice(0, prefix.indexOf('-')) + taskPrefix
  return { start: selectionStart, end: selectionEnd, insert }
}
