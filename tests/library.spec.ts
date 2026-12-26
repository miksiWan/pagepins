import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { Run, card, host, home, origin, shot } from './browser'
import type { Pin } from '../src/model'
import { identify } from '../src/identity'
import { makeBackup, parseBackup } from '../src/backup'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const sampleText = [
  '3,8 milyona bırakır mı? Aidatı sor.',
  'Tramer kaydını iste.',
  'Bu yaklaşımı ikinci sürümde dene.',
  'Dönüşte gün batımına yakın vapura bin.',
  'Planı cuma günü tasarım ekibiyle gözden geçir.',
  'Yürüyüş rotasına sahili ekle.',
]

function sample(i: number): Pin {
  const sites = [
    'www.sahibinden.com',
    'www.sahibinden.com',
    'chatgpt.com',
    'sehirnotlari.example',
    'tasarim.example',
    'rotalar.example',
  ]
  const titles = [
    'Moda’da balkonlu köşe daire · İstanbul',
    'Bakımlı klasik otomobil',
    'Ürün tasarımı üzerine',
    'Bir vapur yolculuğu',
    'Tasarım günlüğü',
    'Kıyı boyunca İstanbul',
  ]
  const colors = ['lemon', 'rose', 'lilac', 'sky', 'peach', 'mint'] as const
  const tags = [
    ['ev', 'Kadıköy'],
    ['otomobil'],
    ['araştırma'],
    ['seyahat'],
    ['araştırma'],
    ['seyahat', 'İstanbul'],
  ]
  const n = i % 6
  const ts = Date.now() - i * 3_600_000
  const page = identify('https://' + sites[n] + (n === 2 ? '/c/' : '/not/') + i, titles[n])!
  const quote = n === 2 ? 'Önce küçük bir deneme yap.' : n === 3 ? sampleText[n] : ''
  return {
    id: crypto.randomUUID(),
    page,
    text: n === 3 ? '' : sampleText[n],
    color: colors[n],
    card: n !== 3,
    anchor: quote
      ? {
          kind: 'text',
          quote,
          start: 0,
          end: quote.length,
          unique: true,
          prefix: '',
          suffix: '',
          target: { tag: 'p', attr: null, scope: null, classes: [], path: [] },
        }
      : { kind: 'free', x: 300, y: 420 },
    dx: 20,
    dy: 20,
    width: 240,
    height: 180,
    minimized: false,
    favorite: n === 2,
    tags: tags[n],
    deletedAt: null,
    createdAt: ts,
    updatedAt: ts,
    revision: 1,
  }
}
async function upload(d: Page, text: string) {
  await d
    .locator('input[type=file]')
    .setInputFiles({ name: 'notlar.json', mimeType: 'application/json', buffer: Buffer.from(text) })
}
async function restore(d: Page, pins: Pin[]) {
  await button(d, 'Yedekleme').click()
  await upload(d, makeBackup(pins))
  await button(d, 'İçe aktar').click()
  await expect(d.locator('dialog')).toHaveCount(0)
}

