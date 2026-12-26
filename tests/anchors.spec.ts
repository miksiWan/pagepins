import { buildSync } from 'esbuild'
import { test, expect } from '@playwright/test'

declare const Anchors: typeof import('../src/anchors')

const browserModule = buildSync({
  entryPoints: ['src/anchors.ts'],
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'Anchors',
}).outputFiles[0].text

// Exercise the actual TS module against Chromium ranges, font layout and scroll
// geometry, independently of the complete extension integration tests.
test.beforeEach(async ({ page }) => {
  await page.addScriptTag({ content: browserModule })
})

test('İç içe metin, emoji, Türkçe ve NBSP biçim değişiminde korunur', async ({ page }) => {
  const actual = await page.evaluate(() => {
    document.body.innerHTML =
      '<p id="desc">Evde   <strong>🗝️ ka</strong><i>palı</i>&nbsp;\n <b>otopark</b> var.</p>'
    const p = document.querySelector('p')!
    const range = document.createRange()
    range.setStart(p.querySelector('strong')!.firstChild!, 0)
    range.setEnd(p.querySelector('b')!.firstChild!, 7)
    const anchor = Anchors.captureText(range)!
    p.innerHTML = 'Yeni <em>özellik:</em> 🗝️ kapalı <span>oto</span>park var.'
    Anchors.invalidateAnchors()
    const resolved = Anchors.resolveAnchor(JSON.parse(JSON.stringify(anchor)))!
    return {
      quote: anchor.quote,
      prefix: anchor.prefix,
      suffix: anchor.suffix,
      valid: Anchors.isAnchor(anchor),
      text: resolved.range!.toString(),
      height: resolved.rect().height,
    }
  })
  expect(actual).toMatchObject({
    quote: '🗝️ kapalı otopark',
    prefix: 'Evde ',
    suffix: ' var.',
    valid: true,
    text: '🗝️ kapalı otopark',
  })
  expect(actual.height).toBeGreaterThan(0)
})

test('Tüm olası satır içi aralıklar düğüm ve boşluk sınırlarında geri çevrilebilir', async ({ page }) => {
  const errors = await page.evaluate(() => {
    document.body.innerHTML =
      '<article id="a">  İ <i>ki</i>    <u>  üç  </u>\n  dört<span>&nbsp;</span>beş</article>'
    const tree = document.createTreeWalker(document.querySelector('article')!, NodeFilter.SHOW_TEXT)
    const points: [Node, number][] = []
    for (let n = tree.nextNode(); n; n = tree.nextNode()) {
      for (let i = 0; i <= n.nodeValue!.length; i++) points.push([n, i])
    }
    const errors = []
    const normalize = (s: string) => s.trim().replace(/\s+/gu, ' ')
    for (let i = 0; i < points.length; i++)
      for (let j = i; j < points.length; j++) {
        const range = document.createRange()
        range.setStart(...points[i])
        range.setEnd(...points[j])
        const expected = normalize(range.toString())
        const a = Anchors.captureText(range)
        const restored = a && Anchors.resolveAnchor(a)
        if ((a?.quote ?? '') !== expected || normalize(restored?.range?.toString() ?? '') !== expected) {
          errors.push({ i, j, expected, quote: a?.quote, restored: restored?.range?.toString() })
        }
      }
    return errors.slice(0, 10)
  })
  expect(errors).toEqual([])
})

test('Paragraflar, kod satırları ve satır sonları arasında seçim', async ({ page }) => {
  expect(
    await page.evaluate(() => {
      document.body.innerHTML =
        '<article><p>Satır<br>sonu</p><pre><code>a();\n  b();</code></pre><p>İkinci paragraf</p></article>'
      const el = document.querySelector('article')!
      const range = document.createRange()
      range.selectNodeContents(el)
      const a = Anchors.captureText(range)!
      el.innerHTML = '<p>Satır sonu a();</p><p>b(); İkinci <em>paragraf</em></p>'
      Anchors.invalidateAnchors()
      const b = Anchors.captureText(Anchors.resolveAnchor(a)!.range!)!
      return [a.quote, b.quote]
    }),
  ).toEqual(Array(2).fill('Satır sonu a(); b(); İkinci paragraf'))
})

