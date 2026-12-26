// Imported by the service worker as well as the content script. Keep this module DOM-free.
export const MAX_QUOTE = 12_000
export const CONTEXT = 64
export const PATH_DEPTH = 16
export const MAX_DOCUMENT_OFFSET = 100_000_000

export const keys = [
  'data-message-id',
  'data-turn-id',
  'data-comment-id',
  'data-post-id',
  'data-item-id',
  'data-listing-id',
  'data-id',
  'id',
  'data-testid',
  'data-test-id',
  'data-qa',
  'data-test',
  'itemprop',
] as const
export type Marker = { key: (typeof keys)[number]; value: string }
export interface Target {
  scope: Marker | null
  attr: Marker | null
  tag: string
  classes: string[]
  // Child indices by tag, measured from the scope. An empty path indicates the scope itself.
  path: { tag: string; index: number }[]
}

export interface TextAnchor {
  kind: 'text'
  quote: string
  prefix: string
  suffix: string
  start: number
  end: number
  unique: boolean
  target: Target
}
export interface PointAnchor {
  kind: 'point'
  x: number // Element fractions, independent of current layout.
  y: number
  target: Target
  fingerprint: string
}
export type Anchor = TextAnchor | PointAnchor | { kind: 'free'; x: number; y: number }

function fields(value: unknown, names: string): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
  const expected = names.split(' ')
  return Object.keys(value).length === expected.length && expected.every((key) => Object.hasOwn(value, key))
}

function integer(number: unknown, max: number): number is number {
  return typeof number === 'number' && Number.isSafeInteger(number) && number >= 0 && number <= max
}

function unit(number: unknown): number is number {
  return typeof number === 'number' && number >= 0 && number <= 1
}

// Only persist tokens, never arbitrary selectors, attributes containing URLs or inline scripts.
export function token(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 128 && /^[\p{L}\p{N}_.:-]+$/u.test(value)
}
export function tag(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z][a-z\d-]{0,62}$/.test(value)
}

function marker(value: unknown): boolean {
  return (
    value === null ||
    (fields(value, 'key value') && keys.some((key) => key === value.key) && token(value.value))
  )
}

function target(value: unknown): boolean {
  return (
    fields(value, 'scope attr tag classes path') &&
    tag(value.tag) &&
    marker(value.scope) &&
    marker(value.attr) &&
    Array.isArray(value.classes) &&
    value.classes.length <= 4 &&
    value.classes.every(token) &&
    Array.isArray(value.path) &&
    value.path.length <= PATH_DEPTH &&
    value.path.every((step) => fields(step, 'tag index') && tag(step.tag) && integer(step.index, 1_000_000))
  )
}

export function isAnchor(value: unknown): value is Anchor {
  switch ((value as { kind?: unknown } | null)?.kind) {
    case 'free':
      return (
        fields(value, 'kind x y') &&
        typeof value.x === 'number' &&
        typeof value.y === 'number' &&
        Math.abs(value.x) <= MAX_DOCUMENT_OFFSET &&
        Math.abs(value.y) <= MAX_DOCUMENT_OFFSET
      )
    case 'point':
      return (
        fields(value, 'kind x y target fingerprint') &&
        unit(value.x) &&
        unit(value.y) &&
        target(value.target) &&
        typeof value.fingerprint === 'string' &&
        /^(?:[0-9a-f]{8})?$/.test(value.fingerprint)
      )
    case 'text':
      return (
        fields(value, 'kind quote prefix suffix start end unique target') &&
        target(value.target) &&
        typeof value.unique === 'boolean' &&
        typeof value.quote === 'string' &&
        value.quote.length > 0 &&
        value.quote.length <= MAX_QUOTE &&
        value.quote.trim() === value.quote &&
        typeof value.prefix === 'string' &&
        value.prefix.length <= CONTEXT &&
        typeof value.suffix === 'string' &&
        value.suffix.length <= CONTEXT &&
        integer(value.start, MAX_DOCUMENT_OFFSET) &&
        integer(value.end, MAX_DOCUMENT_OFFSET) &&
        value.end - value.start === value.quote.length
      )
    default:
      return false
  }
}
