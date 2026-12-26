# PagePins teknik tasarımı

## Ürün kararları

[Note Anywhere](https://chromewebstore.google.com/detail/note-anywhere/bohahkiiknkelflnjjlipnaeapefmjbh?hl=en-US) sürüklenebilir kart, sayfaya dönüş ve toplu görünüm için iyi bir referans sundu. [Glasp](https://glasp.co/web-highlighter) üzerindeki seçili metne not ekleme, etiketleme ve arama akışları ile [Weava](https://www.weavatools.com/organize-with-weava/) üzerindeki kaynağa dönme akışını inceledik. PagePins, sayfanın bir noktasına bırakılan kartla metin vurgusunu aynı arşivde yönetir. Yerel kullanım, sayfa başına görünürlük ve kaynak değişince elle yeniden bağlama baştan tasarıma alındı.

İnceleme ürünlerin kamuya açık açıklamalarına dayanır. Bu ürünlerin kurulumları veya hızları karşılaştırılmadı.

## Katmanlar

| Kaynak | Sorumluluk |
| --- | --- |
| `public/manifest.json`, `scripts/build.mjs` | Manifest V3, esbuild ile ayrı ve yerel çalışma dosyaları, ikonlar, Inter ve lisanslar |
| `src/worker.ts` | İzinler, kalıcı içerik betiği kaydı, sekme seçimi, istek doğrulama, tek yazma noktası |
| `src/identity.ts` | Geçerli URL’den güvenli kaynak adresi ve eşleştirme anahtarı üretme |
| `src/model.ts`, `src/repository.ts` | Sürümlü kayıt sözleşmesi, IndexedDB işlemleri ve iyimser eşzamanlılık |
| `src/api.ts`, `src/library.ts` | Doğrulanmış mesajlar ve güvenilir panoda salt okunur arşiv görüntüsü |
| `src/anchors.ts`, `src/anchor/` | Nokta, alıntı ve belge koordinatlarını yakalama, çözme ve doğrulama |
| `src/content.ts`, `src/content/` | Sayfa yaşam döngüsü, kapalı Shadow DOM, yerleştirme araçları, kart ve vurgu sunumu |
| `src/dashboard.tsx`, `src/popup.tsx`, `src/ui/` | React tabanlı yönetim panosu, ayarlar ve sayfa dizini |
| `src/backup.ts` | JSON v1, alan doğrulama, bölümlere ayırma ve çakışma kontrolü |

### 2.0 veri akışı

- `src/tasks.ts` görevlerin kaynak metindeki satır numarasını korur. Başında `- [ ]` veya `- [x]` bulunan maddelerle normal metin aynı kartta yer alabilir. Bir onay kutusu yalnızca o satırdaki durum karakterini değiştirir. Sayfa ve pano aynı ayrıştırıcıyı, Enter davranışını ve yazma sözleşmesini kullanır.
- `src/ui/bulk.tsx` seçimleri kayıt kimliğiyle tutan panoya bağlıdır. Filtre değişikliği seçimleri sıfırlamaz. Çöpe giden kart seçimden çıkar. `tag` isteği yalnızca kayıt kimliği, revizyon ve ortak etiketi taşır. Tek IndexedDB işleminde bir çakışma, eksik kayıt veya dolu etiket dizisi varsa hepsi geri alınır.
- `src/export.ts` seçili not ve vurguları `page.key` ile gruplar. `src/ui/compare.tsx` seçimin anlık kopyasını açar. Ölçütler yalnızca kullanıcının metnindeki kısa başlık ve değer çiftlerinden çıkarılır. Birden fazla değer korunur. Kaynaklar ve etiketler HTML olarak yorumlanmaz. Dışa aktarılan metnin bağlantı işaretleri kaçış karakterleriyle yazılır. Kaynak URL’leri yeniden denetlenir.
- `src/ui/presentation.tsx` pano ve araç çubuğu için oturum bilgisini bekler. Sunumda eski düzenleyicinin taslağı bellekte kalır. `src/worker.ts` sekmelere yalnızca açma veya kapatma bilgisini iletir. Sayfa oturumları önceki okumaları geçersiz kılar, vurguları ve kartları kaldırır. Periyodik tarama veya yeni Chrome izni gerekmez.
- Uygulama sürümü 2.0.0, IndexedDB şeması 2 ve JSON yedek biçimi 1’dir. Önceki yedekleri ve kimlikleri dönüştürmek gerekmez. Eski kayıtlarda görev biçimine uyan satırlar da kutucuk olarak görünür. Karşılaştırma, seçili kayıtlar ve sütun sırası geçicidir. Tekrar kullanılacak gruplar için ortak etiket saklanabilir.

### Site erişimi ve gezinme

[Chrome activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) ile araç çubuğu veya kısayol üzerinden geçici erişim sağlanır. Otomatik geri yükleme için [isteğe bağlı izin](https://developer.chrome.com/docs/extensions/reference/api/permissions) verildiğinde [scripting API](https://developer.chrome.com/docs/extensions/reference/api/scripting) ilgili siteyi kalıcı betik listesine alır. Liste başlangıçta, kurulumda ve izin değişikliklerinde uzlaştırılır. Erişim kaldırıldığında açık sekmedeki içerik betiği durdurulur.

Çalışan içerik betiği üst çerçevedeki Navigation API, geçmiş ve sayfa yaşam döngüsü olaylarını izler. Site işlevlerinin üzerine yazmaz. Anahtar değişiminde eski oturum kapatılır. Geç gelen yanıtlar kapalı oturuma işlenmez. SPA yönlendirmelerinde Chrome’un bildirdiği ilk betik adresi eski kalabildiğinden, kaynak alanı eşleşiyorsa güncel sekme adresi kullanılır. Bir içerik betiği yalnızca aynı sayfanın aktif kayıtlarını okuyabilir ve o sayfadaki notları değiştirebilir. Arşiv okuma, yedekten yükleme, başka sekme açma ve kalıcı silme uzantı arayüzüne ayrılmıştır.

Genel anahtarda protokol, sunucu, port, yol, anlamlı sorgu dizisi ve rota niteliğindeki parçalar korunur. `utm_*` gibi bilinen izleyiciler ve basit bölüm bağlantıları ayıklanır. İlan ayrıntı biçiminde `/ilan/<başlık>-<numara>/detay` kimliği, ChatGPT’de `/c/<sohbet>` kimliği esas alınır. Kayıtlı olmayan yeni sohbet sayfası etkinleştirilmez. Gösterim için tıklanan kayıt kendi temizlenmiş kaynak adresini korur.

**Yerine git** boş sekme açar, iki dakikalık hedefi [storage.session](https://developer.chrome.com/docs/extensions/reference/api/storage) içine kaydeder, sonra sekmeyi kaynağa yönlendirir. Not veya hedef kimliği URL’ye yazılmaz. Sayfa anahtarı ve sekme uyuşunca içerik betiği hedefi devralır. İç kaydırma alanlarını ve ana pencereyi hizalar. Sekiz saniye içinde konum bulunamazsa yeniden bağlama seçeneği sunar. Olağan ziyarette otomatik kaydırma yapılmaz.

### Konumun yeniden kurulması

1. Nokta kaydında en yakın tanınabilir öğe veya üst öğe, güvenilir nitelikler, sınıflar, yapısal yol, kısa içerik izi ve kutu içindeki yatay/dikey oranlar kaydedilir. Kartın piksel ofseti ayrıca tutulur. Sürükleme aynı vurguyla bağı korur.
2. Alıntı için mesaj veya blok kapsamında boşluklar normalleştirilir. Metin düğümlerine tersine çevrilebilen bir dizin, alıntı, önceki ve sonraki kısa bağlam ile başlangıç ve bitiş bilgileri kullanılır. Eşleşmeler bağlama ve yapısal ipuçlarına göre sıralanır. Güvenilir mesaj kimliği kaybolduğunda veya iki hedef yeterince ayrışmadığında kayıt korunur.
3. Shift ile oluşturulan serbest noktalar belge koordinatına göre yerleştirilir. Uygun öğe belirlenemediğinde de serbest konum kullanılabilir. Bu noktalar sayfa yeniden tasarlandığında anlamlı metin bağlantısı sunmaz.
4. [CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API) doğrudan Range kullanır. Sayfanın metin düğümleri sarılmaz. Her vurgunun ayrı ismi vardır. Üst üste gelenlerde en yeni önde görünür. API kullanılamazsa dikdörtgenler ayrı bir katmanda çizilir.
5. MutationObserver, ResizeObserver, yazı tipi ve kaydırma olayları konumu günceller. İlgili değişiklikler toplu işlenir, görünüm hesabı animasyon karesine ertelenir. Eksik hedefler için aralıklı denemeler ve sonradan eklenen içerik izlenir. Kullanıcı tekrar bağlayana kadar kaynak alıntı korunur.

### Veri bütünlüğü ve genişletme

`pagepins` veritabanının ikinci sürümünde `pins` nesne deposu UUID ile anahtarlanır. `page.key` üzerinde dizin vardır. `visibility` görünürlük tercihlerini taşır. Birinci şemadan geçiş, önceki verileri koruyarak revizyon, etiket ve favori alanlarını tamamlar. Tarihler milisaniye cinsindendir.

Her yazma bir IndexedDB işlemi içinde okunur, doğrulanır ve işlem onayından sonra başarılı sayılır. Değişen alanın eski değeri son kayıtla karşılaştırılır. Farklı alanlardaki eşzamanlı değişiklikler korunur. Aynı alanda uyuşmazlıkta düzenleme taslakta kalır. Sayfadaki **Tekrar dene** gerektiğinde ayrı kopya oluşturur. Panoda çakışan metni kopyalamak mümkündür. Çok büyük arşivler için pano tek veritabanı görüntüsünü doğrudan okur. JSON dosyaları en fazla 32 MiB ve 20.000 kayıtla bölünür. İçe aktarma yalnızca yeni kimlikler ekler.

Gelecekte bir hesap ve eşitleme katmanı eklenirse veri erişimi `Repository` sınırında genişletilebilir. Kayıt kimlikleri ve çöp kutusu bilgisi taşınabilir. Hesap sahipliği, çevrimdışı işlem kuyruğu, cihazlar arası sürüm uzlaştırma ve kalıcı silmenin diğer cihazlara aktarımı ayrıca tasarlanmalıdır. Bugünkü yerel revizyon sayacı tek başına bir eşitleme protokolü oluşturmaz.
