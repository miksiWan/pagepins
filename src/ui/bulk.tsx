import { useEffect, useRef, useState } from 'react'
import { Columns2, FileDown, Tag, X } from 'lucide-react'
import { api } from '../api'
import type { Pin } from '../model'
import { Dialog } from './dialogs'
import { errorMessage } from './common'

interface BarProps {
  pins: Pin[]
  outside: number
  clear: () => void
  cancel: () => void
  compare: () => void
  markdown: () => void
  tag: () => void
}

export function SelectionBar({ pins, outside, clear, cancel, compare, markdown, tag }: BarProps) {
  const pages = new Set(pins.map((pin) => pin.page.key)).size
  const canCompare = pages >= 2 && pages <= 4
  const hint =
    pins.length > 20_000
      ? 'Tek seferde en fazla 20.000 kayda etiket eklenebilir.'
      : !canCompare
        ? 'Karşılaştırmak için 2–4 farklı sayfa seçin.'
        : pages < pins.length
          ? 'Aynı sayfanın kayıtları bir arada gösterilir.'
          : ''

  return (
    <section className="selection-bar" aria-label="Seçilen kayıtlar">
      <div className="selection-inner">
        <div className="selection-summary" aria-live="polite" aria-atomic="true">
          <strong>{pins.length ? pins.length + ' kayıt · ' + pages + ' sayfa' : 'Kayıtları seçin'}</strong>
          {outside > 0 && <span> {outside} kayıt filtre dışında</span>}
          {hint && <p>{hint}</p>}
        </div>
        <div className="selection-reset">
          <button onClick={clear} disabled={!pins.length}>
            Temizle
          </button>
          <button className="icon" onClick={cancel} aria-label="Seçimi bitir" title="Seçimi bitir (Esc)">
            <X />
          </button>
        </div>
        <div className="selection-actions">
          <button className="btn" disabled={!pins.length || pins.length > 20_000} onClick={tag}>
            <Tag />
            Etiket ekle
          </button>
          <button
            className="btn"
            disabled={!pins.length}
            title="Seçilen kayıtları Markdown olarak indir"
            onClick={markdown}
          >
            <FileDown />
            Markdown
          </button>
          <button
            className="btn primary"
            disabled={!canCompare}
            title="2–4 farklı sayfayı karşılaştır"
            onClick={compare}
          >
            <Columns2 />
            Karşılaştır
          </button>
        </div>
      </div>
    </section>
  )
}

interface TagProps {
  pins: Pin[]
  close: () => void
  done: (message: string) => void
}

export function BulkTag({ pins, close, done }: TagProps) {
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const name = value.trim()
  const invalid = name.length > 40 || /[,\r\n]/.test(name)
  const existing = name ? pins.filter((pin) => pin.tags.includes(name)).length : 0
  useEffect(() => {
    input.current?.focus()
  }, [])

  async function save() {
    if (busy || !name || invalid) return
    setBusy(true)
    try {
      const added = await api.tag(pins, name)
      done(added ? added + ' kayda etiket eklendi.' : 'Etiket tüm kayıtlarda zaten var.')
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Dialog title="Etiket ekle" close={close} busy={busy} className="editor bulk-tag">
      <p>Seçtiğiniz {pins.length} kayda ortak bir etiket ekleyin. Mevcut etiketler korunur.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <label>
          Etiket adı
          <input
            type="text"
            value={value}
            ref={input}
            onChange={(e) => {
              setValue(e.target.value)
              setError('')
            }}
            aria-describedby="bulk-tag-tip"
            aria-invalid={invalid}
            placeholder="Örn. İstanbul"
            disabled={busy}
          />
        </label>
        <p className={invalid ? 'error' : 'hint'} id="bulk-tag-tip" aria-live="polite">
          {invalid
            ? 'Virgül kullanmadan en fazla 40 karakterlik tek etiket girin.'
            : existing
              ? existing + ' kayıtta bu etiket zaten var.'
              : 'Her kayda en fazla 12 etiket eklenebilir.'}
        </p>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <footer>
          <button type="button" className="btn" onClick={close} disabled={busy}>
            İptal
          </button>
          <button
            type="submit"
            className="btn primary"
            disabled={busy || invalid || !name || existing === pins.length}
          >
            {busy ? 'Ekleniyor…' : 'Ekle'}
          </button>
        </footer>
      </form>
    </Dialog>
  )
}
