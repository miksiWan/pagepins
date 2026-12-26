import { identify } from './identity'
import { isAnchor } from './anchor/schema'
import { colors, MAX_TEXT, type Pin, type Fields } from './model'

export const MAX_BYTES = 32 * 1024 * 1024
const MAX_RECORDS = 20_000
export const editable = [
  'anchor',
  'text',
  'card',
  'color',
  'dx',
  'dy',
  'width',
  'height',
  'minimized',
  'favorite',
  'tags',
  'deletedAt',
] as const satisfies readonly (keyof Fields)[]
const allFields = new Set<string>([...editable, 'id', 'page', 'createdAt', 'updatedAt', 'revision'])
const time = (n: number) => Number.isSafeInteger(n) && n > 0 && n < 1e14
const size = (n: number) => Number.isFinite(n) && n >= 96 && n <= 1400
const offset = (n: number) => Number.isFinite(n) && Math.abs(n) <= 1e6
const validId = (s: string) =>
  typeof s === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(s)
export function validPin(value: unknown): value is Pin {
  if (!value || typeof value !== 'object') return false
  const p = value as Pin
  if (
    !validId(p.id) ||
    Object.keys(p).some((k) => !allFields.has(k)) ||
    typeof p.page?.url !== 'string' ||
    typeof p.page.title !== 'string' ||
    Object.keys(p.page).length !== 4
  )
    return false
  const page = identify(p.page.url, p.page.title)
  return (
    !!page &&
    page.key === p.page.key &&
    page.url === p.page.url &&
    page.host === p.page.host &&
    page.title === p.page.title &&
    time(p.createdAt) &&
    time(p.updatedAt) &&
    (p.deletedAt === null || time(p.deletedAt)) &&
    Number.isSafeInteger(p.revision) &&
    p.revision >= 1 &&
    p.revision < 1e12 &&
    typeof p.text === 'string' &&
    p.text.length <= MAX_TEXT &&
    typeof p.color === 'string' &&
    Object.hasOwn(colors, p.color) &&
    typeof p.card === 'boolean' &&
    typeof p.minimized === 'boolean' &&
    typeof p.favorite === 'boolean' &&
    offset(p.dx) &&
    offset(p.dy) &&
    size(p.width) &&
    size(p.height) &&
    Array.isArray(p.tags) &&
    p.tags.length <= 12 &&
    new Set(p.tags).size === p.tags.length &&
    p.tags.every(
      (tag) => typeof tag === 'string' && tag.trim() === tag && tag.length > 0 && tag.length <= 40,
    ) &&
    isAnchor(p.anchor) &&
    (p.card || p.anchor.kind === 'text')
  )
}

export function validateBatch(value: unknown): asserts value is Pin[] {
  if (!Array.isArray(value) || value.length > MAX_RECORDS)
    throw new Error('Tek dosyada en fazla 20.000 kayıt olabilir.')
  const invalid = value.findIndex((p) => !validPin(p))
  if (invalid >= 0)
    throw new Error(invalid + 1 + '. kayıt geçersiz veya adresi güvenli değil. Hiçbir değişiklik yapılmadı.')
}

export function parseBackup(text: string): Pin[] {
  if (new TextEncoder().encode(text).byteLength > MAX_BYTES) throw new Error('Dosya 32 MB sınırını aşıyor.')
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Dosya okunamadı. Geçerli bir JSON yedeği seçin.')
  }
  if (data?.app !== 'PagePins' || data.version !== 1)
    throw new Error('Bu dosya desteklenen bir PagePins yedeği değil.')
  validateBatch(data.pins)
  const records = new Map<string, Pin>()
  for (const pin of data.pins) {
    const old = records.get(pin.id)
    if (old && JSON.stringify(pin) !== JSON.stringify(old))
      throw new Error('Dosyada aynı kimliğe sahip farklı kayıtlar var.')
    records.set(pin.id, pin)
  }
  return [...records.values()]
}

export function makeBackup(pins: Pin[]): string {
  validateBatch(pins)
  const text = JSON.stringify({ app: 'PagePins', version: 1, exportedAt: new Date().toISOString(), pins })
  if (new TextEncoder().encode(text).byteLength > MAX_BYTES) throw new Error('Yedek 32 MB sınırını aşıyor.')
  return text
}

// Count UTF-8 bytes without serializing an unbounded archive into a single string.
// Each part is a complete, independently recoverable JSON backup.
export function splitBackup(pins: Pin[]): Pin[][] {
  const parts: Pin[][] = []
  const encoder = new TextEncoder()
  let part: Pin[] = []
  let bytes = 0
  for (const pin of pins) {
    const length = encoder.encode(JSON.stringify(pin)).length + 1
    if (part.length >= MAX_RECORDS || bytes + length > MAX_BYTES - 256) {
      parts.push(part)
      part = []
      bytes = 0
    }
    part.push(pin)
    bytes += length
  }
  if (part.length || !parts.length) parts.push(part)
  return parts
}
