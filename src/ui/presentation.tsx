import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { MonitorOff, Play } from 'lucide-react'
import { api } from '../api'
import { Brand, Loading, errorMessage } from './common'
import './presentation.ui.css'

export function PresentationButton({ label = false }: { label?: boolean }) {
  const [error, setError] = useState('')
  return (
    <>
      <button
        type="button"
        aria-label="Sunum modu"
        title="Sunum modu · Tüm sekmelerde PagePins’i gizle"
        className={(label ? 'btn' : 'icon') + ' presentation'}
        onClick={() => {
          setError('')
          api.presentation(true).catch((err) => setError(errorMessage(err)))
        }}
      >
        <MonitorOff />
        {label && 'Sunum modu'}
      </button>
      {error && (
        <div className="toast error" role="alert">
          {error}
        </div>
      )}
    </>
  )
}

function Shield({ popup }: { popup: boolean }) {
  const [error, setError] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = modal.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  const contents = (
    <div className="masked-content">
      <Brand />
      <div className="masked-icon">
        <MonitorOff aria-hidden="true" />
      </div>
      <h2 id="masked-title">Sunum modu açık</h2>
      <p>
        Notlarınız ve vurgularınız tüm sekmelerde gizli. Tarayıcıyı yeniden başlattığınızda bu mod kapanır.
      </p>
      <button
        className="btn primary"
        onClick={() => api.presentation(false).catch((err) => setError(errorMessage(err)))}
      >
        <Play />
        Sunum modunu kapat
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
  return popup ? (
    contents
  ) : (
    <dialog
      ref={modal}
      className="presentation-shield"
      aria-labelledby="masked-title"
      onCancel={(e) => e.preventDefault()}
    >
      {contents}
    </dialog>
  )
}

// Never paint a title, quote or card until the trusted session flag is known.
// Keep dashboard state (including unsaved editor contents) mounted behind the mask.
export function PresentationGuard({ children, popup = false }: { children: ReactNode; popup?: boolean }) {
  const [masked, setMasked] = useState<boolean>()
  useEffect(() => {
    let current = true
    const change = (values: Record<string, chrome.storage.StorageChange>) => {
      if (values.presentation) {
        current = false
        setMasked(values.presentation.newValue === true)
      }
    }
    chrome.storage.session.onChanged.addListener(change)
    chrome.storage.session
      .get('presentation')
      .then((result) => {
        if (current) setMasked(result.presentation === true)
      })
      .catch(() => {
        if (current) setMasked(true)
      })
    return () => {
      current = false
      chrome.storage.session.onChanged.removeListener(change)
    }
  }, [])
  if (masked === undefined) return <Loading />
  return (
    <>
      {(!popup || !masked) && children}
      {masked && <Shield popup={popup} />}
    </>
  )
}
