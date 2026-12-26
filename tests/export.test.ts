import assert from 'node:assert/strict'
import { test } from 'node:test'
import { comparisonRows, groupByPage, markdown } from '../src/export'
import { identify } from '../src/identity'
import type { Pin } from '../src/model'

function pin(id: string, pageNumber: number, text: string, quote = ''): Pin {
  return {
    id,
    page: identify('https://ev.example/ilan/' + pageNumber, 'Daire ' + pageNumber)!,
    anchor: quote
      ? {
          kind: 'text',
          quote,
          start: 0,
          end: quote.length,
          prefix: 'Özel bağlam',
          suffix: 'Sonraki cümle',
          unique: true,
          target: { attr: null, scope: null, path: [], classes: [], tag: 'p' },
        }
      : { kind: 'free', x: 1, y: 2 },
    text,
    card: Boolean(text),
    color: 'mint',
    dx: 0,
    dy: 0,
    width: 265,
    height: 189,
    favorite: false,
    minimized: false,
    tags: [],
    revision: 1,
    createdAt: 1000,
    updatedAt: 2000,
    deletedAt: null,
  }
}

test('Sütunlar seçildiği sırada kalır, aynı sayfadaki kayıtlar tarih ve kimliğe göre sıralanır', () => {
  const latest = { ...pin('z', 2, 'Son not'), createdAt: 1001 }
  const pins = [latest, pin('b', 2, 'İkinci'), pin('c', 1, 'Başka'), pin('a', 2, 'İlk')]
  const before = structuredClone(pins)
  const groups = groupByPage(pins)
  assert.deepEqual(
    groups.map((g) => g.pins.map((p) => p.id)),
    [['a', 'b', 'z'], ['c']],
  )
  assert.deepEqual(pins, before)
  const file = markdown(pins)
  assert.equal(file.match(/^## /gm)?.length, 2)
  assert.ok(file.indexOf('Daire 2') < file.indexOf('Daire 1'))
  assert.ok(file.indexOf('İlk') < file.indexOf('İkinci'))
  assert.ok(file.indexOf('İkinci') < file.indexOf('Son not'))
  assert.equal(file, markdown([pins[1], pins[3], latest, pins[2]]))
})

test('Aynı ilan kimliğini taşıyan iki farklı bağlantı tek kaynağa dönüşür', () => {
  const a = pin('a', 1, 'Önce')
  const b = pin('b', 2, 'Sonra')
  a.page = identify('https://www.sahibinden.com/ilan/eski-123456789/detay', 'Eski')!
  b.page = identify('https://www.sahibinden.com/ilan/yeni-123456789/detay', 'Yeni')!
  const pages = groupByPage([b, a])
  assert.equal(pages.length, 1)
  assert.equal(pages[0].page.title, 'Yeni')
  assert.ok(markdown([b, a]).includes('yeni-123456789/detay'))
})

test('Türkçe ölçütler tüm sayfalarda hizalanır, aynı değerin tekrarları birleştirilir', () => {
  const rows = comparisonRows(
    groupByPage([
      pin('a', 1, 'Fiyat: 3,9 milyon TL\r\nAidat: 850 TL\nIsıtma: Kombi\nİlçe: Ataşehir'),
      pin('b', 1, 'FİYAT: 3,9 milyon TL\nAidat: 900 TL'),
      pin('c', 2, 'FIYAT: 4 milyon TL\naidat: 900 TL\naidat: 850 tl\nısıtma : KOMBİ\nKat: 6'),
    ]),
  )
  assert.deepEqual(rows, [
    { label: 'Fiyat', values: [['3,9 milyon TL'], ['4 milyon TL']], different: true },
    {
      label: 'Aidat',
      values: [
        ['850 TL', '900 TL'],
        ['900 TL', '850 tl'],
      ],
      different: false,
    },
    { label: 'Isıtma', values: [['Kombi'], ['KOMBİ']], different: false },
    { label: 'İlçe', values: [['Ataşehir'], []], different: true },
    { label: 'Kat', values: [[], ['6']], different: true },
  ])
})

test('Alıntı, başlık, görev, saat ve adreslerden otomatik ölçüt türetilmez', () => {
  const p = pin(
    'a',
    1,
    'https://örnek.test/ev\n- [ ] Aidat: sor\n15:45\nNot:   \nAlan (m²): 112 net',
    'Fiyat: 9 milyon',
  )
  p.page.title = 'Oda: 3+1'
  p.tags = ['Kat: 4']
  const other = pin('b', 2, 'Randevu: Cuma 18:30')
  assert.deepEqual(comparisonRows(groupByPage([p, other])), [
    { label: 'Alan (m²)', values: [['112 net'], []], different: true },
    { label: 'Randevu', values: [[], ['Cuma 18:30']], different: true },
  ])
})

test('Markdown, seçilen notları, alıntıları, etiketleri ve görev durumlarını korur', () => {
  const p = pin(
    'a',
    1,
    'İlk izlenim\r\n- [ ] Aidatı sor\r\n- [X] Tapuya bak\r\nCuma görüş.',
    'Kapalı otopark',
  )
  p.tags = ['ev', 'İstanbul']
  const file = markdown([p, pin('b', 1, '', 'İkinci alıntı')])
  assert.ok(file.includes('## Daire 1\n\n[ev.example](<https://ev.example/ilan/1>)'))
  assert.ok(file.includes('> Kapalı otopark'))
  assert.ok(file.includes('İlk izlenim\n\n- [ ] Aidatı sor\n- [x] Tapuya bak\n\nCuma görüş.'))
  assert.ok(file.includes('**Etiketler** · ev · İstanbul'))
  assert.ok(file.includes('> İkinci alıntı'))
  assert.doesNotMatch(file, /Özel bağlam|Sonraki cümle|revision|createdAt/)
  assert.equal(markdown([]), '# PagePins\n')
})

test('Dışa aktarmada başlık, alıntı, görev ve etiketler HTML veya Markdown bağlantısı üretemez', () => {
  const p = pin(
    'a',
    1,
    '<script>metin</script>\n- [ ] [öğe](javascript:örnek)\n![resim](https://art.example/a)\n---',
    'Alıntı\n# Başlık\n[bağlantı](data:text/html,örnek)',
  )
  p.tags = ['<img>', '[etiket](mailto:adres)']
  p.page = identify('https://ev.example/ev(a)[b]?p=a&k=1', 'Başlık\n## Uydurma <b>başlık</b>')!
  const file = markdown([p])
  assert.equal(file.match(/^## /gm)?.length, 1)
  assert.equal(file.match(/\]\(/g)?.length, 1)
  assert.ok(file.includes('https://ev.example/ev%28a%29%5Bb%5D?p=a&amp;k=1'))
  assert.ok(file.includes('&lt;script&gt;metin&lt;/script&gt;'))
  assert.ok(file.includes('- [ ] \\[öğe\\]'))
  assert.doesNotMatch(file, /<script|<img|<b>|javascript:|data:|mailto:|https:\/\/art|^---$/gim)
})

test('Geçersiz protokoller, hassas bağlantılar ve kaynak kimliği uyuşmazlığı dışa aktarılmaz', () => {
  for (const url of [
    'javascript:örnek',
    'file:///özel',
    'https://ev.example/?access_token=test',
    'https://b.example/ilan',
  ]) {
    const p = pin('a', 1, 'Not kaybolmasın')
    p.page.url = url
    const file = markdown([p])
    assert.equal(file.includes(url), false)
    assert.equal(file.includes(']('), false)
    assert.ok(file.includes('Not kaybolmasın'))
  }
})
