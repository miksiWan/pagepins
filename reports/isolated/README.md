# PagePins 1.0.0 için izole doğrulama

26 Aralık 2026 · Linux · Google Chrome for Testing 161.0.8219.4 · Node.js 26.4.0

**40 testin tamamı geçti.** Ana koşuda 11 birim ve veri katmanı testi, 14 tarayıcı konum testi ve ZIP’ten yüklenen uzantıda 14 uçtan uca senaryo geçti. Ek olarak iki ayrı profilde aynı sayfada veri ve izin ayrımını sınayan bir test geçti. Son koşularda atlanan veya başarısız test yok. Geçici tarayıcı profillerinin temizlendiği doğrulandı.

[Ana koşunun JSON kaydı](suite/e2e.json) · [Ekran görüntüleri](suite/screenshots/) · [Ana koşunun günlüğü](suite/run.log) · [Profil testi günlüğü](profiles/run.log)

## Ortam

Her koşuda Bubblewrap ile süreçleri, dosya sistemini, geçici dizinleri ve ağ bağlantısını ayırdım. Tarayıcıya boş bir ev dizini, ayrı bir Xvfb ekranı ve yeni profil dizinleri verdim. Ana makinenin Chrome profili ve masaüstü oturumu bu ortama bağlanmadı. Çalışma alanına kaynak kodun, testlerin ve paketin kopyaları alındı. Testler sanal ekranın kendi klavye ve fare olaylarını kullandı.

Ağ ad alanı kimlikleri [ana koşu](suite/run.log) ve [profil testi](profiles/run.log) günlüklerinde yer alıyor. Testlerde tek ağ arabirimi yerel döngü arabirimiydi. IPv4 ve IPv6 varsayılan rotalarının bulunmadığını kontrol ettim. Demo sunucusu bu ortamın içinde çalıştı. Sahibinden ve ChatGPT adreslerine yapılan gezinmelerde test düzeneği yerel HTML döndürdü. Canlı siteler, kişisel hesaplar ve diğer tarayıcı sürümleri kapsam dışındaydı.

Her iki koşuda da ZIP paketinin SHA-256 özetini doğruladım. Paketi boş bir dizine çıkardım ve dosyaları dist ile karşılaştırdım. Uzantılı testler bu kopyayı yükledi. Üretim paketini değiştirmedim.

## İki profil deneyi

1. A profilinde örnek ilanı açtım, site izni verdim, fiyatın yanına not ve açıklamaya vurgu ekledim. Tarayıcıyı kapattım.
2. B profilinde aynı uzantı kimliği ve aynı sayfa adresiyle başladım. Kayıtlar boştu ve site izni yoktu. Geçici erişimle farklı bir not ekleyip tarayıcıyı kapattım.
3. A profilini yeniden başlattım. İlk not, vurgu ve site izni geri geldi. B profilindeki not görünmedi.
4. B profilini yeniden başlattım. Otomatik gösterim kapalı kaldı. Uzantıyı açınca yalnızca B profilindeki not göründü.

[Profil A](profiles/screenshots/profile-a.png) · [Profil B](profiles/screenshots/profile-b.png) · [Test kodu](profiles.spec.ts) · [Profil sonucunun JSON kaydı](profiles/e2e.json)

## Test ortamı hakkında

[İlk başlatma denemesinde](initial-xvfb.log) sanal ekran açılamadığı için 14 uzantı senaryosu tarayıcı başlatma aşamasında durdu. Xvfb açılışında NVIDIA EGL sürücüsü hatası görüldü. İzole ortam içinde Mesa yazılım çizimini seçtim ve testlere başlamadan önce ekran bağlantısını doğrulayan bir kontrol ekledim. Xvfb, geçici soket dizininin sahibinin root olmadığına dair uyarı veriyor. Bu dizin yalnızca ayrı ortamda bulunuyor.

## Aynı makinede tekrarlama

Proje kökünde mevcut bağımlılıklar, Playwright Chromium, Bubblewrap, Mesa, Xvfb, xdpyinfo ve etkin Linux kullanıcı ad alanları gerekir. Aşağıdaki betik bu makinenin Linux dizin düzenini kullanır. Her komut ilgili koşunun raporlarını günceller.

```bash
bash reports/isolated/run.sh
bash reports/isolated/run.sh profiles
```
