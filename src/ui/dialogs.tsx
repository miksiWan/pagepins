import { library } from '../library'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  ListChecks,
  Columns2,
  MonitorOff,
  Download,
  Highlighter,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  StickyNote,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { toggleChecklist, tasks, taskStart, taskContinuation } from '../tasks'
import './editor.ui.css'
import { api } from '../api'
import { MAX_BYTES, makeBackup, parseBackup, splitBackup } from '../backup'
import { originFor } from '../identity'
import { type Color, type Fields, MAX_TEXT, type Pin, colors, papers } from '../model'
import { errorMessage, getQuote } from './common'

interface DialogProps {
  title: string
  children: React.ReactNode
  close: () => void
  className?: string
  busy?: boolean
}

export function Dialog({ title, children, close, className = '', busy = false }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      className={className}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
    >
      <header>
        <h2 id="dialog-title">{title}</h2>
        <button className="icon" aria-label="Kapat" disabled={busy} onClick={close}>
          <X />
        </button>
      </header>
      {children}
    </dialog>
  )
}

interface PickerProps {
  value?: Color
  choose: (value: Color) => void
}

export function Palette({ value, choose }: PickerProps) {
  return (
    <div className="palette" role="group" aria-label="Renk">
      {(Object.keys(colors) as Color[]).map((c) => (
        <button
          key={c}
          aria-label={colors[c]}
          title={colors[c]}
          aria-pressed={value === c}
          type="button"
          onClick={() => choose(c)}
          style={{ backgroundColor: papers[c] }}
        >
          {value === c && <Check />}
        </button>
      ))}
    </div>
  )
}

interface ModalProps {
  close: () => void
  done: (message: string) => void
}

