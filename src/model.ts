import type { Anchor } from './anchor/schema'

export const colors = {
  lemon: 'Limon',
  peach: 'Şeftali',
  rose: 'Gül',
  mint: 'Nane',
  sky: 'Gökyüzü',
  lilac: 'Leylak',
} as const
export type Color = keyof typeof colors
export const papers: Record<Color, string> = {
  lemon: '#FFF1A6',
  peach: '#FFD6AD',
  rose: '#FFC9D9',
  mint: '#BDF1D5',
  sky: '#C6E6FF',
  lilac: '#E0D2FF',
}
export interface Page {
  key: string
  url: string
  title: string
  host: string
}
export interface Fields {
  anchor: Anchor
  color: Color
  text: string
  card: boolean
  dx: number
  dy: number
  width: number
  height: number
  minimized: boolean
  favorite: boolean
  tags: string[]
  deletedAt: number | null
}
export interface Pin extends Fields {
  id: string
  page: Page
  createdAt: number
  updatedAt: number
  revision: number
}
export type Draft = Pick<Fields, 'anchor' | 'color' | 'text' | 'card'> & Partial<Fields>
export type Mode = 'place' | 'highlight'
export interface PageState {
  page: Page
  pins: Pin[]
  hidden: boolean
  target?: { id: string; rebind: boolean }
}
export interface TabInfo {
  tabId: number
  page: Page | null
  origin: string | null
  reason?: string
  auto: boolean
  hidden: boolean
  pins: Pin[]
}
export type ContentMessage =
  | { type: 'refresh' }
  | { type: 'presentation'; enabled: boolean }
  | { type: 'stop'; origins?: string[] }
  | { type: 'mode'; mode: Mode }
  | { type: 'jump'; id: string; rebind: boolean }
export const MAX_TEXT = 20000
