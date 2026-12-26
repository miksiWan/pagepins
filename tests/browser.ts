import { chromium, expect, type BrowserContext, type Page, type Worker } from '@playwright/test'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { originFor } from '../src/identity'
import type { Pin } from '../src/model'

export const origin = 'http://127.0.0.1:4173'
export const home = origin + '/ilan/ev'
export const shot = (name: string) => 'reports/screenshots/' + name + '.png'
export const card = '.card:not([hidden])'
export const marker = '.pin:not([hidden])'
export const host = '[data-pagepins-host]'
export const keys = (...args: string[]) => execFileSync('python3', ['tests/keys.py', ...args])
export const extension = resolve(process.env.PAGEPINS_BUILD ?? 'dist')

export class Run {
  path = ''
  context!: BrowserContext
  worker!: Worker
  dash!: Page
  page!: Page
  errors: string[] = []
  requests: string[] = []
  syntheticOrigins = new Set<string>()
  constructor(private readonly build = extension) {}
  async start() {
    if (!process.env.PAGEPINS_XVFB) throw new Error('Use npm run e2e inside the disposable Xvfb wrapper.')
    this.path ||= await mkdtemp(join(tmpdir(), 'pagepins-test-'))
    const ctx = (this.context = await chromium.launchPersistentContext(this.path, {
      channel: 'chromium',
      headless: false,
      locale: 'tr-TR',
      colorScheme: 'light',
      viewport: { width: 1440, height: 900 },
      args: [
        '--disable-extensions-except=' + this.build,
        '--load-extension=' + this.build,
        '--disable-background-networking',
        '--no-first-run',
      ],
    }))
    ctx.on('weberror', (e) => this.errors.push(e.error().message))
    ctx.on('console', (msg) => {
      if (msg.type() === 'error') this.errors.push(msg.text())
    })
    ctx.on('request', (req) => {
      if (
        /^https?:/.test(req.url()) &&
        !this.syntheticOrigins.has(new URL(req.url()).origin) &&
        !req.url().startsWith(origin + '/') &&
        !req.url().startsWith('http://localhost:4173/')
      )
        this.requests.push(req.url())
    })
    this.worker = ctx.serviceWorkers()[0] || (await ctx.waitForEvent('serviceworker', { timeout: 5000 }))
    this.dash = ctx.pages()[0]
    await this.dash.goto(this.worker.url().replace('worker.js', 'dashboard.html'))
    await this.dash.getByRole('heading', { name: 'Tüm notlarım' }).waitFor()
    this.page = await ctx.newPage()
    await this.page.goto(home)
    await this.page.bringToFront()
    await this.page.waitForTimeout(180)
  }
  async end() {
    if (this.context) await this.context.close()
    if (this.path) await rm(this.path, { recursive: true, force: true })
    expect(this.requests, 'outbound requests').toEqual([])
    expect(this.errors, 'uncaught or console errors').toEqual([])
  }
  async popup() {
    return this.dash.evaluate(() => {
      const w = chrome.extension.getViews({ type: 'popup' })[0]
      // Chrome can expose the popup window before it has parsed the body.
      if (!w || w.closed || !w.document.body) return null
      return {
        text: w.document.body.innerText,
        width: w.innerWidth,
        content: w.document.body.scrollWidth,
        active: (w.document.activeElement as HTMLElement)?.innerText,
      }
    })
  }
  async openPopup(expected = 'Not bırak') {
    await this.page.bringToFront()
    keys('Control_L+Shift_L+y')
    await expect.poll(async () => (await this.popup())?.text).toContain(expected)
    const pop = (await this.popup())!
    expect(pop.width).toBeGreaterThanOrEqual(350)
    expect(pop.content).toBeLessThanOrEqual(pop.width)
  }
  async popupClick(label: string) {
    const found = await this.dash.evaluate((label) => {
      const w = chrome.extension.getViews({ type: 'popup' })[0]
      const button = w && [...w.document.querySelectorAll('button')].find((b) => b.innerText.trim() === label)
      if (!button) return false
      button.focus()
      return true
    }, label)
    expect(found, label).toBe(true)
    keys('space')
  }
  async popupShot(name: string) {
    const session = await this.context.newCDPSession(this.page)
    const target = (await session.send('Target.getTargets')).targetInfos.find((t) =>
      t.url.endsWith('/popup.html'),
    )!
    const { sessionId } = await session.send('Target.attachToTarget', { targetId: target.targetId })
    const screenshot = new Promise<string>((resolve, reject) => {
      session.on('Target.receivedMessageFromTarget', (e) => {
        const msg = JSON.parse(e.message)
        if (msg.id === 17) {
          if (msg.error) reject(msg.error)
          else resolve(msg.result.data)
        }
      })
    })
    await session.send('Target.sendMessageToTarget', {
      sessionId,
      message: JSON.stringify({ id: 17, method: 'Page.captureScreenshot', params: { format: 'png' } }),
    })
    await writeFile(shot(name), Buffer.from(await screenshot, 'base64'))
    await session.detach()
  }
  async auto(allow = true) {
    await this.openPopup()
    await this.popupClick('Bu sitede otomatik göster')
    await this.page.waitForTimeout(750)
    if (allow) keys('Tab', 'Return')
    else keys('Return')
    await this.page.waitForTimeout(300)
    await expect
      .poll(() =>
        this.dash.evaluate(
          (pattern) => chrome.permissions.contains({ origins: [pattern] }),
          originFor(this.page.url()),
        ),
      )
      .toBe(allow)
    if (allow)
      await expect
        .poll(() =>
          this.dash.evaluate(async () => (await chrome.scripting.getRegisteredContentScripts()).length),
        )
        .toBe(1)
    if (await this.popup()) keys('Escape')
    await this.page.waitForTimeout(125)
  }
  async records(): Promise<Pin[]> {
    return this.dash.evaluate(
      () =>
        new Promise<Pin[]>((resolve, reject) => {
          const open = indexedDB.open('pagepins')
          open.onerror = () => reject(open.error)
          open.onsuccess = () => {
            const db = open.result
            const req = db.transaction('pins').objectStore('pins').getAll()
            req.onerror = () => reject(req.error)
            req.onsuccess = () => {
              db.close()
              resolve(req.result)
            }
          }
        }),
    )
  }
  async info(selector: string, p = this.page) {
    // Read only the production closed root with extension privileges. All input
    // below goes through the real browser pointer, keyboard and text pipeline.
    return this.dash.evaluate(
      async ({ url, selector }) => {
        const tab =
          (await chrome.tabs.query({})).find((t) => t.url === url && t.active) ??
          (await chrome.tabs.query({})).find((t) => t.url === url)
        if (!tab?.id) return []
        const [r] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          args: [selector],
          func: (selector: string) => {
            const host = document.querySelector<HTMLElement>('[data-pagepins-host]')
            const root = host && chrome.dom.openOrClosedShadowRoot(host)
            if (!root) return []
            return [...root.querySelectorAll<HTMLElement>(selector)].map((e) => {
              const { x, y, width, height } = e.getBoundingClientRect()
              return {
                x,
                y,
                width,
                height,
                text: e.innerText,
                value: (e as HTMLTextAreaElement).value,
                color: e.style.getPropertyValue('--paper'),
                state: e.dataset.state,
                id: e.dataset.id,
                focus: e === root.activeElement,
              }
            })
          },
        })
        return r.result ?? []
      },
      { url: p.url(), selector },
    )
  }
  async find(selector: string, p = this.page) {
    await expect
      .poll(async () => (await this.info(selector, p)).length, { message: 'visible ' + selector })
      .toBeGreaterThan(0)
    return (await this.info(selector, p))[0]
  }
  async click(selector: string, p = this.page) {
    const b = await this.find(selector, p)
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  }
  async drag(selector: string, dx: number, dy: number) {
    const b = await this.find(selector)
    const x = b.x + b.width / 2,
      y = b.y + b.height / 2
    const m = this.page.mouse
    await m.move(x, y)
    await m.down()
    await m.move(x + dx, y + dy, { steps: 8 })
    await m.up()
  }
  async place(target: string, viaPopup = false) {
    const p = this.page
    await p.bringToFront()
    if (viaPopup) {
      await this.openPopup()
      await this.popupClick('Not bırak')
    } else keys('Alt_L+Shift_L+y')
    await this.find('.placement')
    const b = (await p.locator(target).boundingBox())!
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    await this.find(card + ' textarea')
  }
  async select(selector: string, text: string) {
    const p = this.page
    const match = await p.locator(selector).evaluate((el, quote) => {
      el.scrollIntoView({ block: 'center' })
      const start = el.textContent!.indexOf(quote)
      if (start < 0) return false
      const range = new Range()
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      let offset = 0
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const end = offset + n.textContent!.length
        if (start >= offset && start < end) range.setStart(n, start - offset)
        if (start + quote.length <= end) {
          range.setEnd(n, start + quote.length - offset)
          break
        }
        offset = end
      }
      const selection = getSelection()!
      selection.removeAllRanges()
      selection.addRange(range)
      return selection.toString()
    }, text)
    expect(match).toBe(text)
    await this.find('.toolbar[data-action=select]')
  }
  async marks(p = this.page) {
    return p.evaluate(() =>
      [...CSS.highlights]
        .filter(([k]) => k.startsWith('pagepins-'))
        .map(([, mark]) => {
          const r = [...mark][0] as Range
          const el = r.startContainer.parentElement!
          return {
            text: r.toString(),
            message: el.closest('[data-message-id]')?.getAttribute('data-message-id'),
            y: r.getBoundingClientRect().top,
          }
        }),
    )
  }
}
