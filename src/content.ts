import { identify, originFor } from './identity'
import type { ContentMessage } from './model'
import { Session } from './content/session'

function start() {
  const world = globalThis as typeof globalThis & { pagePinsActive?: boolean }
  if (world.pagePinsActive || window.top !== window) return
  world.pagePinsActive = true

  const abort = new AbortController()
  const options = { signal: abort.signal }
  let current: Session | undefined
  let key: string | undefined
  let url = ''
  let fallback: number | undefined

  function suspend() {
    current?.dispose()
    current = key = undefined
    url = ''
  }

  function route() {
    if (url === location.href) return
    const next = identify(location.href)?.key
    url = location.href
    if (next === key) return
    current?.dispose()
    key = next
    current = next ? new Session(next) : undefined
    void current?.refresh()
  }

  function receive(msg: ContentMessage, sender: chrome.runtime.MessageSender) {
    if (sender.id !== chrome.runtime.id) return
    if (msg.type === 'stop') {
      if (msg.origins && !msg.origins.includes(originFor(location.href))) return
      chrome.runtime.onMessage.removeListener(receive)
      abort.abort()
      clearInterval(fallback)
      suspend()
      world.pagePinsActive = false
      return
    }
    route()
    if (msg.type === 'presentation') {
      if (msg.enabled) current?.conceal()
      else void current?.refresh()
    }
    if (msg.type === 'refresh') void current?.refresh()
    if (msg.type === 'mode' || msg.type === 'jump') void current?.refresh(msg)
  }

  chrome.runtime.onMessage.addListener(receive)
  window.addEventListener('pagehide', suspend, options)
  for (const event of ['pageshow', 'hashchange', 'popstate']) window.addEventListener(event, route, options)
  const navigation = (window as Window & { navigation?: EventTarget }).navigation
  if (navigation) navigation.addEventListener('currententrychange', route, options)
  else fallback = window.setInterval(route, 650)
  route()
}

start()
