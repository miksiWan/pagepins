# PagePins 1.0.0 test raporu

26 Aralık 2026 · Ubuntu 26.04.1 LTS · Node.js 26.4.0 · npm 11.17.0 · TypeScript 5.9.3 · esbuild 0.28.2 · Playwright 1.66.1 · Chromium 161.0.8219.4

[Ham doğrulama günlüğü](verification.log) · [Dosya ve ikon kontrolü](assets.log) · [Playwright sonuçları](e2e.json) · [Ekran görüntüleri](screenshots/)

## Son çalıştırma

| Denetim | Sonuç |
| --- | --- |
| Kilit dosyasından temiz kurulum ve npm audit | Geçti. Denetim sırasında bildirilen açık sayısı 0 |
| ESLint 10.17.0 ve katı TypeScript | Geçti |
| Node.js birim ve yerel veri katmanı testleri | 11/11 geçti |
| Chromium’da gerçek DOM üzerinde konum modülü | 14/14 geçti |
| Üretim uzantısı yüklü Chromium’da uçtan uca testler | 14/14 geçti |
| ZIP kökü, içerik listesi ve dist ile bayt karşılaştırması | 16/16 dosya eşleşti |
| ZIP’ten kurulan uzantıda tekrarlanan kritik senaryolar | 3/3 geçti |

**39 ayrı otomatik test** ve ZIP üzerinde üç tekrar. Tekrarlar farklı test olarak sayılmadı. Son koşuda başarısız veya atlanmış otomatik test yok. npm, esbuild’in kurulum betiği için allowScripts bildirimi üretti. Ortak npm ayarları değiştirilmedi. Derleme ve tarayıcı kontrolleri başarıyla tamamlandı.

Paket `release/pagepins-v1.0.0.zip` olup 342.337 bayttır. SHA-256 özeti `8e4c8e7e9bcbb79fd70548edfe2c0e6f2443248a4e4da0e24b97149c438d627d` olarak ölçüldü.

## Tekrar çalıştırma

Proje kökünde Linux, Xvfb, xauth, Python 3, libX11, libXtst ve Chromium sistem bağımlılıkları gerekir. 4173 numaralı bağlantı noktasını başka bir işlem kullanmamalıdır.

```bash
npm ci
npm audit
npx playwright install chromium
npm run check
node scripts/audit-assets.mjs
sha256sum -c release/pagepins-v1.0.0.zip.sha256
```

`npm run check` sırasıyla lint, typecheck, test, release, e2e ve verify:zip adımlarını çalıştırır. Tek bir grubu yeniden çalıştırmak için örneğin `npm run e2e -- tests/ink.spec.ts` kullanılabilir. Standart çıktı ham günlükte, ilk Playwright koşusunun ayrıntıları JSON dosyasındadır.

## Yöntem ve kanıt sınırları

