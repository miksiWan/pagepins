import { library } from './library'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDownWideNarrow,
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  DatabaseBackup,
  Globe2,
  Hash,
  Layers,
  LayoutGrid,
  List,
  ListChecks,
  Menu,
  Search,
  SearchX,
  ShieldCheck,
  SquareCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import { api } from './api'
import { downloadMarkdown } from './export'
import { originFor } from './identity'
import { colors, type Color, type Pin } from './model'
import { tasks, toggleTask } from './tasks'
import { BulkTag, SelectionBar } from './ui/bulk'
import { Brand, errorMessage, getQuote, Loading } from './ui/common'
import { Card, type CardAction } from './ui/card'
import { Compare } from './ui/compare'
import { Access, Backup, Dialog, Editor, Guide, Palette, Purge } from './ui/dialogs'
import { Illustration } from './ui/illustration'
import { PresentationButton, PresentationGuard } from './ui/presentation'
import './ui/base.ui.css'
import './ui/dashboard.ui.css'

const sections = {
  all: { name: 'Tüm notlarım', icon: Layers },
  favorite: { name: 'Favoriler', icon: Star },
  tasks: { name: 'Yapılacaklar', icon: ListChecks },
  trash: { name: 'Çöp kutusu', icon: Trash2 },
}
type Section = keyof typeof sections
type Panel =
  | { type: 'guide' | 'backup' | 'nav' }
  | { type: 'edit' | 'purge'; pin: Pin }
  | { type: 'compare' | 'bulkTag'; pins: Pin[] }
  | { type: 'access'; pin: Pin; rebind: boolean }
type Toast = { message: string; error?: boolean; undo?: Pin }
const displayBatch = 60
const alpha = new Intl.Collator('tr', { sensitivity: 'base', numeric: true })
const sortNames = {
  recent: 'Son düzenlenen',
  created: 'Yeni eklenen',
  oldest: 'İlk eklenen',
  site: 'Site adına göre',
}
type Sort = keyof typeof sortNames

// Match dotted/dotless I and common ASCII keyboard spellings without altering saved text.
function fold(value: string) {
  return value.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')
}

