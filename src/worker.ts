import { identify, isChat, originFor } from './identity'
import { Repository } from './repository'
import type { ContentMessage, Draft, Fields, Page, Pin, TabInfo } from './model'

const repo = new Repository()
const blocked =
  'Bu sekmede not bırakılamıyor. Bir web sayfası açın. Chrome sayfaları ve Web Mağazası desteklenmiyor.'
const changedPage = 'Sayfa değişti. PagePins’i yeniden açın.'
const denied = 'Sayfaya erişilemedi. Bu sekmede PagePins’i açarak erişim verin.'
const safeHosts = (origin: string) => /^https?:\/\/[^/*]+\/\*$/.test(origin)
const granted = (origin: string) => chrome.permissions.contains({ origins: [origin] })
const send = (tabId: number, message: ContentMessage) =>
  chrome.tabs.sendMessage(tabId, message, { frameId: 0 }).catch(() => {})
const targetKey = (id: number) => 'navigation:' + id
const clearBadge = (tabId: number) => chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {})
const presenting = async () => (await chrome.storage.session.get('presentation')).presentation === true
const paused = 'Sunum modu açık. Önce PagePins menüsünden sunum modunu kapatın.'

// Keep the session-wide mask separate from persistent per-page preferences.
// Temporary activeTab grants may hide tab.url, so send only a boolean to every tab.
async function presentation(enabled: boolean) {
  if (typeof enabled !== 'boolean') throw new Error(denied)
  await chrome.storage.session.set({ presentation: enabled })
  const tabs = await chrome.tabs.query({})
  await Promise.all(tabs.map((tab) => (tab.id ? send(tab.id, { type: 'presentation', enabled }) : undefined)))
  await chrome.action.setBadgeText({ text: enabled ? 'Ⅱ' : '' })
  await chrome.action.setTitle({ title: enabled ? 'PagePins · Sunum modu açık' : 'PagePins' })
}

async function registerSites() {
  const matches = (await chrome.permissions.getAll()).origins?.filter(safeHosts).sort() ?? []
  const [old] = await chrome.scripting.getRegisteredContentScripts({ ids: ['pagepins'] })
  if (!matches.length) {
    if (old) await chrome.scripting.unregisterContentScripts({ ids: ['pagepins'] })
    return
  }
  const script: chrome.scripting.RegisteredContentScript = {
    id: 'pagepins',
    js: ['content.js'],
    matches,
    runAt: 'document_idle',
    persistAcrossSessions: true,
    allFrames: false,
  }
  if (!old) await chrome.scripting.registerContentScripts([script])
  else if (old.matches?.sort().join() !== matches.join())
    await chrome.scripting.updateContentScripts([script])
}
let registration = Promise.resolve()
function reconcile() {
  registration = registration.catch(() => {}).then(registerSites)
  return registration
}
chrome.runtime.onInstalled.addListener(() => void reconcile())
chrome.runtime.onStartup.addListener(() => void reconcile())
chrome.permissions.onAdded.addListener(() => void reconcile())
chrome.permissions.onRemoved.addListener(async ({ origins }) => {
  void reconcile().catch(() => {})
  if (!origins?.length) return
  // Revoked host matches no longer expose tab.url. Ask each isolated script to
  // check the revoked pattern locally, without keeping a history of visited tabs.
  for (const tab of await chrome.tabs.query({})) {
    if (tab.id) void send(tab.id, { type: 'stop', origins })
  }
})
chrome.tabs.onRemoved.addListener((id) => void chrome.storage.session.remove(targetKey(id)))

async function inject(tabId: number) {
  try {
    await chrome.scripting.executeScript({ target: { tabId, frameIds: [0] }, files: ['content.js'] })
  } catch {
    throw new Error(denied)
  }
}

async function getTab(tabId: number) {
  if (!Number.isInteger(tabId) || tabId < 0) throw new Error(blocked)
  const tab = await chrome.tabs.get(tabId)
  const page = !tab.incognito && tab.url && identify(tab.url, tab.title)
  if (!page) throw new Error(chromeError(tab.url))
  return page
}
function chromeError(url?: string) {
  if (url && /^https?:/.test(url)) {
    const host = new URL(url).hostname
    if (isChat(host)) return 'Not bırakmak için önce kayıtlı bir sohbeti açın.'
    if (!/^chrome(webstore)?\.google\.com$/.test(host))
      return 'Bu bağlantı özel erişim bilgisi içerebilir. Güvenli, kalıcı bir adres açın.'
  }
  return blocked
}

async function tabInfo(tabId: number): Promise<TabInfo> {
  try {
    const page = await getTab(tabId)
    const origin = originFor(page.url)
    const [auto, pins, hidden] = await Promise.all([
      granted(origin),
      repo.forPage(page.key),
      repo.hidden(page.key),
    ])
    await inject(tabId)
    if ((await getTab(tabId)).key !== page.key) throw new Error(changedPage)
    return { tabId, page, origin, auto, pins, hidden }
  } catch (err) {
    return { tabId, page: null, origin: null, auto: false, hidden: false, pins: [], reason: message(err) }
  }
}

async function auto(tabId: number, enabled: boolean, key: string) {
  const page = await getTab(tabId)
  if (page.key !== key) throw new Error(changedPage)
  const origin = originFor(page.url)
  if (enabled && !(await granted(origin))) throw new Error(denied)
  if (!enabled) {
    await chrome.permissions.remove({ origins: [origin] })
    await send(tabId, { type: 'stop', origins: [origin] })
  }
  await reconcile()
  if (enabled) await inject(tabId)
}

interface Pending {
  key: string
  id: string
  rebind: boolean
  until: number
}
async function target(tabId: number, page: Page) {
  const k = targetKey(tabId)
  const pending = (await chrome.storage.session.get(k))[k] as Pending | undefined
  if (!pending) return
  if (pending.until < Date.now()) {
    await chrome.storage.session.remove(k)
    await clearBadge(tabId)
    return
  }
  if (pending.key === page.key) return { id: pending.id, rebind: pending.rebind }
}

async function openPin(id: string, rebind: boolean) {
  const pin = await repo.get(id)
  if (!pin || pin.deletedAt || identify(pin.page.url)?.key !== pin.page.key)
    throw new Error('Geçerli bir kaynak sayfa bulunamadı.')
  const auto = await granted(originFor(pin.page.url))
  if (auto) await reconcile()
  // Create a blank tab so the registration and intent predate even a cached navigation.
  const tab = await chrome.tabs.create({ url: 'about:blank' })
  if (!tab.id) throw new Error(blocked)
  const data: Pending = { key: pin.page.key, id, rebind, until: Date.now() + 120000 }
  await chrome.storage.session.set({ [targetKey(tab.id)]: data })
  await chrome.tabs.update(tab.id, { url: pin.page.url })
  if (!auto) await chrome.action.setBadgeText({ tabId: tab.id, text: '↗' })
}

// Send invalidations only to accessible tabs. Never broadcast private note data.
const dirty = new Set<string>()
let timer: ReturnType<typeof setTimeout> | undefined
function notify(key: string) {
  dirty.add(key)
  if (timer) return
  timer = setTimeout(async () => {
    timer = undefined
    const keys = new Set(dirty)
    dirty.clear()
    void chrome.runtime.sendMessage({ type: 'changed' }).catch(() => {})
    for (const tab of await chrome.tabs.query({})) {
      if (!tab.id || !tab.url || !/^https?:/.test(tab.url)) continue
      if (keys.has('*') || keys.has(identify(tab.url)?.key || '')) void send(tab.id, { type: 'refresh' })
    }
  }, 90)
}
async function tabAction(tabId: number, op: string, value: unknown, key: string, id?: string) {
  const page = await getTab(tabId)
  if (page.key !== key) throw new Error(changedPage)
  await inject(tabId)
  let action: ContentMessage
  if (op === 'hide') {
    await repo.hide(page.key, value === true)
    action = { type: 'refresh' }
  } else {
    if (op === 'jump' && id) {
      const pin = await repo.get(id)
      if (!pin || pin.deletedAt || pin.page.key !== page.key) throw new Error(changedPage)
      action = { type: 'jump', id, rebind: value === true }
    } else if (value === 'highlight' || value === 'place') action = { type: 'mode', mode: value }
    else throw new Error(changedPage)
    await repo.hide(page.key, false)
  }
  if ((await getTab(tabId)).key !== key) throw new Error(changedPage)
  await send(tabId, action)
  notify(page.key)
}

interface Input {
  op: string
  tag: string
  refs: Pick<Pin, 'id' | 'revision'>[]
  id: string
  key: string
  revision: number
  base: Partial<Fields>
  change: Partial<Fields>
  draft: Draft
  pins: Pin[]
  enabled: boolean
  tabId: number
  hidden: boolean
  mode: string
  rebind: boolean
}
async function handle(m: Input, s: chrome.runtime.MessageSender) {
  if (s.id !== chrome.runtime.id || !s.url || !m || typeof m.op !== 'string') throw new Error(denied)
  const internal = ['popup.html', 'dashboard.html'].some((file) => s.url === chrome.runtime.getURL(file))
  const tabId = s.tab?.id
  // A History API navigation can leave sender.url at the URL where the
  // content script was injected. Chrome's current top-level tab URL carries
  // the actual route. Neither URL is supplied by the message payload.
  const activeUrl = s.tab?.url ?? s.url
  const page =
    tabId && s.frameId === 0 && !s.tab?.incognito && new URL(activeUrl).origin === new URL(s.url).origin
      ? identify(activeUrl, s.tab?.title)
      : null
  if (!internal && (!page || page.key !== m.key || !['state', 'add', 'patch', 'ack'].includes(m.op)))
    throw new Error(changedPage)
  if (['open', 'tab', 'jump', 'mode', 'hide'].includes(m.op) && (await presenting())) throw new Error(paused)
  switch (m.op) {
    case 'presentation':
      return presentation(m.enabled)
    case 'tag': {
      const count = await repo.tag(m.refs, m.tag)
      if (count) notify('*')
      return count
    }
    case 'state': {
      if (!page || !tabId) throw new Error(denied)
      if (await presenting()) return { page, hidden: true, pins: [] }
      const [pins, hidden, pending] = await Promise.all([
        repo.forPage(page.key),
        repo.hidden(page.key),
        target(tabId, page),
      ])
      if (pending && hidden) {
        await repo.hide(page.key, false)
        notify(page.key)
      }
      return { page, pins, hidden: pending ? false : hidden, target: pending }
    }
    case 'ack':
      if (page && tabId && (await target(tabId, page))?.id === m.id) {
        await chrome.storage.session.remove(targetKey(tabId))
        await clearBadge(tabId)
      }
      return
    case 'add': {
      if (!page) throw new Error(denied)
      const pin = await repo.add(page, m.draft)
      notify(page.key)
      return pin
    }
    case 'patch': {
      const pin = await repo.patch(m.key, m.id, m.revision, m.base, m.change)
      notify(pin.page.key)
      return pin
    }
    case 'tab':
      return tabInfo(m.tabId)
    case 'auto':
      return auto(m.tabId, m.enabled, m.key)
    case 'hide':
      return tabAction(m.tabId, 'hide', m.hidden, m.key)
    case 'mode':
      return tabAction(m.tabId, 'mode', m.mode, m.key)
    case 'jump':
      return tabAction(m.tabId, 'jump', m.rebind, m.key, m.id)
    case 'open':
      return openPin(m.id, m.rebind)
    case 'purge':
      notify(await repo.purge(m.id, m.revision))
      return
    case 'restore': {
      const count = await repo.restore(m.pins)
      notify('*')
      return count
    }
    default:
      throw new Error(denied)
  }
}

function message(err: unknown) {
  if (err instanceof Error && /quota/i.test(err.name + ' ' + err.message))
    return 'Depolama alanı dolu. Yer açıp yeniden deneyin.'
  return err instanceof Error ? err.message : 'İşlem tamamlanamadı.'
}

chrome.runtime.onMessage.addListener((m, s, reply) => {
  // No await before mutation transactions are enqueued. IDB serializes competing
  // readwrite operations even when a document disappears during a save.
  handle(m, s).then(
    (value) => reply({ ok: true, value }),
    (err) => reply({ ok: false, error: message(err) }),
  )
  return true
})
chrome.commands.onCommand.addListener(async (name, tab) => {
  try {
    const masked = await presenting()
    if (name === 'presentation') return await presentation(!masked)
    if (masked || !tab?.id) return
    const page = await getTab(tab.id)
    if (name === 'place') await tabAction(tab.id, 'mode', 'place', page.key)
    else if (name === 'visibility') await tabAction(tab.id, 'hide', !(await repo.hidden(page.key)), page.key)
  } catch {
    if (tab?.id) await chrome.action.setBadgeText({ tabId: tab.id, text: '!' }).catch(() => {})
  }
})
