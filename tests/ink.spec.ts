import { test, expect } from '@playwright/test'
import { Run, card, marker, keys, home, origin, shot, host } from './browser'

test('Nested inline highlights, overlap, undo, card attachment, no mutation of host text', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page
    const before = await p.locator('#description').innerHTML()
    await r.openPopup()
    await r.popupClick('Vurgula')
    await r.find('.hint')
    await r.select('#description', 'kapalı otopark')
    await r.click('.toolbar .swatch[data-color=mint]')
    await expect.poll(async () => (await r.marks()).map((m) => m.text)).toEqual(['kapalı otopark'])
    expect(await p.locator('#description').innerHTML()).toBe(before)
    await p.locator('#description em').click()
    await r.click('.toolbar .swatch[data-color=sky]')
    await expect.poll(async () => (await r.records())[0].color).toBe('sky')
    await r.select('#description', 'otopark ve ortak bahçe')
    await r.click('.toolbar .swatch[data-color=rose]')
    await expect.poll(() => r.marks()).toHaveLength(2)
    await p.locator('#description em').click()
    await r.click('.toolbar .next')
    await r.click('.toolbar .delete')
    await expect.poll(async () => (await r.marks()).map((m) => m.text)).toEqual(['otopark ve ortak bahçe'])
    await r.click('.toast .undo')
    await expect.poll(() => r.marks()).toHaveLength(2)
    await p.locator('#description strong').click()
    await r.click('.toolbar .attach')
    await r.find(card)
    await p.keyboard.insertText('Kapalı otopark için ayrıca ücret alınıyor mu?')
    await expect.poll(async () => (await r.records()).some((pin) => pin.text.includes('ücret'))).toBe(true)
    await p.reload()
    await expect.poll(() => r.marks()).toHaveLength(2)
    await p.locator('#description').evaluate((el) => {
      el.innerHTML =
        'Güneş alan geniş odalar, <span>kapalı&nbsp;<i>oto</i>park</span> ve ortak bahçe. Sahile yürüyerek beş dakika mesafededir.'
    })
    await expect
      .poll(async () => (await r.marks()).map((m) => m.text.replace(/\s/g, ' ')))
      .toEqual(['kapalı otopark', 'otopark ve ortak bahçe'])
    await r.find(card)
    await r.click('.collapse')
    await r.find(marker)
    await p.locator('#description').evaluate((el) => el.remove())
    await expect.poll(() => r.marks()).toHaveLength(0)
    expect((await r.records()).length).toBe(2)
    await p.reload()
    await expect.poll(() => r.marks()).toHaveLength(2)
  } finally {
    await r.end()
  }
})

test('Chat SPA, repeat messages, streaming, nesting, history, composer and reattachment', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page
    await p.goto(origin + '/c/bir')
    const selector = '[data-message-id="reply-second"] .answer'
    const quote = 'Önce küçük bir deneme yap.'
    await r.select(selector, quote)
    await r.click('.toolbar .attach')
    await r.find(card)
    await p.keyboard.insertText('Bu yaklaşımı ikinci sürümde dene')
    await expect.poll(async () => (await r.records())[0].text).toContain('ikinci')
    await expect.poll(async () => (await r.marks())[0].message).toBe('reply-second')
    const y = (await r.find(card)).y
    await p.locator('#stream').evaluate((e) => e.scrollBy(0, 65))
    await expect.poll(async () => Math.abs((await r.find(card)).y - y + 65)).toBeLessThan(2)
    await r.click('.collapse')
    await p.locator('#late').click()
    await expect.poll(() => r.marks()).toHaveLength(0)
    await expect.poll(async () => (await r.marks())[0]?.message).toBe('reply-second')
    await r.select(
      '[data-message-id="reply-third"] .answer',
      'İstanbul’da bir gün ☀️ için rotanı belirle. 🏡',
    )
    await r.click('.toolbar .swatch[data-color=mint]')
    await p.evaluate(() => {
      let count = 0
      const timer = setInterval(() => {
        document.querySelector('#live')!.textContent += ' •'
        if (++count >= 18) clearInterval(timer)
      }, 30)
    })
    await p.waitForTimeout(900)
    expect((await r.marks()).map((m) => m.message)).toEqual(['reply-second', 'reply-third'])
    await r.select('#stream code', 'renk = "limon"')
    await r.click('.toolbar .swatch[data-color=sky]')
    await expect.poll(() => r.marks()).toHaveLength(3)
    await p.locator('#composer').fill('Özel not buraya taşınmamalı.')
    await p.locator('#composer').press('Control+a')
    await p.waitForTimeout(270)
    expect(await r.info('.toolbar')).toHaveLength(0)
    await p.locator('#two').click()
    await expect.poll(() => r.marks()).toHaveLength(0)
    await expect(p.locator(host)).toHaveCount(0)
    await p.goBack()
    await expect.poll(() => r.marks()).toHaveLength(3)
    await p.goForward()
    await expect.poll(() => r.marks()).toHaveLength(0)
    await p.evaluate(() => {
      for (const id of ['one', 'two', 'one']) document.getElementById(id)!.click()
    })
    await expect.poll(() => r.marks()).toHaveLength(3)
    await p.reload()
    await p.locator(selector).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await r.click(marker)
    expect((await r.find(card + ' textarea')).value).toBe('Bu yaklaşımı ikinci sürümde dene')
    await p.screenshot({ path: shot('conversation') })
    expect(JSON.stringify(await r.records())).not.toContain('Özel not')
    await p.locator('[data-message-id="reply-second"]').evaluate((el) => el.remove())
    await expect
      .poll(async () => (await r.marks()).map((m) => m.message))
      .toEqual(['reply-third', 'reply-third'])
    const pin = (await r.records()).find((pin) => pin.text.includes('ikinci'))!
    await r.dash.bringToFront()
    const row = r.dash.locator('article[data-id="' + pin.id + '"]')
    await row.getByLabel('Diğer işlemler').click()
    const opened = r.context.waitForEvent('page')
    await row.getByText('Yeniden bağla').click()
    const target = (r.page = await opened)
    await target.waitForURL(origin + '/c/bir')
    await r.find('.hint')
    await r.select('[data-message-id="reply-first"] .answer', 'Sonra ayrıntılara geç.')
    await r.click('.toolbar .confirm')
    await expect.poll(async () => (await r.marks(target))[0]?.message).toBe('reply-first')
    await expect.poll(async () => (await r.records()).find((v) => v.id === pin.id)?.text).toBe(pin.text)
    await target.reload()
    await expect.poll(async () => (await r.marks())[0]?.message).toBe('reply-first')
  } finally {
    await r.end()
  }
})