test('Aynı cümle başka mesajda görünse bile mesaj kimliği değiştirilemez', async ({ page }) => {
  expect(
    await page.evaluate(() => {
      const message = (id: string) => '<section data-message-id="' + id + '"><p>Ortak içerik</p></section>'
      document.body.innerHTML = message('turn-a') + message('turn-b')
      const range = document.createRange()
      range.selectNodeContents(document.querySelectorAll('p')[1])
      const a = Anchors.captureText(range)!
      function binding(html: string) {
        document.body.innerHTML = html
        Anchors.invalidateAnchors()
        return Anchors.resolveAnchor(a)?.element.closest('section')?.dataset.messageId ?? null
      }
      return [
        binding(message('turn-b') + message('turn-a')),
        binding(message('turn-a')),
        binding(message('turn-b') + message('turn-b')),
        binding(message('turn-a') + message('turn-b')),
      ]
    }),
  ).toEqual(['turn-b', null, null, 'turn-b'])
})

test('Bağlamla ayrıştırılan tekrarlar, gerçek belirsizlik ve kayıp içerik', async ({ page }) => {
  expect(
    await page.evaluate(() => {
      const a = '<p>Fiyat bilgisi için <span>ara</span>, ilan kapanıyor.</p>'
      const b = '<p>İletişim numarası değişti, <span>ara</span> ve teyit et.</p>'
      document.body.innerHTML = a + b
      const range = document.createRange()
      range.selectNodeContents(document.querySelectorAll('span')[1])
      const anchor = Anchors.captureText(range)!
      document.body.innerHTML = '<p>Yeni bölüm</p>' + b + a
      Anchors.invalidateAnchors()
      const right = Anchors.resolveAnchor(anchor)?.element.closest('p')?.textContent
      const paragraph =
        '<p>' + 'Merhaba '.repeat(12) + '<span>asıl alıntı</span>' + ' Sonuç'.repeat(20) + '</p>'
      document.body.innerHTML = paragraph
      Anchors.invalidateAnchors()
      range.selectNodeContents(document.querySelector('span')!)
      const second = Anchors.captureText(range)!
      document.body.insertAdjacentHTML('beforeend', paragraph)
      Anchors.invalidateAnchors()
      const ambiguous = Anchors.resolveAnchor(second)
      document.body.textContent = 'İçerik kaldırıldı'
      Anchors.invalidateAnchors()
      return [right, ambiguous, Anchors.resolveAnchor(second)]
    }),
  ).toEqual(['İletişim numarası değişti, ara ve teyit et.', null, null])
})

test('Değişen sayının parçası eşleştirilmez', async ({ page }) => {
  expect(
    await page.evaluate(() => {
      document.body.innerHTML = '<p id="price">Fiyat <b>3,8</b> milyon</p>'
      const range = document.createRange()
      range.selectNodeContents(document.querySelector('b')!)
      const anchor = Anchors.captureText(range)!
      return ['13,8', '3,80', '3,9', '3,8'].map((value) => {
        document.querySelector('b')!.textContent = value
        Anchors.invalidateAnchors()
        return Anchors.resolveAnchor(anchor)?.range?.toString() ?? null
      })
    }),
  ).toEqual([null, null, null, '3,8'])
})

test('Düzenleyici içeriği, gizli alanlar ve PagePins arayüzü yakalanmaz', async ({ page }) => {
  const result = await page.evaluate(() => {
    document.body.innerHTML =
      '<p>Başlık</p><input type="password" value="gizli"><div contenteditable><b>gizli</b></div>' +
      '<textarea>gizli</textarea><div role="textbox">gizli</div><span data-pagepins-host>gizli</span>' +
      '<div aria-hidden="true">gizli</div><p>Son</p>'
    const range = document.createRange()
    const ignored = ['b', 'textarea', '[role]', 'span', '[aria-hidden]'].map((selector) => {
      range.selectNodeContents(document.querySelector(selector)!)
      return Anchors.captureText(range) === null
    })
    range.selectNodeContents(document.body)
    const across = Anchors.captureText(range) === null
    range.selectNodeContents(document.querySelector('p')!)
    const clean = !JSON.stringify(Anchors.captureText(range)).includes('gizli')
    return [...ignored, across, clean, Anchors.isEditable(document.querySelector('input'))]
  })
  expect(result).toEqual(Array(8).fill(true))
})

