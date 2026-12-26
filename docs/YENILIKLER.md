# PagePins 2.0 ile iki ilanı karşılaştırın

Bir konut ararken her sekmeyi tekrar tekrar açmak yerine kısa listenizdeki notları yan yana okuyabilirsiniz. Aynı yöntem otomobil, tatil, ürün araştırması ve sohbetlerdeki farklı öneriler için de çalışır.

## Önce 1.0 kullanıyorsanız

Mevcut panoda **Yedekleme → Yedeği indir** ile bir kopya alın. Uzantıyı kaldırmadan aynı klasörü güncelleyin. Projedeki `dist/` klasörünü zaten kullanıyorsanız `chrome://extensions` sayfasında PagePins kartının **Yeniden yükle** düğmesine tıklamanız yeterli. Açık web sayfalarını ve panoyu yenileyin. Başka bir klasöre yüklediğinizde Chrome ayrı bir uzantı kimliği verebilir. Bu durumda JSON dosyasını yeni panonun **Yedekleme** bölümünde içe aktarabilirsiniz.

## 1. Kısa liste oluşturun

Denemek için proje kökünde `npm run demo` çalıştırın. [Moda](http://127.0.0.1:4173/ilan/ev) ve [Yeldeğirmeni](http://127.0.0.1:4173/ilan/ev-2) ilanlarını açın. İlkinde PagePins menüsünden **Bu sitede otomatik göster** seçeneğini açın. İki ilanda da `Alt+Shift+Y` ile fiyatın yanına kart koyun. Aşağıdaki örnekleri kullanabilirsiniz.

**Moda**

```text
Fiyat: 3.950.000 TL
Aidat: 1.650 TL
Oda: 3 + 1
- [ ] Aidata nelerin dahil olduğunu sor
- [x] Metroya yürüyüş süresini kontrol et
```

**Yeldeğirmeni**

```text
Fiyat: 3.790.000 TL
Aidat: 950 TL
Oda: 3 + 1
Terası öğleden sonra gör.
```

Panoda **Seç** düğmesine basıp iki kartı işaretleyin. **Etiket ekle** ile “Kısa listem” yazın. Başka bir gün aynı grubu açmak için önce etiketi, ardından **Seç → Tüm sonuçları seç** seçeneğini kullanın. Tüm sonuçlar, henüz ekranda gösterilmemiş eşleşmeleri de kapsar. Filtre dışına çıkan seçimler korunur ve sayıları altta gösterilir. **Temizle** bütün işaretleri kaldırır.

![Seçim ve ortak etiket](../reports/v2.0.0/screenshots/selection-v2.png)

## 2. Farkları bulun

**Karşılaştır** iki ile dört farklı sayfadan seçilen kayıtlarla çalışır. Aynı sayfadaki seçili vurgular ve notlar aynı sütunda yer alır. Her kartta ayrı bir satıra yazılan `Ölçüt: değer` çiftleri tabloya dönüşür. Başlıkları siz belirlersiniz. Örneğin `Isıtma`, `Teslim tarihi` veya `Dezavantaj` kullanabilirsiniz. Eksik değerler kısa çizgiyle gösterilir.

**Yalnızca farklar** seçeneği örnekteki ortak oda sayısını gizler ve farklı aidatları görünür bırakır. Sütun sırasını oklarla değiştirin. Dar ekranda tabloyu yatay kaydırın. İlgili karta dönmek için **Yerine git** seçeneğini kullanın.

Tablo, açtığınız andaki seçimi gösterir. Düzenlemeden sonra kapatıp tekrar açın. Karşılaştırma notlarınızdaki bilgileri kullanır. Sayfadan otomatik fiyat toplamaz, döviz dönüşümü yapmaz ve site değişince tutarları güncellemez.

![İki ilan yan yana](../reports/v2.0.0/screenshots/compare.png)

## 3. Takip işlerini bitirin

Bir kartın her satırına bir iş yazın. Üstteki **Kontrol listesine dönüştür** simgesini seçin. Panodaki düzenleyici de **Listeye çevir** seçeneğini sunar.

- Enter yeni bir madde açar. Boş maddede Enter listeyi bitirir. Shift+Enter normal satıra geçer.
- Ctrl+Enter veya kartın dışına tıklama, sayfadaki listeyi işaretlenebilir hâle getirir. Kalemle tekrar metne dönün.
- Görevleri sayfada veya panoda işaretleyin. **Yapılacaklar** sayacı açık işi bulunan not sayısını gösterir. Son iş bitince kart bu görünümden çıkar, **Tüm notlarım** içinde kalır.
- İş ve açıklamaları karıştırmak için yalnızca işlerin başına `- [ ] ` yazabilirsiniz. Tamamlanmış işler `- [x] ` ile başlar. Düz metne dönüştürmek işaretleri kaldırır.

![Görevler](../reports/v2.0.0/screenshots/tasks.png) · [İlan üzerindeki liste](../reports/v2.0.0/screenshots/checklist.png)

## 4. Seçilen kayıtları dışa aktarın

Seçim çubuğundaki **Markdown** veya karşılaştırma penceresindeki **Markdown indir**, kaynak sayfa başlıklarını, bağlantıları, alıntıları, etiketleri ve görev durumlarını içeren bir `.md` dosyası oluşturur. Karşılaştırmadan indirdiğiniz dosya sütun sırasını izler ve tüm seçili notları içerir. **Yalnızca farklar** filtresi indirme kapsamını değiştirmez.

Dosyayı paylaşmadan önce özel notları ve adresleri gözden geçirin. Tam geri yükleme için **Yedekleme** bölümünden JSON indirin. Markdown dosyasında konum bilgileri bulunmaz.

## 5. Ekran paylaşımında PagePins’i gizleyin

PagePins menüsünden **Sunum modu** seçeneğini açın veya `Alt+Shift+J` kullanın. Pano, açılır menü, açık sayfalardaki notlar ve vurgular gizlenir. Paylaşıma başlamadan önce ekranı kontrol edin. Aynı kısayolla veya **Sunum modunu kapat** ile eski görünüme dönün. Daha önce sayfa bazında gizlediğiniz notlar gizli kalır. Bu tercih tarayıcı oturumu sona erdiğinde sıfırlanır.

![Sunum modu](../reports/v2.0.0/screenshots/presentation-popup.png)