test('Hostile CSS, browser zoom, editable fields, normal typing, links and free point mode', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page
    await p.goto(origin + '/yazi')
    const start = await p.locator('#prose').boundingBox()
    await p.locator('#rich').click()
    await p.keyboard.press('Control+a')
    await p.waitForTimeout(220)
    expect(await r.info('.toolbar')).toHaveLength(0)
    await p.locator('input').fill('not-captured')
    await p.keyboard.press('Control+a')
    await p.waitForTimeout(250)
    expect(await r.info('.toolbar')).toHaveLength(0)
    await p.locator('h1').click()
    await r.select('#prose', 'Şehrin içinde')
    await p.keyboard.press('Control+c')
    expect(await p.evaluate(() => getSelection()?.toString())).toBe('Şehrin içinde')
    await r.click('.toolbar .swatch[data-color=rose]')
    await expect.poll(() => r.marks()).toHaveLength(1)
    await r.place('#ordinary')
    expect(p.url()).toBe(origin + '/yazi')
    await p.keyboard.insertText('<img src=x onerror=alert(1)>')
    await expect.poll(async () => (await r.records()).some((v) => v.text.includes('<img'))).toBe(true)
    expect(await p.locator('#prose').boundingBox()).toEqual(start)
    expect(await p.evaluate(() => CSS.highlights.has('site-owned'))).toBe(true)
    await p.screenshot({ path: shot('dark-page') })
    const initial = await p.evaluate(() => devicePixelRatio)
    keys('Control_L+equal', 'Control_L+equal')
    await expect.poll(() => p.evaluate(() => devicePixelRatio)).toBeGreaterThan(initial)
    expect((await r.find(card)).width).toBeGreaterThan(190)
    keys('Control_L+0')
    await r.click('.collapse')
    keys('Alt_L+Shift_L+y')
    await r.find('.placement')
    await p.keyboard.down('Shift')
    await p.mouse.click(205, 485)
    await p.keyboard.up('Shift')
    await expect.poll(async () => (await r.records()).some((v) => v.anchor.kind === 'free')).toBe(true)
    keys('Alt_L+Shift_L+h')
    await expect(p.locator(host)).toHaveCount(0)
    expect(await p.evaluate(() => CSS.highlights.has('site-owned'))).toBe(true)
    await p.locator('#ordinary').click()
    await expect(p).toHaveURL(home)
    expect(JSON.stringify(await r.records())).not.toContain('not-captured')
  } finally {
    await r.end()
  }
})

test('Fallback rectangles without Highlight API and selection keyboard navigation', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page
    // Force the public feature-detection branch in this one isolated script world.
    await r.dash.evaluate(async () => {
      const [tab] = await chrome.tabs.query({ active: true })
      await chrome.scripting.executeScript({
        target: { tabId: tab.id! },
        func: () => {
          Object.defineProperty(globalThis, 'Highlight', { value: undefined, configurable: true })
        },
      })
    })
    await p.evaluate(() => history.pushState(null, '', '/ilan/ev?fallback=1'))
    const before = await p.locator('#description').innerHTML()
    await r.select('#description', 'kapalı otopark')
    await p.keyboard.press('Tab')
    expect((await r.find('.swatch[data-color=lemon]')).focus).toBe(true)
    await p.keyboard.press('Enter')
    const rect = await r.find('.ink')
    const word = (await p.locator('#description strong').boundingBox())!
    expect(Math.abs(rect.x - word.x)).toBeLessThan(1)
    expect(Math.abs(rect.y - word.y)).toBeLessThan(1)
    expect(await p.locator('#description').innerHTML()).toBe(before)
    await p.evaluate(() => scrollBy(0, 75))
    await expect.poll(async () => Math.abs((await r.find('.ink')).y - rect.y + 75)).toBeLessThan(2)
    await p.reload()
    await expect.poll(async () => (await r.marks())[0]?.text).toBe('kapalı otopark')
  } finally {
    await r.end()
  }
})
