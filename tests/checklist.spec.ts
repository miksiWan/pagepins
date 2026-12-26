import { expect, test } from '@playwright/test'
import { card, marker, Run, shot } from './browser'

test('Checklist conversion, rapid keyboard toggles, undo, card and dashboard persistence', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page
    await r.place('#price')
    const text = 'Aidatı sor\nOtoparkı gör\nRandevu al'
    await p.keyboard.insertText(text)
    await r.click('.checklist')
    await r.find('.task-list:not([hidden])')
    expect(await r.info('input.task-check')).toHaveLength(3)
    await r.click('.task-row[data-line="0"]')
    await r.click('.task-check[data-line="1"]')
    await p.keyboard.press('Space')
    await p.keyboard.press('Space')
    await p.keyboard.press('Control+z')
    await expect.poll(async () => (await r.find('.task-progress')).text).toBe('1/3')
    const checked = '- [x] Aidatı sor\n- [ ] Otoparkı gör\n- [ ] Randevu al'
    await expect.poll(async () => (await r.records())[0].text).toBe(checked)
    await p.reload()
    await r.find('.task-list:not([hidden])')
    expect(await r.info('.task-check:checked')).toHaveLength(1)
    await r.click('.collapse')
    await r.click(marker)
    await r.find('.task-list:not([hidden])')
    await r.find(card + '[data-state=saved]')
    await p.screenshot({ path: shot('checklist') })
    await r.click('.checklist')
    expect((await r.find('textarea:not([hidden])')).value).toBe(text)
    await expect.poll(async () => (await r.records())[0].text).toBe(text)
    await expect(r.dash.locator('article p')).toContainText('Otoparkı gör')
    await r.click('.toast .undo')
    await expect.poll(async () => (await r.records())[0].text).toBe(checked)
    await r.dash.bringToFront()
    await expect(r.dash.getByRole('checkbox', { name: 'Aidatı sor' })).toBeChecked()
    await r.dash.getByRole('checkbox', { name: 'Otoparkı gör' }).check()
    await expect.poll(async () => (await r.find('.task-progress')).text).toBe('2/3')
    await r.dash.getByLabel('Düzenle', { exact: true }).click()
    await expect(r.dash.getByLabel('Not metni')).toHaveValue(checked.replace('[ ]', '[x]'))
  } finally {
    await r.end()
  }
})

test('Empty checklist, Enter continuation, mixed text, literal HTML, editing and failing writes', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page
    await r.place('#price')
    await r.click('.checklist')
    expect((await r.find('textarea')).value).toBe('- [ ] ')
    await p.keyboard.insertText('İlk görev')
    await p.keyboard.press('Enter')
    await p.keyboard.insertText('<img src=x>')
    await p.keyboard.press('Shift+Enter')
    await p.keyboard.insertText('Notlar')
    await p.keyboard.press('Control+Enter')
    await r.find('.task-list:not([hidden])')
    expect(await r.info('.task-list img')).toHaveLength(0)
    expect((await r.find('.task-copy')).text).toBe('Notlar')
    await r.click('.task-edit')
    await p.keyboard.insertText(' burada.')
    await p.mouse.click(25, 385)
    await r.find('.task-list:not([hidden])')
    const source = '- [ ] İlk görev\n- [ ] <img src=x>\nNotlar burada.'
    await expect.poll(async () => (await r.records())[0].text).toBe(source)
    await r.worker.evaluate(() => {
      const original = IDBObjectStore.prototype.put
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name === 'pins') {
          IDBObjectStore.prototype.put = original
          throw new DOMException('Quota exceeded', 'QuotaExceededError')
        }
        return original.apply(this, args)
      }
    })
    await r.click('.task-check[data-line="0"]')
    await r.find(card + '[data-state=failed]')
    expect((await r.records())[0].text).toBe(source)
    expect((await r.find('.task-progress')).text).toBe('1/2')
    await r.click('.retry')
    await expect.poll(async () => (await r.records())[0].text).toBe(source.replace('[ ]', '[x]'))
    await p.reload()
    await r.find('.task-check[data-line="0"]:checked')
    expect((await r.find('.task-copy')).text).toBe('Notlar burada.')
  } finally {
    await r.end()
  }
})

test('Minimized pin stays on target for the whole opening animation', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    await r.place('#price')
    await r.page.keyboard.insertText('Konum sabit kalmalı')
    await r.find(card + '[data-state=saved]')
    const sample = r.dash.evaluate(async (url) => {
      const tab = (await chrome.tabs.query({})).find((t) => t.url === url)!
      const [{ result }] = await chrome.scripting.executeScript({
        target: { tabId: tab.id! },
        func: async () => {
          const host = document.querySelector<HTMLElement>('[data-pagepins-host]')!
          const root = chrome.dom.openOrClosedShadowRoot(host)!
          const marker = root.querySelector<HTMLElement>('.pin')!
          marker.dataset.measure = 'ready'
          return await new Promise<number>((resolve) => {
            const timer = setTimeout(() => resolve(-1), 4000)
            marker.addEventListener(
              'animationstart',
              () => {
                clearTimeout(timer)
                const animation = marker
                  .getAnimations()
                  .find((a) => a instanceof CSSAnimation && a.animationName === 'pop')!
                animation.pause()
                animation.currentTime = 0
                const start = marker.getBoundingClientRect()
                animation.finish()
                const end = marker.getBoundingClientRect()
                resolve(
                  Math.hypot(
                    start.x + start.width / 2 - end.x - end.width / 2,
                    start.y + start.height / 2 - end.y - end.height / 2,
                  ),
                )
              },
              { once: true },
            )
          })
        },
      })
      return result
    }, r.page.url())
    await r.find('.pin[data-measure=ready]')
    await r.click('.collapse')
    const movement = await sample
    console.log('Marker center movement in CSS pixels', movement)
    expect(movement).toBeGreaterThanOrEqual(0)
    expect(movement).toBeLessThan(1)
    await r.click(marker)
    await r.find(card + '[data-state=saved]')
  } finally {
    await r.end()
  }
})