export function Editor({ pin, close, done }: ModalProps & { pin: Pin }) {
  const [text, setText] = useState(pin.text)
  const [color, setColor] = useState(pin.color)
  const [undoList, setUndoList] = useState<string>()
  const asList = text.split('\n').some((row) => taskStart(row) !== undefined)
  const items = tasks(text)
  const [rawTags, setRawTags] = useState(pin.tags.join(', '))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const quote = getQuote(pin)
  const textarea = useRef<HTMLTextAreaElement>(null)
  const caret = useRef<number | undefined>(undefined)
  useLayoutEffect(() => {
    const el = textarea.current
    if (!el || caret.current === undefined) return
    el.focus({ preventScroll: true })
    el.setSelectionRange(caret.current, caret.current)
    if (caret.current === el.value.length) el.scrollTop = el.scrollHeight
    caret.current = undefined
  }, [text])
  useEffect(() => {
    textarea.current?.focus({ preventScroll: true })
  }, [])

  async function save() {
    if (busy) return
    const tags = [
      ...new Set(
        rawTags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
      ),
    ]
    if (tags.length > 12 || tags.some((tag) => tag.length > 40)) {
      setError('En fazla 12 etiket ekleyin. Her etiket en çok 40 karakter olabilir.')
      return
    }
    const fields: Partial<Fields> = {}
    if (color !== pin.color) fields.color = color
    if (rawTags !== pin.tags.join(', ')) fields.tags = tags
    if (text !== pin.text) {
      fields.text = text
      if (quote && Boolean(text.trim()) !== pin.card) {
        fields.card = !pin.card
        fields.minimized = false
      }
    }
    if (!Object.keys(fields).length) return close()
    setBusy(true)
    try {
      await api.patch(pin, fields)
      done('Değişiklikler kaydedildi.')
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Dialog
      title={pin.card ? 'Notu düzenle' : 'Vurguyu düzenle'}
      className="editor"
      close={close}
      busy={busy}
    >
      <p className="source ellipsis" title={pin.page.title}>
        {pin.page.host} · {pin.page.title}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <fieldset disabled={busy}>
          {quote && (
            <blockquote style={{ borderColor: papers[color] }} tabIndex={0} dir="auto">
              {quote}
            </blockquote>
          )}
          <label>
            Not metni
            <textarea
              ref={textarea}
              dir="auto"
              value={text}
              maxLength={MAX_TEXT}
              placeholder={quote ? 'Bu vurguya bir not ekleyin…' : 'Notunuzu yazın…'}
              onChange={(e) => {
                setUndoList(undefined)
                setText(e.target.value)
                setCopied(false)
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
                if (e.ctrlKey || e.metaKey) {
                  e.preventDefault()
                  return void save()
                }
                if (e.shiftKey || e.altKey) return
                const el = e.currentTarget
                const edit = taskContinuation(el.value, el.selectionStart, el.selectionEnd)
                if (!edit) return
                e.preventDefault()
                if (el.value.length + edit.insert.length - (edit.end - edit.start) > MAX_TEXT)
                  return setError('Notta yeni madde için yeterli yer yok.')
                // Let React commit the value so backspacing over a new item
                // cannot leave the editor's model one keystroke behind.
                caret.current = edit.start + edit.insert.length
                setUndoList(undefined)
                setCopied(false)
                setText(el.value.slice(0, edit.start) + edit.insert + el.value.slice(edit.end))
              }}
            />
          </label>
          <div className="note-format">
            <button
              type="button"
              onClick={() => {
                const next = undoList ?? toggleChecklist(text)
                if (next.length > MAX_TEXT) return setError('Liste için yeterli alan yok. Notu kısaltın.')
                setUndoList(undoList === undefined ? text : undefined)
                setError('')
                setText(next)
                setCopied(false)
                caret.current = next.length
              }}
            >
              <ListChecks />
              {undoList !== undefined ? 'Geri al' : asList ? 'Düz metne çevir' : 'Listeye çevir'}
            </button>
            {asList && (
              <p className="hint">
                {items.length
                  ? items.filter((t) => t.done).length + ' / ' + items.length + ' tamamlandı'
                  : 'İlk maddeyi yazın.'}
              </p>
            )}
          </div>
          {quote && !text.trim() && <p className="hint">Not metni boşsa sayfada yalnızca vurgu görünür.</p>}
          <label>
            Etiketler
            <input
              type="text"
              value={rawTags}
              placeholder="Örn. araştırma, ev"
              aria-describedby="tag-hint"
              onChange={(e) => setRawTags(e.target.value)}
            />
          </label>
          <p className="hint" id="tag-hint">
            Etiketleri virgülle ayırın.
          </p>
          <Palette value={color} choose={setColor} />
        </fieldset>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <footer>
          {error && text && (
            <button
              type="button"
              className="btn copy-draft"
              onClick={() =>
                navigator.clipboard.writeText(text).then(
                  () => setCopied(true),
                  () => textarea.current?.select(),
                )
              }
            >
              {copied ? 'Kopyalandı' : 'Metni kopyala'}
            </button>
          )}
          <button type="button" className="btn" disabled={busy} onClick={close}>
            İptal
          </button>
          <button type="submit" className="btn primary" disabled={busy}>
            {busy ? 'Kaydediliyor…' : 'Kaydet'}
          </button>
        </footer>
      </form>
    </Dialog>
  )
}

export function Backup({ pins, close, done }: ModalProps & { pins: Pin[] }) {
  const [preview, setPreview] = useState<{ name: string; pins: Pin[] }>()
  const [bundle, setBundle] = useState<{ name: string; parts: Pin[][] }>()
  const [sent, setSent] = useState<number[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const additions = useMemo(() => {
    const ids = new Set(pins.map((pin) => pin.id))
    return preview?.pins.filter((pin) => !ids.has(pin.id)) ?? []
  }, [preview, pins])

  async function read(f: File) {
    setPreview(undefined)
    setError('')
    setBusy(true)
    try {
      if (f.size > MAX_BYTES) throw new Error('Dosya 32 MB sınırını aşıyor.')
      setPreview({ name: f.name, pins: parseBackup(await f.text()) })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function restore() {
    setBusy(true)
    try {
      const n = await api.restore(additions)
      done(n + ' kayıt içe aktarıldı.')
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  function saveFile(part: Pin[], name: string, index?: number) {
    setError('')
    try {
      const text = makeBackup(part)
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
      link.download = name + '.json'
      link.click()
      if (index !== undefined) setSent((previous) => [...previous, index])
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function download() {
    setBusy(true)
    setError('')
    try {
      // Fetch a fresh snapshot, including edits made while this dialog was open.
      const parts = splitBackup(await library.all())
      const name = 'pagepins-' + new Date().toISOString().slice(0, 10)
      if (parts.length > 1) {
        setBundle({ name, parts })
        setSent([])
      } else saveFile(parts[0] ?? [], name)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog title="Yedekleme" close={close} busy={busy}>
      <p>PagePins kaldırıldığında bu cihazdaki kayıtlar silinebilir. Düzenli olarak yedek alın.</p>
      <div className="backup-box">
        <h3>Dışa aktar</h3>
        <p>
          Çöp kutusu dâhil tüm kayıtlarınız ({pins.length}) JSON biçiminde kaydedilir. Yedeğiniz şifresizdir.
          Güvenli bir yerde saklayın.
        </p>
        {bundle ? (
          <div className="preview">
            <b>Yedeğiniz {bundle.parts.length} bölüme ayrıldı.</b>
            <p>Her bölümü ayrı indirin. Geri yüklerken tüm dosyaları tek tek içe aktarın.</p>
            {bundle.parts.map((part, i) => (
              <button
                className="btn bordered part"
                key={i}
                onClick={() => saveFile(part, bundle.name + '-' + (i + 1) + '-' + bundle.parts.length, i)}
              >
                {sent.includes(i) ? <Check /> : <Download />}
                {i + 1}. bölümü indir ({part.length} kayıt)
              </button>
            ))}
          </div>
        ) : (
          <button className="btn primary" disabled={busy} onClick={download}>
            <Download />
            Yedeği indir
          </button>
        )}
      </div>
      <div className="backup-box">
        <h3>İçe aktar</h3>
        <p>
          En fazla 32 MB boyutunda bir PagePins yedeği seçin. Aynı kimlikteki kayıtlar korunur ve üzerine
          yazılmaz.
        </p>
        <input
          ref={file}
          type="file"
          hidden
          accept=".json,application/json"
          aria-label="Yedek dosyası"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) read(f)
          }}
        />
        <button className="btn bordered" disabled={busy} onClick={() => file.current?.click()}>
          <Upload />
          {preview ? 'Başka dosya seç' : 'Dosya seç'}
        </button>
        {preview && (
          <div className="preview" role="status">
            <b className="ellipsis" title={preview.name}>
              {preview.name}
            </b>
            <p>
              {additions.length} yeni kayıt · {preview.pins.length - additions.length} mevcut kayıt
            </p>
            {additions.length ? (
              <button className="btn primary" disabled={busy} onClick={restore}>
                İçe aktar
              </button>
            ) : (
              <p>Eklenecek yeni kayıt bulunamadı.</p>
            )}
          </div>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </Dialog>
  )
}

export function Access({ pin, rebind, close }: { pin: Pin; rebind: boolean; close: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function open(auto: boolean) {
    setBusy(true)
    try {
      if (auto && !(await chrome.permissions.request({ origins: [originFor(pin.page.url)] }))) {
        throw new Error('İzin verilmedi. Sayfayı bir kez açabilir veya tekrar deneyebilirsiniz.')
      }
      await api.open(pin.id, rebind)
      close()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Dialog title={rebind ? 'Yeniden bağla' : 'Yerine git'} className="access" busy={busy} close={close}>
      <p>
        <strong>{pin.page.host}</strong> için kalıcı site izni yok.
      </p>
      <p>Otomatik gösterimi açarsanız PagePins bu sitedeki kayıtlarınızı her ziyarette yükler.</p>
      <p>
        Bir kez açmayı seçerseniz sayfa açılınca iki dakika içinde araç çubuğundaki PagePins simgesine
        tıklayın.
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <footer>
        <button className="btn bordered" disabled={busy} onClick={() => open(false)}>
          Bir kez aç
        </button>
        <button className="btn primary" disabled={busy} onClick={() => open(true)}>
          Otomatik göster ve git
          <ArrowUpRight />
        </button>
      </footer>
    </Dialog>
  )
}

export function Purge({ pin, close, done }: ModalProps & { pin: Pin }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <Dialog title="Kalıcı olarak silinsin mi?" close={close} busy={busy}>
      <p>
        <strong>{pin.page.host}</strong> üzerindeki bu kayıt silinecek. Bu işlemi geri alamazsınız.
      </p>
      <blockquote dir="auto">{pin.text || getQuote(pin) || 'Boş not'}</blockquote>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <footer>
        <button className="btn" disabled={busy} onClick={close}>
          İptal
        </button>
        <button
          className="btn danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try {
              await api.purge(pin.id, pin.revision)
              done('Kayıt silindi.')
            } catch (err) {
              setBusy(false)
              setError(errorMessage(err))
            }
          }}
        >
          <Trash2 />
          Kalıcı olarak sil
        </button>
      </footer>
    </Dialog>
  )
}

export function Guide({ close }: { close: () => void }) {
  const [commands, setCommands] = useState<chrome.commands.Command[]>([])
  useEffect(() => {
    chrome.commands.getAll().then(setCommands)
  }, [])
  return (
    <Dialog title="Kullanım rehberi" close={close}>
      <ol className="guide">
        <li>
          <StickyNote />
          <div>
            <h3>Not bırakın</h3>
            Bir web sayfasında araç çubuğundan PagePins’i açın. <b>Not bırak</b> düğmesine, ardından sayfadaki
            bir noktaya tıklayın. Notu üst kenarından taşıyabilirsiniz.
          </div>
        </li>
        <li>
          <Highlighter />
          <div>
            <h3>Metni vurgulayın</h3>
            PagePins açıkken bir metin seçip renklerden birine tıklayın. <b>Not ekle</b> ile vurgunun yanına
            not bırakabilirsiniz.
          </div>
        </li>
        <li>
          <ShieldCheck />
          <div>
            <h3>Otomatik gösterimi açın</h3>
            PagePins menüsünde <b>Bu sitede otomatik göster</b> seçeneğini açarak o sitedeki notları her
            ziyaretinizde görebilirsiniz.
          </div>
        </li>
        <li>
          <MapPin />
          <div>
            <h3>Kaynağa dönün</h3>
            Kayıt kartında <b>Yerine git</b> ile sayfaya dönün. İçerik taşınmışsa kartın üç noktalı menüsünden{' '}
            <b>Yeniden bağla</b> seçeneğini kullanın.
          </div>
        </li>
        <li>
          <ListChecks />
          <div>
            <h3>Yapılacakları takip edin</h3>
            Her işi ayrı bir satıra yazın. Karttaki liste simgesiyle veya düzenleyicide <b>
              Listeye çevir
            </b>{' '}
            ile görev oluşturun. Açık işler <b>Yapılacaklar</b> bölümünde toplanır.
          </div>
        </li>
        <li>
          <Columns2 />
          <div>
            <h3>Seçin ve karşılaştırın</h3>
            <b>Seç</b> ile iki ila dört farklı sayfadan kayıt işaretleyin. Notlarda ayrı satırlara yazdığınız
            “Fiyat: 3.950.000 TL” gibi bilgiler yan yana gelir. Seçime ortak etiket ekleyebilir veya kayıtları
            Markdown dosyası olarak indirebilirsiniz.
          </div>
        </li>
        <li>
          <MonitorOff />
          <div>
            <h3>Sunum modunu açın</h3>
            Ekran paylaşmadan önce PagePins menüsünden <b>Sunum modu</b>nu açın. Pano ve tüm sayfalardaki
            notlar bu oturum için gizlenir. Paylaşmaya başlamadan önce ekranı kontrol edin.
          </div>
        </li>
        <li>
          <LockKeyhole />
          <div>
            <h3>Gizliliğinizi koruyun</h3>
            Notlar bu cihazda şifresiz saklanır. Uzantıyı kaldırmadan önce yedek alın.
          </div>
        </li>
      </ol>
      <div className="shortcuts">
        <p>
          Notlarda ara<kbd>/</kbd>
        </p>
        <p>
          Düzenlemeyi kaydet<kbd>Ctrl + Enter</kbd>
        </p>
        {commands
          .filter((c) => c.shortcut && c.description)
          .map((c) => (
            <p key={c.name}>
              {c.description}
              <kbd>{c.shortcut}</kbd>
            </p>
          ))}
      </div>
    </Dialog>
  )
}
