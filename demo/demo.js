const main = document.querySelector('main')
const path = location.pathname
if (path.startsWith('/c/')) {
  document.body.className = 'chat'
  main.innerHTML =
    '<div class="controls"><button id="one">Sohbet 1</button><button id="two">Sohbet 2</button><button id="late">Yanıtı yenile</button></div><div id="stream"></div><textarea id="composer" placeholder="Bir mesaj yazın…" aria-label="Mesaj"></textarea>'
  const stream = document.querySelector('#stream')
  function render() {
    const second = location.pathname === '/c/iki'
    const long = location.search.includes('long')
    document.title = second ? 'Hafta sonu planı' : 'Bir uygulama tasarlamak'
    stream.replaceChildren()
    const article = (id, request, text) => {
      const node = document.createElement('article')
      node.dataset.messageId = id
      node.innerHTML =
        '<p class="ask">' + request + '</p><small>Asistan</small><p class="answer">' + text + '</p>'
      stream.append(node)
    }
    for (let i = 0; i < (long ? 650 : 2); i++)
      article(
        'intro-' + i + '-m',
        'Nasıl başlamalıyım?',
        'İlk olarak ihtiyacını belirle. Birlikte ihtiyacına göre sade bir iş akışı kuralım. ' + i,
      )
    article('reply-first', 'İlk adım ne olsun?', 'Önce küçük bir deneme yap. Sonra ayrıntılara geç.')
    article('reply-second', 'Peki uygulamada?', 'Önce küçük bir deneme yap. Sonra ayrıntılara geç.')
    article(
      'reply-third',
      'Bir önerin var mı?',
      'İstanbul’da bir gün ☀️ için <strong>rotanı</strong> belirle. 🏡 <span id="live"></span>',
    )
    stream.lastElementChild.insertAdjacentHTML(
      'beforeend',
      '<pre><code>const renk = "limon";\nconsole.log(renk);</code></pre>',
    )
    for (let i = 0; i < 6; i++)
      article(
        'end-' + i,
        'Sonraki adım nedir?',
        'Bir not bırakabilir, sonrasında kaldığın yerden devam edebilirsin.',
      )
    stream.scrollTop = 0
  }
  function route(id) {
    history.pushState(null, '', '/c/' + id)
    render()
  }
  document.querySelector('#one').onclick = () => route('bir')
  document.querySelector('#two').onclick = () => route('iki')
  document.querySelector('#late').onclick = () => {
    const el = stream.querySelector('[data-message-id=reply-second]')
    const next = el.nextElementSibling
    el.remove()
    setTimeout(() => {
      if (next.isConnected) next.before(el.cloneNode(true))
    }, 800)
  }
  window.addEventListener('popstate', render)
  render()
} else if (path === '/yazi') {
  document.title = 'Akşam okuması'
  document.body.className = 'dark'
  main.innerHTML =
    '<h1>Kentin kıyısında</h1><p id="prose">Şehrin içinde, denizin tam kıyısında bir park var. Gün batımında ışık, eski vapurların camlarından yansır. <b>İstanbul</b> o saatte usulca yavaşlar.</p><p id="rich" contenteditable="true">Burada metin düzenleyin.</p><input type="password" placeholder="Parola"><p><a id="ordinary" href="/ilan/ev">Konut ilanını aç</a></p>'
  const range = new Range()
  range.selectNodeContents(main.querySelector('h1'))
  CSS.highlights.set('site-owned', new Highlight(range))
} else {
  const car = path === '/ilan/oto'
  const alternative = path === '/ilan/ev-2'
  const title = alternative
    ? 'Yeldeğirmeni’nde teraslı daire'
    : car
      ? 'İlk sahibinden, bakımlı klasik otomobil'
      : 'Moda’da ferah, balkonlu köşe daire'
  document.title = title + ' · İstanbul'
  main.innerHTML = `
  <div class="meta">${car ? 'Vasıta  /  Otomobil' : 'Emlak  /  Satılık  /  Daire'}  /  İstanbul</div>
  <h1>${title}</h1>
  <span class="meta">Kadıköy, İstanbul  ·  İlan no. ${alternative ? '343620' : car ? '342152' : '343517'}</span>
  <div id="extra"></div>
  <div class="grid">
    <img id="photo" src="/${car ? 'araba' : 'ev'}.svg" alt="${car ? 'Otomobil' : 'Binanın dış cephesi'}">
    <aside>
      <span id="price">${alternative ? '3.790.000' : car ? '870.000' : '3.950.000'} TL</span>
      <dl>${(car
        ? [
            ['Model yılı', '1974'],
            ['Kilometre', '122.500'],
            ['Yakıt', 'Benzin'],
            ['Vites', 'Manuel'],
            ['Renk', 'Kırmızı'],
          ]
        : [
            ['Net alan', alternative ? '92 m²' : '103 m²'],
            ['Oda sayısı', '3 + 1'],
            ['Bulunduğu kat', '3. kat'],
            ['Isıtma', 'Kombi'],
            ['Aidat', alternative ? '950 TL' : '1.650 TL'],
          ]
      )
        .map(([k, v]) => '<dt>' + k + '</dt><dd>' + v + '</dd>')
        .join('')}</dl>
    </aside>
  </div>
  <h2>İlan açıklaması</h2>
  <p id="description">${alternative ? 'Sessiz bir ara sokakta, geniş teraslı daire. Metroya yürüyerek üç dakika.' : car ? 'Bakımlar düzenli olarak yapıldı. Orijinal döşemeleri korunmuştur.' : 'Güneş alan geniş odalar, <strong>kapalı</strong> <em>otopark</em> ve ortak bahçe. Sahile yürüyerek beş dakika mesafededir.'}</p>
  <div class="controls"><button id="shift">Üste içerik ekle</button><button id="change">Fiyatı değiştir</button><a href="#details">Ayrıntılara git ↓</a>${car ? '' : alternative ? '<a href="/ilan/ev">Moda’daki daire →</a>' : '<a href="/ilan/ev-2">Yeldeğirmeni’ndeki daire →</a>'}</div>
  <section id="details"><h2>Ek bilgiler</h2><div id="delayed"></div></section>`
  document.querySelector('#shift').onclick = () => {
    const el = document.querySelector('#extra')
    el.classList.toggle('visible')
    el.textContent = el.classList.contains('visible') ? 'Sonradan yüklenen içerik' : ''
  }
  document.querySelector('#change').onclick = () =>
    (document.querySelector('#price').textContent = alternative
      ? '3.690.000 TL'
      : car
        ? '835.000 TL'
        : '3.890.000 TL')
  setTimeout(
    () =>
      (document.querySelector('#delayed').innerHTML =
        '<p id="later">Hafta içi 17.00 sonrasında randevu alınabilir.</p>'),
    900,
  )
}