test('Fotoğraf ve değişen fiyat noktaları iç kaydırma ve dar ekranda öğeyi izler', async ({ page }) => {
  await page.evaluate(() => {
    document.body.innerHTML =
      '<main style="height:380px;overflow:auto"><aside style="height:160px"></aside>' +
      '<div class="price" style="width:80%;padding:15px">3.800.000 TL</div>' +
      '<img id="hero" alt="Fotoğraf" style="display:block;width:100%;height:240px">' +
      '<footer style="height:1200px"></footer></main>'
  })
  const anchors = await page.evaluate(() =>
    ['.price', '#hero'].map((selector) => {
      const el = document.querySelector(selector)!
      const rect = el.getBoundingClientRect()
      return Anchors.capturePoint(el, rect.left + rect.width * 0.72, rect.top + rect.height * 0.4)
    }),
  )
  await page.setViewportSize({ width: 360, height: 700 })
  const errors = await page.evaluate((anchors) => {
    document.querySelector('aside')!.style.height = '380px'
    document.querySelector('.price')!.textContent = '4.200.000 TL'
    document.querySelector('main')!.scrollTop = 320
    Anchors.invalidateAnchors()
    return anchors.map((a, i) => {
      const result = Anchors.resolveAnchor(a)!
      const box = result.rect()
      const rect = document.querySelector(i ? '#hero' : '.price')!.getBoundingClientRect()
      return [
        Anchors.isAnchor(a),
        a.kind,
        Math.abs(box.left - rect.left - rect.width * 0.72) < 0.001,
        Math.abs(box.top - rect.top - rect.height * 0.4) < 0.001,
      ]
    })
  }, anchors)
  expect(errors).toEqual([
    [true, 'point', true, true],
    [true, 'point', true, true],
  ])
})

test('Serbest nokta belge koordinatlarını kullanır, kayıp hedef rastgele taşınmaz', async ({ page }) => {
  expect(
    await page.evaluate(() => {
      document.body.innerHTML = '<section style="height:2000px"><h3 id="price">100</h3></section>'
      const point = Anchors.capturePoint(document.querySelector('h3')!, 24, 23)
      window.scrollTo(0, 300)
      const free = Anchors.capturePoint(document.body, 240, 430)
      const resolved = Anchors.resolveAnchor(free)!
      window.scrollTo(0, 500)
      document.querySelector('h3')!.remove()
      Anchors.invalidateAnchors()
      return [point.kind, free, resolved.rect().top, Anchors.resolveAnchor(point)]
    }),
  ).toEqual(['point', { kind: 'free', x: 240, y: 730 }, 230, null])
})

test('İçe aktarmada seçici, uzun alıntı, fazladan alan ve geçersiz sayılar reddedilir', async ({ page }) => {
  expect(
    await page.evaluate(() => {
      document.body.innerHTML = '<p id="a">Gerçek not</p>'
      const range = document.createRange()
      range.selectNodeContents(document.querySelector('p')!)
      const anchor = Anchors.captureText(range)!
      return [
        anchor,
        null,
        [],
        { ...anchor, end: 999 },
        { ...anchor, quote: 'a'.repeat(12001) },
        { ...anchor, target: { ...anchor.target, attr: { key: 'id', value: '"] *[x="' } } },
        { ...anchor, target: { ...anchor.target, tag: 'div, input' } },
        { ...anchor, extra: '<script>' },
        { kind: 'free', x: Infinity, y: NaN },
      ].map(Anchors.isAnchor)
    }),
  ).toEqual([true, false, false, false, false, false, false, false, false])
})

