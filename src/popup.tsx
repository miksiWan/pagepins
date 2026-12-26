import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Highlighter,
  Layers,
  Plus,
  ShieldCheck,
  StickyNote,
  Unplug,
  Zap,
} from 'lucide-react'
import { api } from './api'
import type { TabInfo } from './model'
import { Brand, Loading, describe, errorMessage, getQuote, paperStyle } from './ui/common'
import { PresentationButton, PresentationGuard } from './ui/presentation'
import './ui/base.ui.css'
import './ui/popup.ui.css'

interface ToggleProps {
  label: string
  value: boolean
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}

function Toggle({ label, value, disabled, onClick, children }: ToggleProps) {
  return (
    <button role="switch" aria-checked={value} className="setting" onClick={onClick} disabled={disabled}>
      {children}
      {label}
      <span className="track" />
    </button>
  )
}

function Popup() {
  const [tab, setTab] = useState<TabInfo>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    async function start() {
      const [active] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (active?.id === undefined) throw new Error('Etkin sekme bulunamadı.')
      setTab(await api.tab(active.id))
    }
    start().catch((err) => setError(errorMessage(err)))
  }, [])

  async function run(action: () => Promise<void>, close = true) {
    setError('')
    setBusy(true)
    try {
      await action()
      if (close) window.close()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function toggleAuto() {
    if (!tab?.origin || !tab.page) return
    if (!tab.auto && !(await chrome.permissions.request({ origins: [tab.origin] }))) {
      throw new Error('İzin verilmedi. Bu sekmede geçici kullanım devam ediyor.')
    }
    await api.auto(tab.tabId, !tab.auto, tab.page.key)
    setTab({ ...tab, auto: !tab.auto })
  }

  return (
    <>
      <header>
        <Brand />
        <span className="private" title="Notlarınız yalnızca bu cihazda saklanır.">
          <ShieldCheck />
          Bu cihazda
        </span>
      </header>
      <main>
        {!tab && !error && <Loading />}
        {tab &&
          (!tab.page || !tab.origin ? (
            <div className="unavailable">
              <Unplug />
              <h1>Bu sayfa desteklenmiyor</h1>
              <p>{tab.reason || 'Bir web sayfası açıp yeniden deneyin.'}</p>
            </div>
          ) : (
            <>
              <section className="summary">
                <div>
                  <h1 className="ellipsis" title={tab.page.host}>
                    {tab.page.host}
                  </h1>
                  <p className="ellipsis" title={tab.page.title}>
                    {tab.page.title || 'Başlıksız sayfa'}
                  </p>
                </div>
                <span className="count" title="Bu sayfadaki not ve vurgular">
                  {tab.pins.length} kayıt
                </span>
              </section>
              <section className="actions">
                <button
                  className="btn primary"
                  disabled={busy}
                  onClick={() => run(() => api.mode(tab.tabId, 'place', tab.page!.key))}
                >
                  <Plus />
                  Not bırak
                </button>
                <button
                  className="btn bordered"
                  disabled={busy}
                  onClick={() => run(() => api.mode(tab.tabId, 'highlight', tab.page!.key))}
                >
                  <Highlighter />
                  Vurgula
                </button>
              </section>
              <section className="settings">
                <Toggle
                  label="Bu sayfada göster"
                  value={!tab.hidden}
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await api.hide(tab.tabId, !tab.hidden, tab.page!.key)
                      setTab({ ...tab, hidden: !tab.hidden })
                    }, false)
                  }
                >
                  {tab.hidden ? <EyeOff /> : <Eye />}
                </Toggle>
                <Toggle
                  label="Bu sitede otomatik göster"
                  value={tab.auto}
                  disabled={busy}
                  onClick={() => run(toggleAuto, false)}
                >
                  <Zap />
                </Toggle>
                <p>
                  {tab.auto
                    ? 'Notlarınız bu siteyi her açtığınızda yüklenir.'
                    : 'Geçici erişim açık. Tekrar geldiğinizde notları görmek için PagePins’i açın veya siteye izin verin.'}
                </p>
              </section>
              {tab.pins.length > 0 && (
                <section className="index" aria-label="Bu sayfadaki kayıtlar">
                  {tab.pins.map((pin) => (
                    <button
                      key={pin.id}
                      title={describe(pin)}
                      style={paperStyle(pin)}
                      disabled={busy}
                      onClick={() => run(() => api.jump(tab.tabId, pin.id, false, tab.page!.key))}
                    >
                      <span className="tile">{pin.card ? <StickyNote /> : <Highlighter />}</span>
                      <span className="ellipsis">{pin.text.trim() || getQuote(pin) || 'Boş not'}</span>
                      <ArrowUpRight />
                    </button>
                  ))}
                </section>
              )}
            </>
          ))}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </main>
      <footer>
        <PresentationButton label />
        <button className="btn" disabled={busy} onClick={() => run(() => chrome.runtime.openOptionsPage())}>
          <Layers />
          Tüm notlarım
          <ArrowRight />
        </button>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <PresentationGuard popup>
    <Popup />
  </PresentationGuard>,
)
