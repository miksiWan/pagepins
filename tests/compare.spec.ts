import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { Run, home, shot, card } from './browser'
import { makeBackup } from '../src/backup'
import { identify } from '../src/identity'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const startPrice = 'Fiyat: 3.950.000 TL\nAidat: 1.650 TL\nOda: 3 + 1\n- [ ] Aidatı sor'
const altPrice = 'Fiyat: 3.790.000 TL\nAidat: 950 TL\nOda: 3 + 1\nTerası öğleden sonra gör.'
async function download(d: Page, name: string) {
  const promise = d.waitForEvent('download')
  await button(d, name).click()
  const file = await promise
  expect(file.suggestedFilename()).toMatch(/\.md$/)
  return readFile(await file.path(), 'utf8')
}

test('Select across filters, tag, compare two listings, align criteria, reorder, export Markdown and revisit', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page,
      d = r.dash
    await r.place('#price')
    await p.keyboard.insertText(startPrice)
    await r.find(card + '[data-state=saved]')
    await r.select('#description', 'kapalı otopark')
    await r.click('.toolbar .swatch[data-color=mint]')
    await expect.poll(() => r.marks()).toHaveLength(1)
    await p.goto(home + '-2')
    await r.place('#price')
    await p.keyboard.insertText(altPrice)
    await r.click('.palette')
    await r.click('.swatch[data-color=lilac]')
    await r.find(card + '[data-state=saved]')
    await d.bringToFront()
    await expect(d.locator('article')).toHaveCount(3)
    const bar = d.getByRole('region', { name: 'Seçilen kayıtlar' })
    await button(d, 'Seç').click()
    const pick = (text: string) =>
      d.locator('article').filter({ hasText: text }).getByLabel('Kaydı seç').click()
    await pick('Aidatı sor')
    await pick('kapalı otopark')
    await expect(button(d, 'Karşılaştır')).toBeDisabled()
    const search = d.getByLabel('Notlarda ara')
    await search.fill('teras')
    await expect(bar).toContainText('2 kayıt filtre dışında')
    await pick('3.790.000 TL')
    await search.clear()
    await expect(bar).toContainText('3 kayıt · 2 sayfa')
    await button(d, 'Etiket ekle').click()
    await d.getByLabel('Etiket adı').fill('a,b')
    await expect(button(d, 'Ekle')).toBeDisabled()
    await d.getByLabel('Etiket adı').fill('Kısa listem')
    await button(d, 'Ekle').click()
    await expect.poll(async () => (await r.records()).every((p) => p.tags.includes('Kısa listem'))).toBe(true)
    await expect(d.locator('article .tags')).toHaveCount(3)
    await button(d, 'Bildirimi kapat').click()
    await d.screenshot({ path: shot('selection-v2'), animations: 'disabled' })
    const text = await download(d, 'Markdown')
    expect(text).toContain('- [ ] Aidatı sor')
    expect(text).toContain('Kısa listem')
    expect(text).toContain('> kapalı otopark')
    expect(text.match(/^## /gm)).toHaveLength(2)
    expect(text.indexOf('Moda’da')).toBeLessThan(text.indexOf('Yeldeğirmeni'))
    await button(d, 'Karşılaştır').click()
    const dialog = d.getByRole('dialog', { name: 'Karşılaştırma' })
    await expect(dialog).toBeVisible()
    const rows = dialog.locator('.ppc-criteria tr')
    await expect(rows).toHaveCount(3)
    await expect(rows.first().locator('td')).toHaveText(['3.950.000 TL', '3.790.000 TL'])
    await d.screenshot({ path: shot('compare'), animations: 'disabled' })
    await dialog.getByRole('checkbox', { name: 'Yalnızca farklar' }).check()
    await expect(rows).toHaveCount(2)
    await dialog
      .getByRole('button', { name: /Sağa taşı/ })
      .first()
      .click()
    await expect(rows.first().locator('td')).toHaveText(['3.790.000 TL', '3.950.000 TL'])
    const sorted = await download(d, 'Markdown indir')
    expect(sorted.indexOf('Yeldeğirmeni')).toBeLessThan(sorted.indexOf('Moda’da'))
    await d.emulateMedia({ colorScheme: 'dark' })
    await d.setViewportSize({ width: 360, height: 760 })
    await expect(dialog).toBeVisible()
    expect(await d.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    await d.screenshot({ path: shot('compare-dark-360'), animations: 'disabled' })
    await d.setViewportSize({ width: 1440, height: 900 })
    const next = r.context.waitForEvent('page')
    await dialog.getByRole('button', { name: 'Yerine git' }).first().click()
    const target = (r.page = await next)
    await target.waitForURL(home + '-2')
    expect((await r.find(card + ' textarea')).value).toBe(altPrice)
    await d.bringToFront()
    await button(d, 'Temizle').click()
    await expect(button(d, 'Markdown')).toBeDisabled()
    await search.fill('otopark')
    await d.getByRole('checkbox', { name: 'Tüm sonuçları seç (1)' }).check()
    await search.clear()
    await expect(bar).toContainText('1 kayıt · 1 sayfa')
    const all = d.getByRole('checkbox', { name: 'Tüm sonuçları seç (3)' })
    expect(await all.evaluate((el: HTMLInputElement) => el.indeterminate)).toBe(true)
    await all.check()
    await expect(bar).toContainText('3 kayıt · 2 sayfa')
    await all.uncheck()
    await expect(button(d, 'Markdown')).toBeDisabled()
    await button(d, 'Seçimi bitir').click()
    await expect(bar).toHaveCount(0)
  } finally {
    await r.end()
  }
})

test('Checklist editor and task inbox update the original page without navigation or dropped lines', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const d = r.dash,
      p = r.page
    await r.place('#price')
    await p.keyboard.insertText('Tapuyu kontrol et\nRandevu al')
    await r.find(card + '[data-state=saved]')
    await d.bringToFront()
    await button(d, 'Düzenle').click()
    await button(d, 'Listeye çevir').click()
    const input = d.getByLabel('Not metni')
    await expect(input).toHaveValue('- [ ] Tapuyu kontrol et\n- [ ] Randevu al')
    await button(d, 'Geri al').click()
    await expect(input).toHaveValue('Tapuyu kontrol et\nRandevu al')
    await button(d, 'Listeye çevir').click()
    await input.press('End')
    await input.press('Enter')
    await expect(input).toHaveValue('- [ ] Tapuyu kontrol et\n- [ ] Randevu al\n- [ ] ')
    await input.press('Enter')
    await input.press('Backspace')
    await expect(input).toHaveValue('- [ ] Tapuyu kontrol et\n- [ ] Randevu al')
    await button(d, 'Kaydet').click()
    await button(d, 'Yapılacaklar').click()
    await d.getByRole('checkbox', { name: 'Randevu al' }).click()
    await expect(d.getByRole('checkbox', { name: 'Randevu al' })).toBeChecked()
    await expect
      .poll(async () => (await r.records())[0].text)
      .toBe('- [ ] Tapuyu kontrol et\n- [x] Randevu al')
    await r.find('.task-check[data-line="1"]:checked')
    await d.screenshot({ path: shot('tasks'), animations: 'disabled' })
    await d.getByRole('checkbox', { name: 'Tapuyu kontrol et' }).click()
    await expect(d.getByText('Bekleyen işiniz yok')).toBeVisible()
    expect(r.context.pages()).toHaveLength(2)
    await p.bringToFront()
    await expect.poll(async () => (await r.info('.task-check:checked')).length).toBe(2)
    await r.click('.task-check[data-line="0"]')
    await expect(d.getByRole('checkbox', { name: 'Tapuyu kontrol et' })).not.toBeChecked()
    await expect(d.locator('article')).toHaveCount(1)
  } finally {
    await r.end()
  }
})

