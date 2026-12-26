import type { Pin, Fields, Draft, PageState, TabInfo, Mode } from './model'

async function send<T>(op: string, data?: object): Promise<T> {
  const reply = await chrome.runtime.sendMessage({ op, ...data })
  if (!reply?.ok) throw new Error(reply?.error || 'PagePins bağlantısı kesildi. Sayfayı yenileyin.')
  return reply.value
}
export const api = {
  presentation: (enabled: boolean) => send<void>('presentation', { enabled }),
  tag: (pins: Pin[], tag: string) =>
    send<number>('tag', { refs: pins.map(({ id, revision }) => ({ id, revision })), tag }),
  state: (key: string) => send<PageState>('state', { key }),
  add: (key: string, draft: Draft) => send<Pin>('add', { key, draft }),
  patch: (pin: Pin, change: Partial<Fields>) =>
    send<Pin>('patch', {
      id: pin.id,
      revision: pin.revision,
      key: pin.page.key,
      base: Object.fromEntries(Object.keys(change).map((k) => [k, pin[k as keyof Fields]])),
      change,
    }),
  ack: (key: string, id: string) => send<void>('ack', { key, id }),
  tab: (tabId: number) => send<TabInfo>('tab', { tabId }),
  auto: (tabId: number, enabled: boolean, key: string) => send<void>('auto', { tabId, enabled, key }),
  mode: (tabId: number, mode: Mode, key: string) => send<void>('mode', { tabId, mode, key }),
  hide: (tabId: number, hidden: boolean, key: string) => send<void>('hide', { tabId, hidden, key }),
  jump: (tabId: number, id: string, rebind: boolean, key: string) =>
    send<void>('jump', { tabId, id, rebind, key }),
  open: (id: string, rebind = false) => send<void>('open', { id, rebind }),
  purge: (id: string, revision: number) => send<void>('purge', { id, revision }),
  restore: (pins: Pin[]) => send<number>('restore', { pins }),
  subscribe: (listener: () => void) => {
    let pending: number | undefined
    const fn = (msg: { type?: string }) => {
      if (msg?.type === 'changed') {
        clearTimeout(pending)
        pending = window.setTimeout(listener, 175)
      }
    }
    chrome.runtime.onMessage.addListener(fn)
    return () => {
      clearTimeout(pending)
      chrome.runtime.onMessage.removeListener(fn)
    }
  },
}
