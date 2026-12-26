import { test, expect } from '@playwright/test'
import { Run, home, host, card, shot } from './browser'

test('Two Chrome profiles keep notes, highlights and site grants independent on the same URL after relaunch', async () => {
  const a = new Run()
  const b = new Run()
  const textA = 'A profili için fiyat notu'
  const textB = 'B profili için ayrı not'
  const quote = 'kapalı otopark'
  const permission = (r: Run) =>
    r.dash.evaluate(() => chrome.permissions.contains({ origins: ['http://127.0.0.1/*'] }))
  const read = (r: Run) => r.records().then((pins) => pins.map((pin) => pin.text).filter(Boolean))
  try {
    await a.start()
    const id = a.worker.url()
    expect(a.page.url()).toBe(home)
    expect(await a.records()).toEqual([])
    expect(await permission(a)).toBe(false)
    await a.auto()
    await a.select('#description', quote)
    await a.click('.toolbar .swatch[data-color=mint]')
    await expect.poll(() => a.marks()).toHaveLength(1)
    await a.page.evaluate(() => scrollTo(0, 0))
    await a.place('#price')
    await a.page.keyboard.insertText(textA)
    await a.find(card + '[data-state=saved]')
    await expect.poll(() => read(a)).toEqual([textA])
    expect(await a.records()).toHaveLength(2)
    console.log('A: site permission enabled, one sticky note and one highlight saved.')
    await a.context.close()

    await b.start()
    expect(b.path).not.toBe(a.path)
    expect(b.worker.url()).toBe(id)
    expect(b.page.url()).toBe(home)
    expect(await b.records()).toEqual([])
    expect(await permission(b)).toBe(false)
    expect(await b.marks()).toEqual([])
    await expect(b.page.locator(host)).toHaveCount(0)
    await b.place('#price')
    await b.page.keyboard.insertText(textB)
    await b.find(card + '[data-state=saved]')
    await expect.poll(() => read(b)).toEqual([textB])
    expect(await b.records()).toHaveLength(1)
    expect(await permission(b)).toBe(false)
    console.log('B: same extension and URL, empty storage, no A permission. Saved B note in temporary mode.')
    await b.context.close()

    await a.start()
    expect(await permission(a)).toBe(true)
    expect(await a.records()).toHaveLength(2)
    expect(await read(a)).toEqual([textA])
    expect((await a.find(card + ' textarea')).value).toBe(textA)
    await expect.poll(async () => (await a.marks()).map((m) => m.text)).toEqual([quote])
    await a.page.screenshot({ path: shot('profile-a'), animations: 'disabled' })
    console.log('A after relaunch: restored A note, highlight and permission. No B note.')
    await a.context.close()

    await b.start()
    expect(await permission(b)).toBe(false)
    expect(await b.records()).toHaveLength(1)
    expect(await read(b)).toEqual([textB])
    await expect(b.page.locator(host)).toHaveCount(0)
    await b.openPopup()
    await b.page.keyboard.press('Escape')
    expect((await b.find(card + ' textarea')).value).toBe(textB)
    expect(await b.marks()).toEqual([])
    await b.page.screenshot({ path: shot('profile-b'), animations: 'disabled' })
    console.log('B after relaunch: no auto grant. Explicit activation restored only B note, no highlights.')
  } finally {
    await Promise.all([a.end(), b.end()])
  }
})