test('Aynı sınıf ve test kimliği taşıyan kartın silinmesi diğer kartı hedef yapmaz', async ({ page }) => {
  expect(
    await page.evaluate(() => {
      const item = (value: number) =>
        '<p class="price" data-testid="price">Toplam: ' + value + ' TL <strong>aidat dahil</strong></p>'
      document.body.innerHTML = item(1500) + item(8300)
      const p = document.querySelector('p')!
      const point = Anchors.capturePoint(p, 32, 20)
      const range = document.createRange()
      range.selectNodeContents(p.querySelector('strong')!)
      const text = Anchors.captureText(range)!
      const initial = Anchors.resolveAnchor(text)?.element.closest('p')?.textContent
      p.remove()
      Anchors.invalidateAnchors()
      return [point.kind, initial, Anchors.resolveAnchor(point), Anchors.resolveAnchor(text)]
    }),
  ).toEqual(['point', 'Toplam: 1500 TL aidat dahil', null, null])
})

test('Uzun akışta ilgisiz metinler taranmaz, değişen hedef tekrar değerlendirilir', async ({ page }) => {
  const result = await page.evaluate(() => {
    const frag = document.createDocumentFragment()
    const messages: HTMLElement[] = []
    for (let i = 0; i < 1200; i++) {
      const message = document.createElement('article')
      message.dataset.messageId = 'unique-' + i
      const p = document.createElement('p')
      p.textContent = 'Tekrarlanan paragraf. '.repeat(20) + 'İstanbul için örnek yanıt ' + i
      message.append(p)
      messages.push(message)
      frag.append(message)
    }
    document.body.append(frag)
    // Count text accesses on a synthetic, unrelated message in this isolated document.
    let reads = 0
    const other = messages[400].firstChild!.firstChild as Text
    const data = other.data
    Object.defineProperty(other, 'data', {
      get: () => {
        reads++
        return data
      },
    })
    const range = document.createRange()
    const source = messages[999].firstChild!.firstChild as Text
    range.setStart(source, source.length - 3)
    range.setEnd(source, source.length)
    const a = Anchors.captureText(range)!
    const observer = new MutationObserver(() => {})
    observer.observe(document.body, { characterData: true, subtree: true, childList: true })
    const resolve = () => {
      Anchors.invalidateAnchors(observer.takeRecords())
      return Anchors.resolveAnchor(a)?.range?.toString() ?? null
    }
    let correct = 0
    for (let i = 0; i < 25; i++) {
      messages[1199].firstChild!.textContent += '…'
      if (resolve() === '999') correct++
    }
    const original = source.data
    source.data = 'Yanıt yeniden oluşturuluyor…'
    const missing = resolve()
    source.data = original
    const restored = resolve()
    observer.disconnect()
    return { reads, correct, missing, restored }
  })
  expect(result).toEqual({ reads: 0, correct: 25, missing: null, restored: '999' })
})

test('Ekrandan uzak, çizimi ertelenmiş öğeye metin aralığıyla erişilir', async ({ page }) => {
  const result = await page.evaluate(async () => {
    document.body.innerHTML =
      '<div style="height:14000px"></div>' +
      '<article id="later" style="content-visibility:auto;contain-intrinsic-size:auto 100px"><p>Geç gelen içerik</p></article>'
    const range = document.createRange()
    range.selectNodeContents(document.querySelector('p')!)
    const anchor = Anchors.captureText(range)!
    await new Promise(requestAnimationFrame)
    const resolved = Anchors.resolveAnchor(anchor)!
    const distant = resolved.rect().top > innerHeight
    resolved.element.scrollIntoView({ block: 'center' })
    await new Promise(requestAnimationFrame)
    const visible = resolved.rect().top < innerHeight && resolved.rect().bottom > 0
    return [distant, visible, resolved.range?.toString()]
  })
  expect(result).toEqual([true, true, 'Geç gelen içerik'])
})

test('Tek kalan kısa alıntı tüm bağlam değişmişse başka paragrafa taşınmaz', async ({ page }) => {
  const result = await page.evaluate(() => {
    document.body.innerHTML = '<p>Bu ev için <b>3.800</b> TL aidat ödeniyor.</p>'
    const range = new Range()
    range.selectNodeContents(document.querySelector('b')!)
    const anchor = Anchors.captureText(range)!
    document.body.innerHTML = '<p>Kullanılan malzeme toplam <i>3.800</i> kilogram.</p>'
    Anchors.invalidateAnchors()
    return Anchors.resolveAnchor(anchor)
  })
  expect(result).toBeNull()
})
