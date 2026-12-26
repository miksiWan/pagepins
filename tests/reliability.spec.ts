import { test, expect } from '@playwright/test'
import { Run, card, keys, home, origin, host, shot } from './browser'

test('Failure recovery preserves latest draft and immediate navigation keeps the final keystroke', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page
    await r.place('#price')
    await p.keyboard.insertText('İlk metin')
    await expect.poll(async () => (await r.records())[0].text).toBe('İlk metin')
    // Simulate a failed IDB save in the isolated worker only. No production hooks.
    await r.worker.evaluate(() => {
      const original = IDBObjectStore.prototype.put
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name === 'pins') throw new DOMException('Quota exceeded', 'QuotaExceededError')
        return original.apply(this, args)
      }
      Object.assign(globalThis, {
        removeFault: () => {
          IDBObjectStore.prototype.put = original
        },
      })
    })
    await p.keyboard.press('Control+a')
    await p.keyboard.type('draft typing as quickly as possible')
    await p.keyboard.insertText(' — son değişiklik')
    const text = 'draft typing as quickly as possible — son değişiklik'
    await r.find(card + '[data-state=failed]')
    expect((await r.find('textarea')).value).toBe(text)
    expect((await r.find('.toast')).text).toContain('Depolama alanı dolu')
    expect((await r.records())[0].text).toBe('İlk metin')
    await p.screenshot({ path: shot('quota-retry') })
    await r.worker.evaluate(() => Reflect.get(globalThis, 'removeFault')())
    await r.click('.retry')
    await expect.poll(async () => (await r.records())[0].text).toBe(text)
    await r.find(card + '[data-state=saved]')
    await r.click('textarea')
    await p.keyboard.press('Control+a')
    await p.keyboard.type('immediate-navigation-123')
    await p.goto(origin + '/ilan/oto')
    await p.goBack()
    await p.waitForURL(home)
    await expect.poll(async () => (await r.records())[0].text).toBe('immediate-navigation-123')
    expect((await r.find('textarea')).value).toBe('immediate-navigation-123')
  } finally {
    await r.end()
  }
})

test('Two concurrent editors, conflict surfaced, correct stale popup and content scope validation', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page,
      d = r.dash
    await r.place('#price')
    await p.keyboard.insertText('Önceki not')
    await expect.poll(async () => (await r.records())[0].text).toBe('Önceki not')
    await d.bringToFront()
    await d.getByLabel('Düzenle', { exact: true }).click()
    await d.getByLabel('Not metni').fill('Paneldeki metin')
    await p.bringToFront()
    await r.click('textarea')
    await p.keyboard.press('Control+a')
    await p.keyboard.insertText('Sayfadaki metin')
    await expect.poll(async () => (await r.records())[0].text).toBe('Sayfadaki metin')
    await d.bringToFront()
    await d.getByText('Kaydet', { exact: true }).click()
    await expect(d.locator('dialog [role=alert]')).toContainText('başka bir sekmede')
    await expect(d.getByLabel('Not metni')).toHaveValue('Paneldeki metin')
    await d.keyboard.press('Escape')
    await expect(d.locator('article')).toContainText('Sayfadaki metin')
    const other = await r.context.newPage()
    await other.goto(home + '?utm_source=tab')
    await r.find(card, other)
    expect((await r.find('textarea', other)).value).toBe('Sayfadaki metin')
    await r.click('textarea', other)
    await other.keyboard.press('Control+a')
    await other.keyboard.insertText('İkinci sekmedeki yeni metin')
    await expect.poll(async () => (await r.info('textarea', p))[0]?.value).toBe('İkinci sekmedeki yeni metin')
    const responses = await d.evaluate(async (url) => {
      const tabId = (await chrome.tabs.query({})).find((t) => t.url === url)!.id!
      const stale = await chrome.runtime.sendMessage({ op: 'hide', tabId, key: url + 'wrong', hidden: true })
      const [{ result }] = await chrome.scripting.executeScript({
        target: { tabId },
        func: () =>
          Promise.all([
            chrome.runtime.sendMessage({ op: 'state', key: location.href + 'wrong' }),
            chrome.runtime.sendMessage({ op: 'restore', pins: [] }),
            chrome.runtime.sendMessage({ op: 'open', id: 'wrong' }),
            chrome.runtime.sendMessage({ op: 'presentation', enabled: true, key: location.href }),
            chrome.runtime.sendMessage({ op: 'tag', refs: [], tag: 'Etiket', key: location.href }),
          ]),
      })
      return [stale, ...result!]
    }, home)
    expect(responses.map((x) => x.ok)).toEqual([false, false, false, false, false, false])
    expect((await r.records())[0].text).toBe('İkinci sekmedeki yeni metin')
    await other.goto('http://localhost:4173/ilan/ev')
    await other.waitForTimeout(250)
    await expect(other.locator(host)).toHaveCount(0)
    await other.goto(home + '?access_token=synthetic')
    await other.waitForTimeout(250)
    await expect(other.locator(host)).toHaveCount(0)
    r.page = other
    await r.openPopup('Bu bağlantı özel erişim')
    keys('Escape')
    expect(JSON.stringify(await r.records())).not.toContain('synthetic')
  } finally {
    await r.end()
  }
})