test('Dashboard filters, tags, sorting, favorite, trash, restore, edit, backup validation and round trip', async () => {
  const r = new Run()
  try {
    await r.start()
    const d = r.dash
    await d.bringToFront()
    await expect(d.getByText('İlk notunuzu bırakın')).toBeVisible()
    await d.screenshot({ path: shot('welcome') })
    await button(d, 'Nasıl çalışır?').click()
    await expect(d.locator('dialog')).toContainText('Alt+Shift+Y')
    await d.keyboard.press('Escape')
    const pins = Array.from({ length: 6 }, (_, i) => sample(i))
    const article = d.locator('article')
    const first = d.locator('article[data-id="' + pins[0].id + '"]')
    await restore(d, pins)
    await expect(article).toHaveCount(6)
    await expect(d.locator('article blockquote')).toHaveCount(2)
    await d.screenshot({ path: shot('dashboard') })
    await button(d, 'Vurgular').click()
    await expect(article).toHaveCount(2)
    await button(d, 'Tümü').click()
    await d.keyboard.press('/')
    const search = d.getByRole('searchbox')
    await expect(search).toBeFocused()
    await search.fill('İstanbul')
    await expect(article).toHaveCount(2)
    await search.fill('aidat')
    await expect(article).toHaveCount(1)
    await d.getByLabel('Tüm siteler').selectOption('www.sahibinden.com')
    await button(d, 'Limon').click()
    await button(d, 'Notlar').click()
    await expect(first).toBeVisible()
    await button(d, 'Vurgular').click()
    await expect(d.getByText('Eşleşen kayıt bulunamadı')).toBeVisible()
    await button(d, 'Filtreleri temizle').click()
    await expect(article).toHaveCount(6)
    await first.getByLabel('Favorilere ekle').click()
    await expect(first.getByLabel('Favorilerden çıkar')).toBeVisible()
    await button(d, 'Favoriler').click()
    await expect(article).toHaveCount(2)
    await first.getByLabel('Düzenle').click()
    await d.screenshot({ path: shot('edit'), animations: 'disabled' })
    await d.getByLabel('Not metni').fill('Aidat dahil mi? <script>window.test=1</script>')
    await d.getByLabel('Etiketler', { exact: true }).fill('ev, incele, ev')
    await d.locator('dialog').getByLabel('Şeftali').click()
    await button(d, 'Kaydet').click()
    await expect(first).toContainText('<script>window.test=1</script>')
    expect(await first.locator('script').count()).toBe(0)
    await search.fill('incele')
    await expect(article).toHaveCount(1)
    await first.getByLabel('Diğer işlemler').click()
    await first.getByText('Kopyala').click()
    await expect(d.getByText(/Panoya kopyalandı/)).toBeVisible()
    await first.getByLabel('Diğer işlemler').click()
    await first.getByText('Çöpe taşı').click()
    await expect(first).toHaveCount(0)
    await button(d, 'Çöp kutusu').click()
    await first.getByText('Geri yükle').click()
    await expect(first).toHaveCount(0)
    await button(d, 'Tüm notlarım').click()
    await first.getByLabel('Düzenle').click()
    await d.getByLabel('Not metni').fill('Aidat dahil mi? Cuma günü ara.')
    await button(d, 'Kaydet').click()
    await expect(first).toContainText('Cuma günü')
    await button(d, 'Bildirimi kapat').click()
    await button(d, 'Liste görünümü').click()
    await d.getByLabel('Sırala').selectOption('oldest')
    await expect(article.first()).toHaveAttribute('data-id', pins[5].id)
    await d.screenshot({ path: shot('list') })
    await button(d, 'Kart görünümü').click()
    await d.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    for (const width of [1440, 768, 360]) {
      await d.setViewportSize({ width, height: 900 })
      expect(await d.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if (width === 360) {
        await button(d, 'Menüyü aç').click()
        await expect(d.locator('dialog')).toContainText('Favoriler')
        await d.keyboard.press('Escape')
      }
      await d.screenshot({ path: shot('dashboard-dark-' + width) })
    }
    await d.setViewportSize({ width: 1440, height: 900 })
    await button(d, 'Yedekleme').click()
    const download = d.waitForEvent('download')
    await button(d, 'Yedeği indir').click()
    const file = await readFile(await (await download).path(), 'utf8')
    const exported = parseBackup(file)
    expect(exported).toHaveLength(6)
    expect(exported.find((p) => p.id === pins[0].id)?.tags).toEqual(['ev', 'incele'])
    await upload(d, file)
    await expect(d.locator('.preview')).toContainText('0 yeni kayıt')
    await upload(d, 'bad json')
    await expect(d.locator('dialog [role=alert]')).toContainText('JSON')
    const json = JSON.parse(file)
    json.pins[0].page.url = 'javascript:alert(1)'
    await upload(d, JSON.stringify(json))
    await expect(d.locator('dialog [role=alert]')).toContainText(/geçersiz/)
    await d.keyboard.press('Escape')
    await first.getByLabel('Diğer işlemler').click()
    await first.getByText('Çöpe taşı').click()
    await button(d, 'Çöp kutusu').click()
    await first.getByLabel('Kalıcı olarak sil').click()
    await d.locator('dialog').getByText('Kalıcı olarak sil', { exact: true }).click()
    await expect(first).toHaveCount(0)
    await restore(d, exported)
    expect(await r.records()).toEqual(exported)
  } finally {
    await r.end()
  }
})

test('Delayed target navigation, no normal auto-scroll, live editing, worker restart, permissionless destination', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const p = r.page,
      d = r.dash
    await p.locator('#later').waitFor()
    await r.select('#later', '17.00 sonrasında')
    await r.click('.toolbar .attach')
    await r.find(card)
    await p.keyboard.insertText('Saat 18 uygun')
    await expect.poll(async () => (await r.records())[0].text).toBe('Saat 18 uygun')
    await p.goto(origin + '/ilan/oto')
    await p.goto(home)
    await p.locator('#later').waitFor()
    expect(await p.evaluate(() => scrollY)).toBe(0)
    await d.bringToFront()
    const article = d.locator('article')
    await expect(article).toContainText('17.00 sonrasında')
    await button(d, 'Düzenle').click()
    await d.screenshot({ path: shot('edit-highlight'), animations: 'disabled' })
    await d.getByLabel('Not metni').fill('Aidatı ve randevuyu sor')
    await d.keyboard.press('Control+Enter')
    await expect(article).toContainText('Aidatı ve randevuyu sor')
    const start = r.context.waitForEvent('page')
    await button(d, 'Yerine git').click()
    const target = (r.page = await start)
    await target.waitForURL(home)
    await r.find(card)
    expect((await r.find('textarea')).value).toBe('Aidatı ve randevuyu sor')
    const late = (await target.locator('#later').boundingBox())!
    expect(Math.abs(late.y - 450)).toBeLessThan(60)
    expect(await target.evaluate(() => scrollY)).toBeGreaterThan(500)
    expect(target.url()).toBe(home)
    const paper = await r.find(card)
    // Placement must leave this compact paragraph and its trailing words clear.
    expect(
      paper.y >= late.y + late.height ||
        paper.y + paper.height <= late.y ||
        paper.x >= late.x + late.width ||
        paper.x + paper.width <= late.x,
    ).toBe(true)
    await target.screenshot({ path: shot('jump') })
    const cdp = await r.context.newCDPSession(d)
    await cdp.send('ServiceWorker.enable')
    const workerEpoch = await r.worker.evaluate(() => performance.timeOrigin)
    await cdp.send('ServiceWorker.stopAllWorkers')
    await target.waitForTimeout(350)
    await r.click('textarea')
    await target.keyboard.press('Control+a')
    await target.keyboard.insertText('Worker yeniden başladı')
    await expect.poll(async () => (await r.records())[0].text).toBe('Worker yeniden başladı')
    await expect(article).toContainText('Worker yeniden başladı')
    expect(await r.worker.evaluate(() => performance.timeOrigin)).toBeGreaterThan(workerEpoch)
    await d.bringToFront()
    await d.evaluate(() => chrome.permissions.remove({ origins: ['http://127.0.0.1/*'] }))
    await expect(target.locator(host)).toHaveCount(0)
    await article.locator('p').click()
    const load = r.context.waitForEvent('page')
    await button(d, 'Bir kez aç').click()
    const once = (r.page = await load)
    await once.waitForURL(home)
    await expect(once.locator(host)).toHaveCount(0)
    await r.openPopup()
    await r.find(card)
    expect(await once.evaluate(() => scrollY)).toBeGreaterThan(500)
  } finally {
    await r.end()
  }
})

