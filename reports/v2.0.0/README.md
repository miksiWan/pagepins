# PagePins 2.0.0 doğrulama raporu

26 Aralık 2026 · Ubuntu · Google Chrome for Testing 161.0.8219.4 · Node.js 26.4.0 · npm 11.17.0

[Üretim ZIP’i](../../release/pagepins-v2.0.0.zip) · [Denetim ve derleme günlüğü](verification.log) · [İzole koşu](run.log) · [Playwright JSON](e2e.json) · [Ekran görüntüleri](screenshots/)

## Sonuç

**63 ayrı testin tamamı geçti.** Başarısız, atlanan veya yeniden deneme ile geçen test yok. [Simge konumu ve hızlı açma için altı ek tekrar](marker-repeat.log) da geçti. Bu tekrarlar toplam sayıya dahil edilmedi.

| Denetim | Sonuç |
| --- | --- |
| ESLint ve katı TypeScript | Geçti |
| Node.js birim ve veri katmanı | 24 / 24 |
| Chrome’da DOM ve metin konumlandırma | 14 / 14 |
| Kurulu uzantıyla uçtan uca | 25 / 25 |
| ZIP ile üretim dosyalarının karşılaştırılması | 16 / 16 |

Tek koşudaki ölçümde 1.200 kayıtlık yedek 548 ms içinde içe aktarıldı. Türkçe arama 33 ms sürdü. 659 mesajlı örnek sohbette, yenileme başlangıcından vurgunun tarayıcıya kaydedilmesine kadar geçen süre 112 ms idi. Bu süreler donanım, sayfa ve yük ile değişebilir.

## Paket ve ortam

- Gerçek Chrome, ayrı bir dosya sistemi, boş ev dizini, geçici profiller ve Xvfb ekranı kullandı. Bubblewrap’ın ayrı ağ ad alanında yalnızca geri döngü arayüzü vardı. Test öncesinde hem IPv4 hem IPv6 varsayılan rotalarının boş olduğu kontrol edildi. Xvfb, özel soket klasörünün root sahipliğinde olmadığına ilişkin bir uyarı verdi. Sanal ekran bağlantısı ve yerel klavye olayları çalıştı.
- Her temiz kurulumda paket geçici dizine çıkarıldı. Manifest, ikonlar ve dosya bağlantıları denetlendi. ZIP’teki 16 dosya üretim diziniyle eşleşti. Ürün paketi 357.264 bayt. SHA-256 değeri `9507b44a00df93edb6c68becc0432a0e46f36723f4aa42e65f0a60e7fe10f7f2`.
- Git’e eklenen kaynakların temiz kopyasında `npm ci --offline --ignore-scripts --no-audit --no-fund` ve `npm run release` ile üretim tekrarlandı. [Temiz derleme](rebuild.log) sonunda dosya içerikleri ve ZIP birebir aynıydı. Bağımlılık sürümleri ve uzantı izinleri 1.0 ile aynı kaldı.

## Sınanan akışlar

1. **Yükseltme.** [1.0 arşivi](../../release/pagepins-v1.0.0.zip) ile ilan sayfasında otomatik gösterime izin verildi. Bir favori not ve bir vurgu oluşturuldu, JSON yedeği indirildi. Chrome kapatıldı. Geçici uzantı klasörünün içeriği 2.0 paketindeki dosyalarla değiştirildi. Aynı profilde uzantı kimliği, site izni, iki kaydın tüm alanları ve gerçek sayfadaki gösterimleri kontrol edildi. 1.0 yedeği yeniden okunduğunda yinelenenler yeni kayıt sayılmadı.
2. **Karşılaştırma.** İki farklı ilan sayfasındaki üç kayıt filtre değiştirerek seçildi. Ortak etiket eklendi. Ölçütler, fark filtresi, sütun sırası, kaynak kartına geri dönüş ve iki farklı indirme düğmesinin ürettiği Markdown denetlendi. Dört sayfa seçilebilirken beşinci kaynağın karşılaştırmayı durdurduğu ve 360 pikselde klavye ile seçim sınandı.
3. **Veri bütünlüğü.** Başka sekmede aynı not değiştirilince toplu etiket işleminin hiçbir kaydı değiştirmediği ve yeni seçimle başarıyla tamamlandığı kontrol edildi. Etiket sınırı, eksik, silinmiş ve eski kayıtlar ayrıca birim testlerinde sınandı. Kaynak başlıkları, notlar ve alıntılardaki HTML ve bağlantı işaretlerinin Markdown çıktısı denetlendi.
4. **Yapılacaklar.** Düz metin dönüşümü, boş ve karma listeler, klavye ile yeni madde, hızlı tıklama, geri alma, pano ile sayfa arasında çift yönlü güncelleme ve son görev tamamlandığında kartın filtre dışına çıkması denetlendi. Yazma hatası simülasyonuyla taslağın kurtarılması sınandı.
5. **Sunum.** Birden fazla sekme, kaydedilmemiş düzenleyici metni, açılır menü, tek sayfaya özel gizleme, site izni olmadan kullanım, işçi sürecinin durdurulması ve tarayıcının yeniden başlatılması denetlendi.
6. **Önceki özellikler.** İzin reddetme ve kaldırma, iki ayrı profil, sürükleme, boyutlandırma, geri alma, yer değiştiren içerik, çift alıntı, iç kaydırma, geciken hedef, dinamik sohbet geçişleri, Türkçe arama, yedek ve geri yükleme dahil 1.0 senaryoları korundu.