test('Comparison enforces 2–4 distinct sources, handles keyboard selection and narrow screens', async () => {
  const r = new Run()
  try {
    await r.start()
    const d = r.dash
    await r.place('#price')
    await r.page.keyboard.insertText('Örnek fiyat')
    await r.find(card + '[data-state=saved]')
    const initial = (await r.records())[0]
    const extra = Array.from({ length: 4 }, (_, i) => ({
      ...initial,
      id: crypto.randomUUID(),
      page: identify(home + '?n=' + i, 'Daire ' + i)!,
      text: 'Fiyat: ' + (i + 2) + ' milyon TL',
    }))
    await d.bringToFront()
    await button(d, 'Yedekleme').click()
    await d.locator('input[type=file]').setInputFiles({
      name: 'ornek.json',
      mimeType: 'application/json',
      buffer: Buffer.from(makeBackup(extra)),
    })
    await button(d, 'İçe aktar').click()
    await expect(d.locator('article')).toHaveCount(5)
    await button(d, 'Seç').click()
    const boxes = d.getByLabel('Kaydı seç', { exact: true })
    for (let i = 0; i < 5; i++) {
      await boxes.nth(i).press('Space')
      await expect(boxes.nth(i)).toBeChecked()
    }
    await expect(button(d, 'Karşılaştır')).toBeDisabled()
    await boxes.last().press('Space')
    await expect(button(d, 'Karşılaştır')).toBeEnabled()
    await d.setViewportSize({ width: 360, height: 760 })
    expect(await d.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    await button(d, 'Karşılaştır').click()
    await expect(d.locator('.ppc-source')).toHaveCount(4)
    await d.keyboard.press('Escape')
    await expect(d.locator('dialog')).toHaveCount(0)
    await d.keyboard.press('Escape')
    await expect(boxes).toHaveCount(0)
  } finally {
    await r.end()
  }
})

test('Bulk tag rejects a concurrent edit and rolls back every card before a fresh attempt', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const d = r.dash,
      p = r.page
    await r.place('#price')
    await p.keyboard.insertText('Teklif tutarını netleştir.')
    await r.find(card + '[data-state=saved]')
    await r.select('#description', 'kapalı otopark')
    await r.click('.toolbar .swatch[data-color=mint]')
    await expect.poll(() => r.marks()).toHaveLength(1)
    await d.bringToFront()
    await expect(d.locator('article')).toHaveCount(2)
    await button(d, 'Seç').click()
    await d.getByRole('checkbox', { name: 'Tüm sonuçları seç (2)' }).check()
    await button(d, 'Etiket ekle').click()
    await d.getByLabel('Etiket adı').fill('Aranacak')
    await p.bringToFront()
    await p.evaluate(() => window.scrollTo(0, 0))
    await r.find(card)
    await r.click(card + ' textarea')
    await expect.poll(async () => (await r.info(card + ' textarea'))[0]?.focus).toBe(true)
    await p.keyboard.press('Control+a')
    await p.keyboard.insertText('Görüşme tamamlandı.')
    await expect.poll(async () => (await r.records()).find((x) => x.card)?.text).toBe('Görüşme tamamlandı.')
    await d.bringToFront()
    await button(d, 'Ekle').click()
    await expect(d.locator('dialog [role=alert]')).toContainText('Hiçbir etiket eklenmedi')
    expect((await r.records()).every((x) => !x.tags.length)).toBe(true)
    await d.keyboard.press('Escape')
    await expect(d.getByText('Görüşme tamamlandı.', { exact: true })).toBeVisible()
    await button(d, 'Etiket ekle').click()
    await d.getByLabel('Etiket adı').fill('Aranacak')
    await button(d, 'Ekle').click()
    await expect(d.locator('dialog')).toHaveCount(0)
    const updated = await r.records()
    expect(updated.every((x) => x.tags.join() === 'Aranacak')).toBe(true)
    expect(updated.find((x) => x.card)?.text).toBe('Görüşme tamamlandı.')
  } finally {
    await r.end()
  }
})