test('Large library import, Turkish search and long-chat restoration timing', async () => {
  const r = new Run()
  try {
    await r.start()
    await r.auto()
    const d = r.dash
    const pins = Array.from({ length: 1200 }, (_, i) => sample(i))
    pins[956].text = 'Yalnız burada bulunan sözcük İĞDE'
    await d.bringToFront()
    const start = performance.now()
    await restore(d, pins)
    await expect(d.locator('.title-row .total')).toHaveText('1200')
    const imported = performance.now()
    await d.getByRole('searchbox').fill('igde')
    await expect(d.locator('article')).toHaveCount(1)
    await expect(d.locator('article')).toHaveAttribute('data-id', pins[956].id)
    const searched = performance.now()
    const p = r.page
    await p.bringToFront()
    await p.goto(origin + '/c/uzun?long=1')
    expect(await p.locator('article').count()).toBeGreaterThan(650)
    await r.select('[data-message-id=reply-second] .answer', 'Önce küçük bir deneme yap.')
    await r.click('.toolbar .swatch[data-color=mint]')
    await expect.poll(() => r.marks()).toHaveLength(1)
    const begin = performance.now()
    await p.reload()
    await p.waitForFunction(() => [...CSS.highlights.keys()].some((name) => name.startsWith('pagepins-')))
    const restored = performance.now()
    expect((await r.marks())[0].message).toBe('reply-second')
    await p.locator('[data-message-id=reply-second]').evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await p.screenshot({ path: shot('long-chat') })
    console.log(
      'PERF',
      JSON.stringify({
        records: pins.length,
        importMs: Math.round(imported - start),
        searchMs: Math.round(searched - imported),
        chatMessages: await p.locator('article').count(),
        reloadToHighlightMs: Math.round(restored - begin),
      }),
    )
  } finally {
    await r.end()
  }
})
