# PagePins 2.0

Web sayfasında bir fiyatın, fotoğrafın ya da paragrafın yanına not bırakın. Bir cümleyi seçip altı renkten biriyle vurgulayın. Araç çubuğundaki **Tüm notlarım** ile kayıtlarınızı arayın ve **Yerine git** ile kaynağı açın.

[Kurulum ve bir dakikalık deneme](SABAH.md) · [Gizlilik](docs/GIZLILIK.md) · [Mimari](docs/MIMARI.md) · [Test raporu](reports/v2.0.0/README.md)

## 2.0 ile gelenler

[İki örnek ilanla yeni özellikleri deneyin](docs/YENILIKLER.md). Panoda **Seç** ile farklı sitelerden not toplayın, ortak etiket ekleyin ve iki ila dört sayfayı yan yana karşılaştırın. Satır başına bir `Ölçüt: değer` çifti yazarak kendi tablonuzu oluşturun. Görevler için kartı listeye çevirin. Seçtiğiniz notları kaynaklarıyla birlikte Markdown olarak indirebilirsiniz.

![İki ilanı karşılaştırma](reports/v2.0.0/screenshots/compare.png)

## Kurulum

Masaüstünde Chrome 120 veya üzeri gerekir. `chrome://extensions` sayfasında **Geliştirici modu**nu açın. **Paketlenmemiş öğe yükle** ile [dist](dist/) klasörünü seçin. Başka bilgisayara taşımak için [ZIP dosyasını](release/pagepins-v2.0.0.zip) çıkarın ve kökünde `manifest.json` olan klasörü seçin. Çalışma anında Node.js, sunucu veya hesap gerekmez.

**1.0 kuruluysa** önce JSON yedeği alın. Aynı klasörü koruyup Chrome uzantı kartından **Yeniden yükle** seçeneğini kullanın. Web sayfalarını yenileyin.

**Otomatik geri yükleme için** ilgili sayfada PagePins’i açın ve **Bu sitede otomatik göster** iznini verin. Geçici erişimde sonraki ziyarette araç çubuğundan PagePins’i açmanız gerekir. Erişim şekli hangi sekmede çalışacağını belirler. Kaydedilen içerik iki durumda da aynı yerel arşivde kalır.

## Kullanım

| İşlem | Nasıl yapılır |
| --- | --- |
| Menüyü aç | PagePins simgesi veya `Ctrl+Shift+Y` |
| Not bırak | **Not bırak** veya `Alt+Shift+Y` ile yerleştirmeyi başlatın. Hedefe tıklayın ya da oklarla ilerleyip Enter’a basın. Esc iptal eder. |
| Sayfada serbest konum | Yerleştirme sırasında Shift ile tıklayın. Bu konum belge koordinatlarını izler. |
| Vurgula | Erişim açıkken metni seçin. Renge tıklayın veya **Not ekle** deyin. Tab ile renk seçeneklerine geçebilirsiniz. |
| Vurguyu değiştir | Vurguyu tıklayın. Renk, not ve çöp kutusu araçları açılır. Çakışan vurgularda sıra düğmesini kullanın. |
| Taşı ve boyutlandır | Üstteki tutamacı veya katlanmış alt köşeyi sürükleyin. Odaktayken ok tuşlarını, hassas ayar için Shift ile okları kullanabilirsiniz. |
| Kartı küçült | Eksi düğmesine basın. Renkli işarete tıklayarak açın. |
| Kontrol listesi | Karttaki liste simgesine basın. İşaretlediğiniz maddeler sayfa ve pano arasında güncellenir. |
| Araştırma | **Seç → Karşılaştır**, **Etiket ekle** veya **Markdown** komutunu kullanın. |
| Sunum modu | Tüm sekmeler için `Alt+Shift+J` veya araç çubuğundaki **Sunum modu**. Tarayıcı yeniden başlayınca kapanır. |
| Gizle | **Bu sayfada göster** veya `Alt+Shift+H`. Tercih aynı sayfadaki sekmelere uygulanır ve tekrar açana kadar korunur. |
| Ara ve düzenle | Panoda `/` ile arayın. Site, etiket, tür ve renk filtreleri birlikte çalışır. Kalem ile metni ve etiketleri değiştirin. `Ctrl+Enter` kaydeder. |
| Yeniden bağla | Kartın **Diğer işlemler → Yeniden bağla** menüsünden sayfayı açın. Yeni noktayı tıklayın ya da yeni metni seçip onaylayın. |
| Sil ve geri al | Çöp kutusuna taşıyın. **Geri al** veya **Çöp kutusu → Geri yükle** ile kurtarın. Kalıcı silme ayrıca onay ister. |

Kısayollar tarayıcı ve işletim sistemine göre değişebilir. `chrome://extensions/shortcuts` üzerinden yeniden atayabilirsiniz.

![Örnek ilanda konumlandırma](reports/v2.0.0/screenshots/listing.png)

## Yerel geliştirme

Node.js 22.15+ ve npm ile proje dizininde çalışın.

```bash
npm ci
npx playwright install chromium
npm run check:isolated
```

Tam izole denetim bu Ubuntu makinesinde Bubblewrap, etkin Linux kullanıcı ad alanları, Mesa, iproute2, unzip, xdpyinfo ve sistemdeki yerel Chrome test araçlarını kullanır. Tarayıcılar ve bağımlılıklar önceden kurulmuş olmalıdır. Testler dış ağa kapalıdır. Ayrıntılar [doğrulama raporunda](reports/v2.0.0/README.md).

Tarayıcı testleri Linux’ta `xvfb-run`, Xvfb, xauth, Python 3, libX11 ve libXtst ile ayrı bir sanal ekranda çalışır. Playwright Chromium’un sistem bağımlılıkları da bulunmalıdır. Test sürecinde 4173 numaralı yerel bağlantı noktası boş olmalıdır. Örnek siteyi ayrıca çalıştırmak için `npm run demo` komutunu kullanın.

| Komut | Çıktı |
| --- | --- |
| `npm run lint`, `npm run typecheck` | ESLint ve katı TypeScript denetimi |
| `npm test` | Adres, saklama, sürüm geçişi, veri çakışması ve yedek testleri |
| `npm run build` | Yalnızca `dist/` yeniden üretilir |
| `npm run check:isolated` | Kod denetimleri, üretim ZIP’i ve tam izole testler |
| `npm run isolated` | Mevcut ZIP ile izole doğrulama, sonuçlar `reports/v2.0.0/` altında |
| `npm run e2e` | Mevcut `dist/` ile gerçek Chromium testleri ve konum modülü testleri |
| `npm run release` | Üretim derlemesi, sürümlü ZIP ve SHA-256 dosyası |
| `node scripts/audit-assets.mjs` | ZIP içindeki dosya bağlantıları, görsel boyutları ve sağlama toplamı |
| `npm run verify:zip` | Geçici dizine açma, dosya karşılaştırması ve üç tarayıcı senaryosunu paketten tekrar çalıştırma |

Ürün dosyaları `src/` ve `public/` altında, geliştirme araçları `scripts/`, yerel örnekler `demo/`, sınamalar `tests/` altında bulunur. `dist/THIRD_PARTY.txt` paketlenen bileşenlerin lisans metinlerini içerir.

**Yedek alın.** Kayıtlar Chrome profilinde ve şifresizdir. Uzantıyı kaldırmak veya profili silmek verileri silebilir. Panoda **Yedekleme → Yedeği indir** seçeneğini kullanın.