function Dashboard() {
  const [pins, setPins] = useState<Pin[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [section, setSection] = useState<Section>('all')
  const [site, setSite] = useState('')
  const [tag, setTag] = useState('')
  const [color, setColor] = useState<Color>()
  const [kind, setKind] = useState('Tümü')
  const [sort, setSort] = useState<Sort>('recent')
  const [list, setList] = useState(false)
  // null means that selection mode is off. The Set also preserves the user's
  // column order when filters and sorting change before a comparison.
  const [selection, setSelection] = useState<Set<string> | null>(null)
  const selecting = selection !== null
  const [panel, setPanel] = useState<Panel>()
  const [toast, setToast] = useState<Toast>()
  const [limit, setLimit] = useState(displayBatch)
  const search = useRef<HTMLInputElement>(null)
  const loadId = useRef(0)

  async function load() {
    const id = ++loadId.current
    try {
      const data = await library.all()
      if (id !== loadId.current) return
      setPins(data)
      setSelection((ids) => {
        if (!ids?.size) return ids
        const active = new Set(data.filter((pin) => !pin.deletedAt).map((pin) => pin.id))
        return new Set([...ids].filter((id) => active.has(id)))
      })
      setLoadError('')
    } catch (err) {
      if (id === loadId.current) setLoadError(errorMessage(err))
    } finally {
      if (id === loadId.current) setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const unsubscribe = api.subscribe(load)
    const shortcut = (event: KeyboardEvent) => {
      if (
        event.key !== '/' ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        document.querySelector('dialog[open], :popover-open, input:focus, select:focus, textarea:focus')
      )
        return
      event.preventDefault()
      search.current?.focus()
    }
    window.addEventListener('keydown', shortcut)
    return () => {
      unsubscribe()
      window.removeEventListener('keydown', shortcut)
    }
  }, [])

  useEffect(() => {
    if (!toast || toast.error) return
    const id = window.setTimeout(() => setToast(undefined), toast.undo ? 8000 : 3500)
    return () => window.clearTimeout(id)
  }, [toast])

  useEffect(() => {
    if (!selecting || panel) return
    function cancel(event: KeyboardEvent) {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        document.querySelector('dialog[open], :popover-open, input[type=search]:focus, select:focus')
      )
        return
      setSelection(null)
    }
    window.addEventListener('keydown', cancel)
    return () => window.removeEventListener('keydown', cancel)
  }, [selecting, panel])

  useEffect(() => {
    setLimit(displayBatch)
    window.scrollTo({ top: 0 })
  }, [query, section, site, tag, color, kind, sort])

  const unfinished = useMemo(
    () =>
      new Set(pins.filter((p) => !p.deletedAt && tasks(p.text).some((item) => !item.done)).map((p) => p.id)),
    [pins],
  )

  const counts = useMemo(
    () => ({
      all: pins.filter((p) => !p.deletedAt).length,
      favorite: pins.filter((p) => !p.deletedAt && p.favorite).length,
      tasks: unfinished.size,
      trash: pins.filter((p) => p.deletedAt).length,
    }),
    [pins, unfinished],
  )

  const scope = useMemo(() => {
    const records = pins.filter((p) => {
      if (section === 'trash') return p.deletedAt
      if (section === 'tasks') return unfinished.has(p.id)
      return !p.deletedAt && (section === 'all' || p.favorite)
    })
    const sites = [...new Set(records.map((p) => p.page.host))].sort(alpha.compare)
    const tags = new Map<string, number>()
    const searchIndex = new Map<string, string>()
    for (const p of records) {
      for (const t of p.tags) tags.set(t, (tags.get(t) ?? 0) + 1)
      searchIndex.set(p.id, fold([p.text, getQuote(p), p.page.title, p.page.host, ...p.tags].join(' ')))
    }
    return { records, sites, tags: [...tags.entries()].sort(([a], [b]) => alpha.compare(a, b)), searchIndex }
  }, [pins, section, unfinished])

  const results = useMemo(() => {
    const terms = fold(query.trim()).split(/\s+/).filter(Boolean)
    const items = scope.records.filter(
      (p) =>
        (!site || site === p.page.host) &&
        (!tag || p.tags.includes(tag)) &&
        (!color || color === p.color) &&
        (kind === 'Tümü' || (kind === 'Notlar' ? p.card : p.anchor.kind === 'text')) &&
        terms.every((term) => scope.searchIndex.get(p.id)!.includes(term)),
    )
    return items.sort((a, b) => {
      if (sort === 'site') return alpha.compare(a.page.host, b.page.host) || b.updatedAt - a.updatedAt
      if (sort === 'oldest') return a.createdAt - b.createdAt
      if (sort === 'created') return b.createdAt - a.createdAt
      return b.updatedAt - a.updatedAt
    })
  }, [scope, site, tag, color, kind, query, sort])

  const selected = useMemo(() => {
    if (!selection?.size) return []
    const byId = new Map(pins.map((pin) => [pin.id, pin]))
    return [...selection].map((id) => byId.get(id)).filter((pin): pin is Pin => !!pin && !pin.deletedAt)
  }, [pins, selection])

  const matched = selection ? results.filter((pin) => selection.has(pin.id)).length : 0
  function toggleResults() {
    const next = new Set(selection)
    const clear = matched === results.length
    for (const pin of results) {
      if (clear) next.delete(pin.id)
      else next.add(pin.id)
    }
    setSelection(next)
  }

  function pick(id: string) {
    setSelection((previous) => {
      const next = new Set(previous)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }

  function markdown() {
    try {
      downloadMarkdown(selected)
    } catch (err) {
      setToast({ message: errorMessage(err), error: true })
    }
  }

  async function check(pin: Pin, line: number) {
    try {
      await api.patch(pin, { text: toggleTask(pin.text, line) })
    } catch (err) {
      setToast({ message: errorMessage(err), error: true })
    }
    await load()
  }

  const close = () => setPanel(undefined)
  const done = (message: string) => {
    close()
    setToast({ message })
    load()
  }
  const filtered = Boolean(site || tag || color || kind !== 'Tümü' || query.trim())
  function reset() {
    setQuery('')
    setColor(undefined)
    setTag('')
    setSite('')
    setKind('Tümü')
  }

  async function act(pin: Pin, action: CardAction) {
    try {
      switch (action) {
        case 'edit': {
          // A page may have just finished saving while the board is still
          // coalescing updates. Start the editor with the last committed text.
          const latest = await library.get(pin.id)
          if (!latest || latest.deletedAt) throw new Error('Bu kayıt artık düzenlenemiyor.')
          setPanel({ type: action, pin: latest })
          return
        }
        case 'purge':
          setPanel({ type: action, pin })
          return
        case 'open':
        case 'rebind':
          if (await chrome.permissions.contains({ origins: [originFor(pin.page.url)] })) {
            await api.open(pin.id, action === 'rebind')
          } else setPanel({ type: 'access', pin, rebind: action === 'rebind' })
          return
        case 'copy':
          await navigator.clipboard.writeText([getQuote(pin), pin.text].filter(Boolean).join('\n\n'))
          setToast({ message: 'Panoya kopyalandı.' })
          return
        case 'favorite':
          await api.patch(pin, { favorite: !pin.favorite })
          break
        case 'trash': {
          const undo = await api.patch(pin, { deletedAt: Date.now() })
          setToast({ message: 'Çöp kutusuna taşındı.', undo })
          break
        }
        case 'restore':
          await api.patch(pin, { deletedAt: null })
          setToast({ message: 'Kayıt geri yüklendi.' })
          break
      }
      load()
    } catch (err) {
      setToast({ message: errorMessage(err), error: true })
    }
  }

  const nav = (
    <>
      <nav>
        {(Object.keys(sections) as Section[]).map((s) => {
          const { name, icon: Icon } = sections[s]
          return (
            <button
              key={s}
              aria-label={name}
              aria-current={section === s ? 'page' : undefined}
              onClick={() => {
                if (s === 'trash') setSelection(null)
                setSection(s)
                reset()
                close()
              }}
            >
              <Icon />
              {name}
              <span>{counts[s]}</span>
            </button>
          )
        })}
      </nav>
      <div className="sidebar-block">
        <h3>
          Renkler
          {color && (
            <button
              className="icon"
              aria-label="Tüm renkler"
              title="Tüm renkler"
              onClick={() => setColor(undefined)}
            >
              <X />
            </button>
          )}
        </h3>
        <Palette
          value={color}
          choose={(c) => {
            setColor(color === c ? undefined : c)
            close()
          }}
        />
      </div>
      <div className="sidebar-block tag-list">
        <h3>Etiketler</h3>
        {scope.tags.length === 0 && <p>Notu düzenlerken etiket ekleyebilirsiniz.</p>}
        {scope.tags.map(([t, count]) => (
          <button
            key={t}
            title={t}
            aria-pressed={tag === t}
            onClick={() => {
              setTag(t === tag ? '' : t)
              close()
            }}
          >
            <Hash />
            <span className="ellipsis">{t}</span>
            <span>{count}</span>
          </button>
        ))}
      </div>
      <div className="privacy">
        <ShieldCheck />
        <span>Yalnızca bu cihazda</span>
      </div>
    </>
  )

  const first = !pins.length && !filtered && section === 'all' && !loadError && !selecting
  const EmptyIcon = filtered ? SearchX : sections[section].icon
  const emptyTitle = filtered
    ? 'Eşleşen kayıt bulunamadı'
    : section === 'trash'
      ? 'Çöp kutusu boş'
      : section === 'favorite'
        ? 'Henüz favori yok'
        : section === 'tasks'
          ? 'Bekleyen işiniz yok'
          : 'Burada henüz bir kayıt yok'
  const emptyDetail = filtered
    ? 'Aramayı değiştirin veya filtreleri temizleyin.'
    : section === 'trash'
      ? 'Sildiğiniz kayıtlar burada tutulur.'
      : section === 'favorite'
        ? 'Bir karttaki yıldızı seçerek favorilerinize ekleyin.'
        : section === 'tasks'
          ? 'Notunuza “- [ ] Aidatı sor” gibi bir satır ekleyin. Tamamlanmamış işleriniz burada görünür.'
          : 'Bir web sayfasında PagePins ile not bırakabilirsiniz.'

  return (
    <>
      <aside>
        <Brand />
        {nav}
      </aside>
      <div className="workspace">
        <header className="toolbar">
          <button className="icon show-nav" aria-label="Menüyü aç" onClick={() => setPanel({ type: 'nav' })}>
            <Menu />
          </button>
          <div className="search">
            <Search />
            <input
              ref={search}
              type="search"
              value={query}
              placeholder="Not, vurgu, site veya etiket ara…"
              aria-label="Notlarda ara"
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setQuery('')
              }}
            />
            {query ? (
              <button
                className="icon"
                title="Aramayı temizle"
                aria-label="Aramayı temizle"
                onClick={() => {
                  setQuery('')
                  search.current?.focus()
                }}
              >
                <X />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <PresentationButton />
          <button
            className="btn backup"
            title="Yedekleme"
            aria-label="Yedekleme"
            onClick={() => setPanel({ type: 'backup' })}
          >
            <DatabaseBackup />
            <span>Yedekleme</span>
          </button>
          <button
            className="icon help"
            title="Kullanım rehberi"
            aria-label="Kullanım rehberi"
            onClick={() => setPanel({ type: 'guide' })}
          >
            <CircleHelp />
          </button>
        </header>
        <main>
          <div className="title-row">
            <h1>{sections[section].name}</h1>
            {!first && !loading && (
              <span className="total" aria-live="polite">
                {results.length}
              </span>
            )}
            {!first && !loading && section !== 'trash' && (counts.all > 0 || selecting) && (
              <button
                className="btn choose-mode"
                aria-pressed={selecting}
                onClick={() => setSelection(selecting ? null : new Set())}
              >
                {selecting ? (
                  <>
                    <X />
                    İptal
                  </>
                ) : (
                  <>
                    <SquareCheck />
                    Seç
                  </>
                )}
              </button>
            )}
            {!first && (
              <div className="view">
                <button
                  aria-label="Kart görünümü"
                  title="Kart görünümü"
                  aria-pressed={!list}
                  onClick={() => setList(false)}
                >
                  <LayoutGrid />
                </button>
                <button
                  aria-label="Liste görünümü"
                  title="Liste görünümü"
                  aria-pressed={list}
                  onClick={() => setList(true)}
                >
                  <List />
                </button>
              </div>
            )}
          </div>
          {selection && (
            <SelectionBar
              pins={selected}
              outside={selected.length - matched}
              clear={() => setSelection(new Set())}
              cancel={() => setSelection(null)}
              tag={() => setPanel({ type: 'bulkTag', pins: selected })}
              compare={() => setPanel({ type: 'compare', pins: selected })}
              markdown={markdown}
            />
          )}
          {!first && !loading && (
            <div className="filters">
              <div className="modes">
                {['Tümü', 'Notlar', 'Vurgular'].map((name) => (
                  <button key={name} aria-pressed={kind === name} onClick={() => setKind(name)}>
                    {name}
                  </button>
                ))}
              </div>
              <div className="selectors">
                <div className={'select' + (site ? ' selected' : '')}>
                  <Globe2 />
                  <span className="ellipsis">{site || 'Tüm siteler'}</span>
                  <ChevronDown />
                  <select aria-label="Tüm siteler" value={site} onChange={(e) => setSite(e.target.value)}>
                    <option value="">Tüm siteler</option>
                    {scope.sites.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="select">
                  <ArrowDownWideNarrow />
                  <span className="ellipsis">{sortNames[sort]}</span>
                  <ChevronDown />
                  <select aria-label="Sırala" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                    {(Object.keys(sortNames) as Sort[]).map((s) => (
                      <option value={s} key={s}>
                        {sortNames[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
          {(filtered || (selection && results.length > 0)) && (
            <div className="refine">
              {selection && results.length > 0 && (
                <label className="batch-results">
                  <input
                    type="checkbox"
                    ref={(el) => {
                      if (el) el.indeterminate = matched > 0 && matched < results.length
                    }}
                    checked={matched === results.length}
                    onChange={toggleResults}
                  />
                  Tüm sonuçları seç ({results.length})
                </label>
              )}
              {tag && (
                <button onClick={() => setTag('')}>
                  <span className="ellipsis">#{tag}</span>
                  <X />
                </button>
              )}
              {color && (
                <button onClick={() => setColor(undefined)}>
                  {colors[color]}
                  <X />
                </button>
              )}
              {filtered && (
                <button className="clear" onClick={reset}>
                  Filtreleri temizle
                </button>
              )}
            </div>
          )}
          {loadError && (
            <div role="alert" className="error">
              {loadError}
              <button className="btn" onClick={load}>
                Tekrar dene
              </button>
            </div>
          )}
          {loading ? (
            <Loading />
          ) : first ? (
            <div className="empty welcome">
              <Illustration />
              <h2>İlk notunuzu bırakın</h2>
              <p>
                Bir web sayfasında PagePins’i açıp <b>Not bırak</b> seçeneğine tıklayın veya bir metni
                vurgulayın. Tümü burada sizi bekler.
              </p>
              <button className="btn primary" onClick={() => setPanel({ type: 'guide' })}>
                Nasıl çalışır?
                <ArrowRight />
              </button>
            </div>
          ) : results.length ? (
            <>
              <div className={list ? 'cards list' : 'cards'}>
                {results.slice(0, limit).map((pin) => (
                  <Card
                    key={pin.id}
                    pin={pin}
                    act={act}
                    tag={setTag}
                    check={check}
                    selected={selection?.has(pin.id)}
                    pick={pick}
                  />
                ))}
              </div>
              {results.length > limit && (
                <button className="btn bordered more" onClick={() => setLimit((v) => v + displayBatch)}>
                  Daha fazla göster ({results.length - limit})
                </button>
              )}
            </>
          ) : (
            !loadError && (
              <div className="empty">
                <EmptyIcon />
                <h2>{emptyTitle}</h2>
                <p>{emptyDetail}</p>
              </div>
            )
          )}
        </main>
      </div>
      {panel?.type === 'nav' && (
        <Dialog close={close} title="PagePins" className="drawer">
          {nav}
        </Dialog>
      )}
      {panel?.type === 'edit' && <Editor pin={panel.pin} done={done} close={close} />}
      {panel?.type === 'bulkTag' && <BulkTag pins={panel.pins} done={done} close={close} />}
      {panel?.type === 'compare' && (
        <Compare
          pins={panel.pins}
          close={close}
          open={(pin) => {
            close()
            act(pin, 'open')
          }}
        />
      )}
      {panel?.type === 'purge' && <Purge pin={panel.pin} done={done} close={close} />}
      {panel?.type === 'guide' && <Guide close={close} />}
      {panel?.type === 'backup' && <Backup pins={pins} done={done} close={close} />}
      {panel?.type === 'access' && <Access pin={panel.pin} rebind={panel.rebind} close={close} />}
      {toast && (
        <div className="toast" role={toast.error ? 'alert' : 'status'}>
          {!toast.error && <Check />}
          {toast.message}
          {toast.undo && (
            <button className="undo" onClick={() => act(toast.undo!, 'restore')}>
              Geri al
            </button>
          )}
          <button className="icon" aria-label="Bildirimi kapat" onClick={() => setToast(undefined)}>
            <X />
          </button>
        </div>
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <PresentationGuard>
    <Dashboard />
  </PresentationGuard>,
)