[Playwright’ın uzantı çalıştırma yaklaşımı](https://playwright.dev/docs/chrome-extensions) izlendi. Gerçek uzantı senaryolarında her test kendi geçici kullanıcı dizinini açtı. Xvfb ayrı bir sanal ekran sağladı. Kısayollar ve izin iletişim kutuları gerçek tarayıcı arayüzünde XTest ile kullanıldı. Üretim manifestine test izni, sunucu adı veya otomatik izin kabulü eklenmedi. Yeniden başlatma senaryosu aynı geçici profili yeniden kullandı. Kişisel Chrome profiline, hesaplara ve özel sohbetlere erişilmedi.

- `tests/anchors.spec.ts` derlenmiş konum modülünü doğrudan boş Chromium belgesinde sınar. Diğer dört `.spec.ts` dosyası kurulu üretim uzantısını çalıştırır.
- Kapalı gölge ağacını ölçmek için uzantı yetkili test oturumundan salt okunur inceleme yapılır. Etkileşimlerin çoğu fare ve klavye üzerinden yürütülür. Çok düğümlü ve emojili seçimin sınırları bazı testlerde Range ile kesin belirlenir. Ayrı bir senaryoda fareyle sürükleyerek seçim yapılır.
- Sınama sayfaları yalnızca 127.0.0.1 üzerinde sunulur. ChatGPT ve Sahibinden alan adı denemelerinde Playwright istekleri tamamen yerel HTML ile yanıtlar. URL kuralları ve sayfa geçişleri gerçek tarayıcıda sınanır. Canlı ürünlerin güncel HTML yapıları, gerçek hesaplar veya internet gecikmeleri bu testin parçası değildir.
- Hata yolunu sınamak için işçinin IndexedDB yazması bir testte geçici olarak QuotaExceededError üretir. Başka bir testte Highlight özelliği izole içerik dünyasında kullanılamaz yapılır. Testler gerçek diski doldurmaz. Kodda üretime taşınan test anahtarı bulunmaz.
- Tarayıcı bağlamının yakaladığı konsol hataları, işlenmemiş sayfa hataları ve beklenmeyen dış HTTP(S) istekleri testleri başarısız kılar. Son koşuda bunlar gözlenmedi. Bu kontrol sistem çapında ağ paketi incelemesi yapmaz.

## Senaryolar

| Grup | Sınanan davranış |
| --- | --- |
| Sayfa kimliği | Takip parametreleri, anlamlı sorgular, port, bölüm ve rota ayrımı, geçmiş ilan başlığı, farklı ilanlar, kayıtlı sohbet ve proje yolları, geçici sohbet, hassas URL kalıpları |
| Yerel veri | Sürüm 1’den 2’ye geçiş, aynı ve farklı alanlardaki değişiklikler, son tuştan hemen sonra gezinme, çöp, geri yükleme ve eski revizyonla kalıcı silmenin engellenmesi |
| Konum | İç içe düğümler, boşluk ve NBSP, emoji, Türkçe, satır ve paragraf geçişleri, değiştirilmiş sayı, tekrar, belirsizlik, silinen kardeş öğe, sınıf ve kimlik değişimleri, ekran dışı içerik |
| Kartlar | Fiyat ve fotoğraf üzerinde yerleştirme, hızlı yazma, taşıma, boyutlandırma, renk, küçültme, açma, gizleme, silme ve geri alma, iki bağımsız kart, serbest nokta |
| Görünüm | İçeriğin üste eklenmesinden sonra kart ve fiyat hareketi arasındaki farkın 2 CSS pikselinden küçük olması, iç ve dış kaydırma, 360/768/1440 px, gerçek tarayıcı yakınlaştırması, koyu ve açık tema |
| Vurgular | Birleşik seçim, renk değiştirme, çakışma sırası, not ekleme, geri alma, sayfanın mevcut vurgularının ve metin düğümlerinin korunması, alternatif çizim |
| Dinamik sayfa | Tekrarlanan mesaj, akışlı yanıt, mesajın kaldırılıp yeniden eklenmesi, kod parçası, geçmiş, ikinci sohbete yeni vurgu ekleme, hızlı A-B-A geçişi, elle konum ve alıntı bağlama |
| Yönetim panosu | Türkçe arama, birleşik filtreler, etiket ve favori, kart/liste, sıralama, düzenleme, kopyalama işlemi, boş durum, çöp, geri alma, kalıcı silme, yedek indirme, önizleme ve geri yükleme |
| Gezinme | Normal dönüşte istenmeyen kaydırma olmaması, gecikmeli hedefin ortalanması, URL’ye veri eklenmemesi, sekmeler arası yenileme, izin verilmemiş sitede tek seferlik dönüş, kayıp hedef uyarısı |
| Dayanıklılık | Arka plan işçisinin CDP ile durdurulması ve yeni başlangıç zamanının doğrulanması, aynı profilin kapatılıp açılması, yazma hatasında taslak ve yeniden deneme, iki sekme arasındaki çakışma |
| Erişim | Gerçek izin ekranında ret, yeniden deneme, izin kaldırma, Chrome iç sayfası, farklı kaynak alanı, düzenlenebilir alanlar, parola ve mesaj kutusu, HTML görünümlü not, bozuk JSON, yasak adres, yetkisiz işlem |
| Tekrar | Açılmış ZIP üzerinden fotoğraf ve fiyat kartı ile tarayıcı yeniden başlatma, dinamik sohbet ve yeniden bağlama, iki örnek alan adında kayıt ayrımı |

## Ölçümler

Son tam koşuda `tests/library.spec.ts` tarafından ölçülen duvar saati süreleri aşağıdadır. Etkileşim, Playwright çağrısı ve görünür sonuca kadar bekleme de süreye dahildir. Bunlar tek makinede tek koşunun sonuçlarıdır.

| İşlem | Sonuç |
| --- | ---: |
| 1.200 kaydı JSON’dan içe aktarma ve toplamın görünmesi | 633 ms |
| “igde” aramasıyla “İĞDE” geçen tek kaydı bulma | 35 ms |
| 659 mesajlı yerel sohbeti yenilemeden vurgunun kayıt defterine girmesine kadar | 93 ms |

Ayrı konum testinde 1.200 mesaj arasında hedef dışındaki son mesaja 25 kez ekleme yapıldı. Hedef 25 kez doğru bulundu. Sayaç yerleştirilen ilgisiz metin düğümünde sıfır veri okuması kaydedildi. Bu sonuç bütün sayfaların her değişimde aynı maliyetle işleneceği anlamına gelmez.

## İnceleme sırasında düzeltmeler

- Gerçek araç çubuğu menüsü ilk durumda 139 piksele daralıyordu. Genişlik 360 piksele sabitlendi. Yerleşik tarayıcı işleviyle çakışan not kısayolu değiştirildi.
- İlk tasarımda yeni kart fiyatın sonunu ve vurgudan sonraki sözcükleri kapatabiliyordu. Konum seçiminde fiyat ve paragrafın kapladığı alan da hesaba katıldı. Küçük paragrafın açıkta kaldığı ayrıca sınandı.
- Sohbet URL’si değiştiğinde Chrome ilk betik adresini bildirebiliyordu. Aynı kaynak alanı denetlenerek güncel sekme adresi esas alındı. İki sohbete farklı vurgular yazıp geçiş yapma testi eklendi.
- Tek kalan kısa alıntı yanlış paragrafa taşınmasın diye çevresindeki bağlam da denetleniyor. Sekmeler arası yazmada revizyon aynı görünse bile eski alan değeri kontrol ediliyor.
- Test düzeneğinde sabit bir kayma varsayımı yerine gerçek öğenin hareketi ölçüldü. Playwright işçi nesnesini yeniden başlatmada koruduğu için işçinin başlangıç zamanı karşılaştırıldı.
- Bir tekrar sırasında test yardımcısı açılır menünün belgesi yüklenmeden içeriği okumaya çalıştı. Yardımcı, belge gövdesi oluşana kadar bekleyecek şekilde düzeltildi. İzin reddi, kabulü, kaldırılması ve kısıtlı sayfa senaryosu peş peşe [üç kez geçti](popup-repeat.log). Bu tekrarlar ana test sayısına eklenmedi.

## Görsel kanıtlar ve açık sınırlar

[Araç çubuğu](screenshots/popup-with-notes.png) · [İlan](screenshots/listing.png) · [Seçim](screenshots/selection.png) · [Sohbet](screenshots/conversation.png) · [Uzun sohbet](screenshots/long-chat.png) · [Pano](screenshots/dashboard.png) · [Dar ekran](screenshots/narrow.png) · [Koyu görünüm](screenshots/dashboard-dark-360.png) · [Hedefe dönüş](screenshots/jump.png)

Canlı web siteleri, diğer Chrome sürümleri, Windows, macOS, gerçek disk doluluğu ve her sitenin sanallaştırma tekniği doğrulanmadı. Geri/ileri akışları sınandı. Her dönüşte Chrome’un bfcache kullandığı ayrıca ölçülmedi. Standart HTML dışındaki metinler, çerçeveler ve kapalı gölge ağaçları desteklenmez. Çok dar alanlarda kartlar çevredeki içeriği örtebilir.

[Düzenleme ekranlarının son görsel kontrolünde](visual-review.log) iki senaryo tekrar geçti. [Bağımsız not](screenshots/edit.png) ve [notlu vurgu](screenshots/edit-highlight.png) için alınan görüntülerde alanların okunurluğu, seçili renk ve işlem düğmelerinin yerleşimi incelendi.