## İncelemede bulunanlar

- Panoda listeye çevirme ile eşzamanlı sekme güncellemesinde düz metin düzenleyicisi açık kalabiliyordu. Kart, dışarıdan gelen liste metnini fark ederek doğru görünümü kuruyor. Panodaki düzenleyici açılırken son veritabanı kaydını okuyor.
- Görev durumunda kayıt tamamlanana kadar oluşabilen kısa süreli geri sıçrama giderildi. Panoda yeni boş maddeyi silerken oluşan fazladan satır, metin ve imleç değişikliklerinin React üzerinden birlikte uygulanmasıyla düzeltildi. [Düzenleyici tekrarları](checklist-repeat.log) ayrı test sayılmadı.
- Küçültme sonrası hızlı açma denemesi tam koşuda bir kez başarısız oldu. [Tek başına üç denemede](checklist-keyboard-repeat.log) sorun görünmedi. Gerçek animasyonun başında ve sonunda simgenin merkezini ölçen test [54,37 CSS pikseli kayma](marker-before.log) gösterdi. Konum ve ölçek dönüşümleri ayrıldı. Aynı sayfada yeni ölçüm 0,001 pikselin altında kaldı.
- Toplu etiket çakışmasını üreten test, metin seçiminden sonra sayfa kaydığı için ekran dışındaki karta yazmaya çalışıyordu. Test şimdi fiyatı görünür alana getirip odaklanan düzenleyiciyi doğruluyor.

## Görsel inceleme

[Karşılaştırma](screenshots/compare.png) · [Dar ve koyu görünüm](screenshots/compare-dark-360.png) · [Seçim](screenshots/selection-v2.png) · [Liste](screenshots/checklist.png) · [Görev panosu](screenshots/tasks.png) · [Sunum](screenshots/presentation.png) · [Araç çubuğu](screenshots/popup-with-notes.png) · [Düzenleme](screenshots/edit.png)

## Kapsam ve tekrar

Sahibinden ve ChatGPT adreslerine yapılan gezinmelerde test düzeneği yerel örnek HTML döndürdü. Canlı ilan, kullanıcı hesabı ve özel sohbetlere erişilmedi. Gerçek disk doluluğu, farklı işletim sistemleri, diğer Chrome sürümleri ve her sitenin dinamik yükleme biçimi doğrulanmadı. Hedef tamamen kalktığında yeniden bağlamak gerekebilir. Eski sayfaları uzantı yükseltmesinden sonra yenileyin. Açık kartlar bazı sayfalarda komşu bilgileri örtebilir. Sunum modu, ekran paylaşımı için görsel gizleme sağlar ve tarayıcı oturumu sona erdiğinde kapanır.

Bağımlılıkları ve Playwright tarayıcısını kurduktan sonra bu Linux ortamında proje kökünde `npm run check:isolated` çalıştırın. Yalnızca mevcut paketi sınamak için `npm run isolated` yeterlidir. Çalıştırıcı, Google Chrome’un kişisel profilini kullanmaz. [Betiğin kaynağı](../../scripts/isolated.sh) ve [gereksinimler](../../README.md) proje içindedir. Önceki sürümün [ayrı raporu](../isolated/README.md) korunmuştur.
