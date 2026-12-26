import { LoaderCircle } from 'lucide-react'
import type { CSSProperties } from 'react'
import { colors, papers, type Pin } from '../model'

export function Brand() {
  return (
    <div className="brand">
      <img src="icons/48.png" alt="" />
      PagePins
    </div>
  )
}

export function Loading() {
  return (
    <div className="loading" role="status" aria-label="Yükleniyor">
      <LoaderCircle />
    </div>
  )
}

export function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : 'İşlem tamamlanamadı. Tekrar deneyin.'
}

export function getQuote(pin: Pin) {
  return pin.anchor.kind === 'text' ? pin.anchor.quote : ''
}

export function kind(pin: Pin) {
  return pin.anchor.kind === 'text' ? (pin.card ? 'Notlu vurgu' : 'Vurgu') : 'Not'
}

export function paperStyle(pin: Pin) {
  return { '--paper': papers[pin.color] } as CSSProperties
}

export function describe(pin: Pin) {
  return [colors[pin.color], kind(pin), pin.page.host].join(' · ')
}