test('Keyboard placement, multiple independent cards, popup index and cross-node gesture', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page
    keys('Alt_L+Shift_L+y')
    await r.find('.placement')
    await p.keyboard.press('ArrowRight')
    await p.keyboard.press('Enter')
    await r.find(card)
    await p.keyboard.insertText('Fotoğrafın çekim tarihi?')
    await p.keyboard.press('Control+Enter')
    await r.place('#price')
    await p.keyboard.insertText('3,8 milyona bırakır mı? Aidatı sor.')
    await expect.poll(async () => (await r.records()).filter((v) => v.text).length).toBe(2)
    const boxes = await r.info(card)
    expect(boxes).toHaveLength(2)
    const [a, b] = boxes
    expect(
      Math.min(a.x + a.width, b.x + b.width) <= Math.max(a.x, b.x) ||
        Math.min(a.y + a.height, b.y + b.height) <= Math.max(a.y, b.y),
    ).toBe(true)
    await p.mouse.click(22, 370)
    const start = (await p.locator('#description strong').boundingBox())!
    const end = (await p.locator('#description em').boundingBox())!
    await p.mouse.move(start.x + 0.5, start.y + start.height / 2)
    await p.mouse.down()
    await p.mouse.move(end.x + end.width - 0.5, end.y + end.height / 2, { steps: 15 })
    await p.mouse.up()
    await r.find('.toolbar')
    await p.waitForTimeout(250)
    await p.screenshot({ path: shot('selection') })
    await r.click('.swatch[data-color=mint]')
    await expect.poll(async () => (await r.marks())[0]?.text).toBe('kapalı otopark')
    await p.screenshot({ path: shot('listing') })
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight))
    await r.openPopup()
    expect((await r.popup())!.text).toContain('3 kayıt')
    await r.popupClick('3,8 milyona bırakır mı? Aidatı sor.')
    await expect.poll(() => p.evaluate(() => scrollY)).toBeLessThan(400)
    await expect
      .poll(async () => (await r.info(card + ' textarea')).find((x) => x.focus)?.value)
      .toContain('Aidatı sor')
  } finally {
    await r.end()
  }
})

