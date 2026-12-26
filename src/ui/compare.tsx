import { Fragment, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  Columns3,
  Download,
  Highlighter,
  Lightbulb,
  MoveHorizontal,
  StickyNote,
} from 'lucide-react'
import { comparisonRows, downloadMarkdown, groupByPage } from '../export'
import type { Pin } from '../model'
import { tasks } from '../tasks'
import { getQuote, kind, paperStyle } from './common'
import { Dialog } from './dialogs'
import './compare.ui.css'

interface CompareProps {
  pins: Pin[]
  close: () => void
  open: (pin: Pin) => void
}

function excerpt(text: string) {
  const short = text.slice(0, 270).split('\n').slice(0, 7).join('\n')
  return short.length === text.length ? text : short.trimEnd().replace(/[\uD800-\uDBFF]$/u, '') + '…'
}

function NoteText({ text }: { text: string }) {
  const list = new Map(tasks(text).map((task) => [task.line, task]))
  if (!list.size) return <p dir="auto">{text}</p>
  return (
    <p dir="auto">
      {text.split('\n').map((line, i) => {
        const task = list.get(i)
        const Icon = task?.done ? CircleCheck : CircleDashed
        return (
          <Fragment key={i}>
            {i > 0 && '\n'}
            {task ? (
              <span className="ppc-task" data-done={task.done}>
                <Icon role="img" aria-label={task.done ? 'Tamamlandı' : 'Yapılacak'} />
                {task.label}
              </span>
            ) : (
              line
            )}
          </Fragment>
        )
      })}
    </p>
  )
}

function Paper({ pin, open }: Pick<CompareProps, 'open'> & { pin: Pin }) {
  const [expanded, setExpanded] = useState(false)
  const quote = getQuote(pin)
  const shortQuote = excerpt(quote)
  const shortText = excerpt(pin.text)
  const Icon = quote ? Highlighter : StickyNote
  return (
    <article className="ppc-paper" style={paperStyle(pin)}>
      <div className="ppc-kind">
        <Icon aria-hidden="true" />
        {kind(pin)}
      </div>
      {quote && <blockquote dir="auto">{expanded ? quote : shortQuote}</blockquote>}
      {pin.text.trim() && <NoteText text={expanded ? pin.text : shortText} />}
      {!quote && !pin.text.trim() && <p>Boş not</p>}
      {(quote !== shortQuote || pin.text !== shortText) && (
        <button className="ppc-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Kısalt' : 'Devamını göster'}
        </button>
      )}
      {!!pin.tags.length && (
        <div className="ppc-tags">
          {pin.tags.map((tag) => (
            <bdi key={tag}>#{tag}</bdi>
          ))}
        </div>
      )}
      <button className="ppc-jump" onClick={() => open(pin)}>
        Yerine git <ArrowUpRight aria-hidden="true" />
      </button>
    </article>
  )
}

