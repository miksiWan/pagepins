import { useId, useRef } from 'react'
import {
  ArrowUpRight,
  Copy,
  Ellipsis,
  Highlighter,
  MapPin,
  Pencil,
  RotateCcw,
  Star,
  StickyNote,
  Trash2,
} from 'lucide-react'
import type { Pin } from '../model'
import { describe, getQuote, kind, paperStyle } from './common'

const shortDate = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium' })
const fullDate = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeStyle: 'short' })

export type CardAction = 'favorite' | 'edit' | 'copy' | 'rebind' | 'trash' | 'restore' | 'purge' | 'open'
interface Props {
  pin: Pin
  act: (pin: Pin, action: CardAction) => void
  tag: (value: string) => void
}

export function Card({ pin, act, tag }: Props) {
  const quote = getQuote(pin)
  const text = pin.text.trim()
  const favorite = pin.favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'
  const menu = useId()
  const popup = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const date = pin.deletedAt ?? pin.updatedAt
  const host = pin.page.host.replace(/^www\./, '')
  const run = (action: CardAction) => () => {
    popup.current?.hidePopover()
    act(pin, action)
  }

  function placeMenu(trigger: HTMLButtonElement) {
    const box = trigger.getBoundingClientRect()
    const style = popup.current!.style
    style.top = (box.bottom + 155 > window.innerHeight ? Math.max(6, box.top - 145) : box.bottom + 5) + 'px'
    style.left = Math.max(6, box.right - 183) + 'px'
  }

  return (
    <article
      className="paper"
      data-id={pin.id}
      style={paperStyle(pin)}
      aria-label={describe(pin)}
      onPointerDown={(e) => {
        pointer.current = { x: e.clientX, y: e.clientY }
      }}
      onClick={(e) => {
        if (pin.deletedAt || (e.target as Element).closest('button, [popover]')) return
        // A text drag can also dispatch click. Preserve the selection for copy.
        const start = pointer.current
        if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 4) return
        act(pin, 'open')
      }}
    >
      <div className="origin">
        <span aria-hidden="true" className="monogram">
          {host[0].toLocaleUpperCase('tr-TR')}
        </span>
        <div>
          <b className="ellipsis" title={pin.page.host} dir="ltr">
            {host}
          </b>
          <span className="ellipsis" title={pin.page.title} dir="auto">
            {pin.page.title}
          </span>
        </div>
      </div>
      <div className="tools">
        {pin.deletedAt ? (
          <button
            className="icon"
            title="Kalıcı olarak sil"
            aria-label="Kalıcı olarak sil"
            onClick={run('purge')}
          >
            <Trash2 />
          </button>
        ) : (
          <>
            <button
              className="icon"
              title={favorite}
              aria-label={favorite}
              aria-pressed={pin.favorite}
              onClick={run('favorite')}
            >
              <Star fill={pin.favorite ? 'currentColor' : 'none'} />
            </button>
            <button className="icon" title="Düzenle" aria-label="Düzenle" onClick={run('edit')}>
              <Pencil />
            </button>
            <button
              className="icon"
              title="Diğer işlemler"
              aria-label="Diğer işlemler"
              popoverTarget={menu}
              onClick={(e) => placeMenu(e.currentTarget)}
            >
              <Ellipsis />
            </button>
            <div id={menu} ref={popup} popover="auto" className="card-menu">
              <button onClick={run('copy')} disabled={!text && !quote}>
                <Copy />
                Kopyala
              </button>
              <button onClick={run('rebind')}>
                <MapPin />
                Yeniden bağla
              </button>
              <button onClick={run('trash')}>
                <Trash2 />
                Çöpe taşı
              </button>
            </div>
          </>
        )}
      </div>
      <div className="details">
        {quote && (
          <blockquote className={text ? 'short' : ''} dir="auto">
            {quote}
          </blockquote>
        )}
        {text && <p dir="auto">{text}</p>}
        {!text && !quote && <p className="blank">Boş not</p>}
        {pin.tags.length > 0 && (
          <div className="tags">
            {pin.tags.slice(0, 2).map((t) => (
              <button key={t} title={t} className="ellipsis" onClick={() => tag(t)}>
                #{t}
              </button>
            ))}
            {pin.tags.length > 2 && <span title={pin.tags.slice(2).join(', ')}>+{pin.tags.length - 2}</span>}
          </div>
        )}
      </div>
      <footer>
        <div className="date" title={kind(pin) + ' · ' + fullDate.format(date)}>
          {quote ? <Highlighter aria-label={kind(pin)} /> : <StickyNote aria-label="Not" />}
          <time dateTime={new Date(date).toISOString()}>{shortDate.format(date)}</time>
        </div>
        {pin.deletedAt ? (
          <button className="jump" onClick={run('restore')}>
            <RotateCcw />
            Geri yükle
          </button>
        ) : (
          <button className="jump" onClick={run('open')} title={[pin.page.title, pin.page.url].join('\n')}>
            Yerine git
            <ArrowUpRight />
          </button>
        )}
      </footer>
    </article>
  )
}