test('Synthetic listing and conversation domains, historical slugs, inactive chat, project and SPA isolation', async () => {
  const r = new Run()
  try {
    await r.start()
    const p = r.page
    const listing = 'https://www.sahibinden.com'
    const chat = 'https://chatgpt.com'
    const html =
      '<!doctype html><html lang="tr"><meta charset="utf-8"><title>Deneme</title><link rel="icon" href="data:,"><h1>Örnek</h1><span id="price">3.800.000 TL</span><article data-message-id="stable1"><p>Bu yanıtı takip et.</p></article><textarea>Gizli</textarea></html>'
    // These domains are intercepted in full. No web content, login or network needed.
    for (const site of [listing, chat]) {
      await r.context.route(site + '/**', (route) =>
        route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }),
      )
      r.syntheticOrigins.add(site)
    }
    await p.goto(listing + '/ilan/konut-satilik-1234567890/detay?utm_medium=app')
    await r.auto()
    await r.place('#price')
    await p.keyboard.insertText('İlan notu')
    await expect.poll(async () => (await r.records())[0].text).toBe('İlan notu')
    expect((await r.records())[0].page.url).not.toContain('utm_')
    await p.goto(listing + '/ilan/emlak-daire-1234567890/detay?fbclid=ad')
    expect((await r.find('textarea')).value).toBe('İlan notu')
    await p.goto(listing + '/ilan/emlak-daire-1234567891/detay')
    await p.waitForTimeout(250)
    await expect(p.locator(host)).toHaveCount(0)
    await p.goto(chat + '/g/g-demo/c/example-one')
    await r.auto()
    await r.select('article p', 'Bu yanıtı takip et.')
    await r.click('.toolbar .swatch[data-color=mint]')
    await expect.poll(() => r.marks()).toHaveLength(1)
    await p.goto(chat + '/')
    await r.openPopup('kayıtlı bir sohbeti')
    keys('Escape')
    await p.evaluate(() => history.pushState(null, '', '/c/example-one'))
    await expect.poll(() => r.marks()).toHaveLength(1)
    await p.evaluate(() => history.replaceState(null, '', '/c/example-two'))
    await expect.poll(() => r.marks()).toHaveLength(0)
    await r.select('article p', 'Bu yanıtı')
    await r.click('.toolbar .swatch[data-color=peach]')
    await expect.poll(async () => (await r.marks())[0]?.text).toBe('Bu yanıtı')
    await p.evaluate(() => history.replaceState(null, '', '/g/g-demo/project/c/example-one'))
    await expect.poll(async () => (await r.marks())[0]?.text).toBe('Bu yanıtı takip et.')
    await p.evaluate(() => history.replaceState(null, '', '/?temporary-chat=true'))
    await expect.poll(() => r.marks()).toHaveLength(0)
    expect((await r.records()).length).toBe(3)
  } finally {
    await r.end()
  }
})

test('Lost element fallback, inline retry and manual point repair preserve the same record', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page
    await r.place('#price')
    await p.keyboard.insertText('Bu not korunmalı.')
    await expect.poll(async () => (await r.records())[0].text).toBe('Bu not korunmalı.')
    const [old] = await r.records()
    await p.locator('#price').evaluate((node) => node.remove())
    await expect.poll(() => r.info(card)).toHaveLength(0)
    await r.openPopup()
    await r.popupClick('Bu not korunmalı.')
    await expect
      .poll(async () => (await r.info('.toast'))[0]?.text, { timeout: 12000 })
      .toContain('Konum bulunamadı')
    await r.click('.toast .undo')
    await r.find('.placement')
    const b = (await p.locator('#photo').boundingBox())!
    await p.mouse.click(b.x + 120, b.y + 90)
    await r.find(card)
    await expect.poll(async () => (await r.records())[0].anchor).not.toEqual(old.anchor)
    const pins = await r.records()
    expect(pins).toHaveLength(1)
    expect(pins[0].id).toBe(old.id)
    expect(pins[0].text).toBe(old.text)
    await p.reload()
    const restored = await r.find(card)
    expect(restored.x).toBeLessThan(b.x + b.width)
    expect((await r.find('textarea')).value).toBe(old.text)
  } finally {
    await r.end()
  }
})