export function Compare({ pins, close, open }: CompareProps) {
  const [differences, setDifferences] = useState(false)
  const [order, setOrder] = useState<string[]>([])
  const [announcement, setAnnouncement] = useState('')
  const [failed, setFailed] = useState(false)
  const sources = useRef(new Map<string, HTMLButtonElement>())
  const groups = useMemo(() => {
    const pages = groupByPage(pins)
    const rank = (key: string) => (order.includes(key) ? order.indexOf(key) : order.length)
    return pages.sort((a, b) => rank(a.page.key) - rank(b.page.key))
  }, [pins, order])
  const rows = useMemo(() => comparisonRows(groups), [groups])
  const visible = differences ? rows.filter((row) => row.different) : rows

  function download() {
    try {
      downloadMarkdown(groups.flatMap((group) => group.pins))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }

  function swap(i: number, j: number) {
    const keys = groups.map((group) => group.page.key)
    const moved = groups[i].page
    keys[i] = keys[j]
    keys[j] = moved.key
    setOrder(keys)
    setAnnouncement(moved.title + ' şimdi ' + (j + 1) + '. sütunda.')
    requestAnimationFrame(() => sources.current.get(moved.key)?.focus())
  }

  if (groups.length < 2 || groups.length > 4) {
    return (
      <Dialog title="Karşılaştırma" close={close}>
        <p>Karşılaştırmak için iki ile dört farklı sayfadan kayıt seçin.</p>
      </Dialog>
    )
  }

  return (
    <Dialog title="Karşılaştırma" close={close} className="pp-compare">
      <div className="ppc-actions">
        <span className="ppc-count">
          <Columns3 aria-hidden="true" />
          {groups.length} sayfa · {pins.length} kayıt
          <span className="ppc-scroll-tip">
            <MoveHorizontal aria-hidden="true" /> Yana kaydırın
          </span>
        </span>
        {!!rows.length && (
          <label>
            <input
              type="checkbox"
              checked={differences}
              onChange={(event) => setDifferences(event.target.checked)}
            />
            Yalnızca farklar
          </label>
        )}
        <button className="btn primary" onClick={download}>
          <Download aria-hidden="true" /> Markdown indir
        </button>
      </div>
      {failed && (
        <div role="alert" className="error">
          Dosya oluşturulamadı. Daha az kayıt seçerek yeniden deneyin.
        </div>
      )}
      <div className="ppc-sr" role="status">
        {announcement}
      </div>
      <div className="ppc-scroll" tabIndex={0} role="region" aria-label="Seçilen sayfalar">
        <table
          aria-label="Notlar ve karşılaştırma ölçütleri"
          style={{ '--ppc-count': groups.length } as CSSProperties}
        >
          <colgroup>
            <col className="ppc-label" />
            <col span={groups.length} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Kaynaklar</th>
              {groups.map(({ page, pins }, i) => (
                <th scope="col" className="ppc-source" key={page.key}>
                  <div className="ppc-domain">
                    <span className="ellipsis" title={page.host}>
                      {page.host}
                    </span>
                    {[-1, 1].map((delta) => {
                      const Icon = delta < 0 ? ChevronLeft : ChevronRight
                      const action = delta < 0 ? 'Sola taşı' : 'Sağa taşı'
                      return (
                        <button
                          className="icon"
                          key={delta}
                          aria-label={action + ' · ' + page.title}
                          title={action}
                          disabled={!groups[i + delta]}
                          onClick={() => swap(i, i + delta)}
                        >
                          <Icon aria-hidden="true" />
                        </button>
                      )
                    })}
                  </div>
                  <button
                    className="ppc-title"
                    title={page.title}
                    ref={(node) => {
                      if (node) sources.current.set(page.key, node)
                      else sources.current.delete(page.key)
                    }}
                    onClick={() => open(pins[pins.length - 1])}
                  >
                    <bdi>{page.title}</bdi> <ArrowUpRight aria-hidden="true" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="ppc-criteria">
            {visible.map((row) => (
              <tr key={row.label} data-different={row.different}>
                <th scope="row">
                  <bdi>{row.label}</bdi>
                </th>
                {row.values.map((values, i) => (
                  <td key={groups[i].page.key}>
                    {values.length ? (
                      values.map((value) => (
                        <div key={value} dir="auto">
                          {value}
                        </div>
                      ))
                    ) : (
                      <span className="muted" aria-label="Belirtilmemiş">
                        —
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {!!rows.length && !visible.length && (
              <tr>
                <th scope="row">Ölçütler</th>
                <td colSpan={groups.length}>Tüm ölçütler aynı.</td>
              </tr>
            )}
          </tbody>
          <tbody className="ppc-notes">
            <tr>
              <th scope="row">Notlar ve vurgular</th>
              {groups.map(({ page, pins }) => (
                <td key={page.key}>
                  {pins.map((pin) => (
                    <Paper key={pin.id} pin={pin} open={open} />
                  ))}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="ppc-hint">
        <Lightbulb aria-hidden="true" />
        <span>
          Ölçüt eklemek için notlarınıza <strong>Fiyat: 3,9 milyon TL</strong> veya{' '}
          <strong>Aidat: 850 TL</strong> gibi satırlar yazın.
        </span>
      </p>
    </Dialog>
  )
}
