# PagePins 2.0.0 hazır

Bu klasör çalışan Chrome uzantısını, kaynak kodunu, üretim paketini ve test kanıtlarını içeriyor. Kurulum için derleme yapmanız gerekmiyor. Kişisel tarayıcı profilinize kurulum yapılmadı. Ürün Chrome Web Store’a yüklenmedi.

[2.0 rehberiyle iki ilanı karşılaştırın](docs/YENILIKLER.md) · [İzole test raporu](reports/v2.0.0/README.md)

**1.0 kuruluysa** önce mevcut panodan JSON yedeği alın. Aynı klasörü kullanıyorsanız PagePins kartında **Yeniden yükle** düğmesine basın ve açık sekmeleri yenileyin. Uzantıyı kaldırmak yerel verileri silebilir.

## Üç adımda kurulum

1. Masaüstü Chrome’da `chrome://extensions` adresini açın.
2. Sağ üstte **Geliştirici modu**nu açıp **Paketlenmemiş öğe yükle** düğmesine basın.
3. **`/home/miksiku/projects/pagepins/dist`** klasörünü seçin. Uzantılar menüsünden PagePins’i araç çubuğuna sabitleyebilirsiniz.

Taşınabilir paket [release/pagepins-v2.0.0.zip](release/pagepins-v2.0.0.zip) içinde. Başka bilgisayarda önce ZIP’i kalıcı bir dizine çıkarın, ardından yukarıdaki adımlarda `manifest.json` içeren klasörü seçin. Kullanım sırasında bu klasörü silmeyin veya taşımayın.

## Bir dakikalık deneme

Terminalde aşağıdaki komutla yalnızca bu bilgisayarda çalışan örnek siteyi başlatın.

```bash
cd /home/miksiku/projects/pagepins && npm run demo
```

1. [Konut ilanını açın](http://127.0.0.1:4173/ilan/ev). PagePins simgesine tıklayın. **Bu sitede otomatik göster** seçeneğini açıp Chrome’un site iznini onaylayın.
2. **Alt+Shift+Y** tuşlarına basıp fiyatın üzerine tıklayın. “3,8 milyona bırakır mı? Aidatı sor.” yazın. Notu üst tutamacından taşıyın. Sağ alttaki kıvrımdan büyütün.
3. Açıklamadaki **kapalı otopark** sözcüklerini birlikte seçip nane rengini tıklayın. **Üste içerik ekle** ile yerleşimin değişmesini deneyin. Yenileyince kart ve vurgu geri gelmeli.
4. **Alt+Shift+H** ile sayfadaki kayıtları gizleyip tekrar gösterin. PagePins menüsünden **Tüm notlarım**ı açın. “aidat” aratıp **Yerine git** düğmesine basın.
5. [Sohbet örneğinde](http://127.0.0.1:4173/c/bir) tekrarlanan cümlenin ikinci örneğini seçin. **Not ekle** ile bir kart bırakın. Sohbet 2’ye geçince işaret kaybolmalı, Sohbet 1’e dönünce aynı yanıtta belirmeli.

Örnek siteyi Ctrl+C ile kapatabilirsiniz. Uzantı diğer sitelerde bu sunucudan bağımsız çalışır. Örnek notları isterseniz panoda `127.0.0.1` filtresiyle bulup silebilirsiniz.

## Günlük kullanımda önemli noktalar

- **Otomatik gösterim site bazında açılır.** Kalıcı izin vermeden de not bırakabilirsiniz. Sonraki ziyarette geçici erişim için PagePins simgesine tıklamanız gerekir. Panoda **Bir kez aç** seçilirse hedef sekmede iki dakika içinde aynı simgeye tıklayın.
- Kartı küçültmek için eksi işaretini kullanın. Yıldızla favoriye alın. Panodaki kalemle metni ve etiketleri düzenleyin. Sağ üstteki soru işareti kullanım rehberini açar.
- İçerik kaldırılır veya hedef belirsizleşirse not arşivde kalır. Kartın üç noktalı menüsünde **Yeniden bağla** ile yeni konumu seçin. Bu işlem kaydın kendi sayfasında çalışır.
- Kaydetme başarısız olursa açık sayfada **Tekrar dene** seçeneğini kullanın. Kaydedilmemiş metni korumak için sekmeden ayrılmadan önce metni kopyalayın veya **Kaydedildi** durumunu bekleyin.
- **Kaldırmadan önce yedek alın.** Arşiv Chrome profilindeki IndexedDB’de saklanır. Hesap ve bulut eşitlemesi yoktur. **Yedekleme → Yedeği indir** çöp kutusu dahil şifresiz JSON üretir. Büyük arşivlerde her bölümü ayrı indirin.

## Doğrulama ve sınırlar

[Doğrulama raporunda](reports/v2.0.0/README.md) ZIP’ten kurulum, 1.0’dan yükseltme, testler, [ekran görüntüleri](reports/v2.0.0/screenshots/) ve sınırlamalar yer alıyor.

Testlerde gerçek Chromium ve sentetik sayfalar kullanıldı. Canlı Sahibinden ilanlarına veya kişisel ChatGPT sohbetlerine girilmedi. Site tasarımı bütünüyle değişirse ya da metin yalnızca kaydırınca yüklenirse hedefi elle bulmak gerekebilir. Dar sayfalarda notlar başka içerikleri örtebilir. Kartı taşıyabilir veya küçültebilirsiniz.

Yalnızca masaüstündeki HTTP ve HTTPS sayfalarının ana belgesi desteklenir. Chrome iç sayfaları, Web Mağazası, gizli mod, yerleşik PDF görüntüleyicisi, iframe içi ve kapalı gölge ağaçlar kapsam dışındadır. ChatGPT’de önce kayıtlı sohbete geçin. Kişisel veri saklamadan önce [gizlilik notlarını](docs/GIZLILIK.md) okuyun.

[Tüm kısayollar ve geliştirme komutları](README.md) · [Teknik tasarım ve araştırma](docs/MIMARI.md) · [Test günlüğü](reports/v2.0.0/verification.log)
