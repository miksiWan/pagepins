import { type ReactNode, useId, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Copy,
  Ellipsis,
  Highlighter,
  MapPin,
  Pencil,
  RotateCcw,
  Square,
  SquareCheck,
  Star,
  StickyNote,
  Trash2,
} from 'lucide-react'
import type { Pin } from '../model'
import { tasks } from '../tasks'
import { describe, getQuote, kind, paperStyle } from './common'

const shortDate = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium' })
const fullDate = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeStyle: 'short' })

export type CardAction = 'favorite' | 'edit' | 'copy' | 'rebind' | 'trash' | 'restore' | 'purge' | 'open'
interface Props {
  pin: Pin
  act: (pin: Pin, action: CardAction) => void
  tag: (value: string) => void
  selected?: boolean
  pick: (id: string) => void
  check: (pin: Pin, line: number) => Promise<void>
}

function NoteBody({ text, toggle }: { text: string; toggle?: (line: number) => Promise<void> }) {
  const list = useMemo(() => tasks(text), [text])
  const [pending, setPending] = useState<{ line: number; text: string }>()
  if (!list.length) return <p dir="auto">{text.trim()}</p>

  // Keep plain paragraphs in place and reference original line numbers when
  // checking an item. Never serialize the rendered checklist back into a note.
  const lines = text.split(/\r?\n/)
  const body: ReactNode[] = []
  let next = 0
  function plain(end: number) {
    if (end > next)
      body.push(
        <span key={'text-' + next} className="task-plain" dir="auto">
          {lines.slice(next, end).join('\n')}
        </span>,
      )
  }
  for (const item of list) {
    plain(item.line)
    const checked = pending?.line === item.line && pending.text === text ? !item.done : item.done
    const label = <span dir="auto">{item.label}</span>
    body.push(
      toggle ? (
        <label key={item.line} className="task-row" data-done={checked}>
          <input
            type="checkbox"
            checked={checked}
            aria-disabled={!!pending}
            onChange={async () => {
              if (pending) return
              setPending({ line: item.line, text })
              try {
                await toggle(item.line)
              } finally {
                setPending(undefined)
              }
            }}
          />
          {label}
        </label>
      ) : (
        <span key={item.line} className="task-row" data-done={item.done}>
          {item.done ? <SquareCheck /> : <Square />}
          {label}
        </span>
      ),
    )
    next = item.line + 1
  }
  plain(lines.length)
  return (
    <div className="task-lines" aria-busy={!!pending}>
      {body}
    </div>
  )
}

export function Card({ pin, act, tag, selected, pick, check }: Props) {
  const selecting = selected !== undefined
  const quote = getQuote(pin)
  const text = pin.text.trim()
  const favorite = pin.favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'
  const menu = useId()
  const source = useId()
  const picker = useRef<HTMLInputElement>(null)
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
      data-selected={selected}
      style={paperStyle(pin)}
      aria-label={describe(pin)}
      onPointerDown={(e) => {
        pointer.current = { x: e.clientX, y: e.clientY }
      }}
      onClick={(e) => {
        if (pin.deletedAt || (e.target as Element).closest('button, [popover], label, input')) return
        // A text drag can also dispatch click. Preserve the selection for copy.
        const start = pointer.current
        if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 4) return
        if (selecting) pick(pin.id)
        else act(pin, 'open')
      }}
    >
      <div className="origin">
        <span className="pick">
          {selecting ? (
            <input
              ref={picker}
              type="checkbox"
              aria-label="Kaydı seç"
              aria-describedby={source}
              checked={selected}
              onChange={() => pick(pin.id)}
            />
          ) : (
            <>
              <span aria-hidden="true" className="monogram">
                {host[0].toLocaleUpperCase('tr-TR')}
              </span>
              {!pin.deletedAt && (
                <button
                  aria-label="Seçime ekle"
                  title="Seçime ekle"
                  aria-describedby={source}
                  onClick={(e) => {
                    pick(pin.id)
                    if (e.detail === 0) requestAnimationFrame(() => picker.current?.focus())
                  }}
                >
                  <Square />
                </button>
              )}
            </>
          )}
        </span>
        <div id={source}>
          <b className="ellipsis" title={pin.page.host} dir="ltr">
            {host}
          </b>
          <span className="ellipsis" title={pin.page.title} dir="auto">
            {pin.page.title}
          </span>
        </div>
      </div>
      <div className="tools">
        {selecting ? (
          pin.favorite && <Star fill="currentColor" />
        ) : pin.deletedAt ? (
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
        {text && (
          <NoteBody
            text={pin.text}
            toggle={pin.deletedAt || selecting ? undefined : (line) => check(pin, line)}
          />
        )}
        {!text && !quote && <p className="blank">Boş not</p>}
        {pin.tags.length > 0 && (
          <div className="tags">
            {pin.tags.slice(0, 2).map((t) =>
              selecting ? (
                <span key={t} title={t} className="tag-pill ellipsis">
                  #{t}
                </span>
              ) : (
                <button key={t} title={t} className="ellipsis" onClick={() => tag(t)}>
                  #{t}
                </button>
              ),
            )}
            {pin.tags.length > 2 && <span title={pin.tags.slice(2).join(', ')}>+{pin.tags.length - 2}</span>}
          </div>
        )}
      </div>
      <footer>
        <div className="date" title={kind(pin) + ' · ' + fullDate.format(date)}>
          {quote ? <Highlighter aria-label={kind(pin)} /> : <StickyNote aria-label="Not" />}
          <time dateTime={new Date(date).toISOString()}>{shortDate.format(date)}</time>
        </div>
        {selecting ? (
          <span className="select-state">{selected ? 'Seçildi' : ''}</span>
        ) : pin.deletedAt ? (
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
