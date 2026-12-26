# PagePins çalışma kaydı
- Proje dizini ve mevcut brif incelendi. Ürün adı PagePins. Benzer ürün ve resmi API araştırması tamamlandı.
- Ortak veri ve iletişim arayüzleri tanımlandı. Site bazlı izin, yerel IndexedDB ve geçici hedefler seçildi.
- İçerik betiği, konum çözümü, arayüz ve depolama paralel geliştirildi.
- İlk üretim derlemesi tamamlandı. Gerçek Chromium izin ekranı, hızlı düzenleme, yeniden başlatma, yerleşim, sohbet SPA, pano, JSON yedek, hata ve çakışma testleri çalıştırıldı. İlk kısayol çakışması ve küçük açılır pencere düzeltildi.
- Sentetik alan adlarında yeni sohbet geçişinde eski adresin kullanılması yeniden üretildi.
- Sohbet geçişi için güncel sekme adresiyle aynı kaynak alanı kontrolü eklendi. Kısa alıntılarda bağlam denetimi, çakışan sekme düzenlemeleri ve büyük JSON yedekleri güçlendirildi.
- Görsel inceleme sonrası kartlar kısa paragraflarda metnin yanına veya altına yerleşecek şekilde iyileştirildi. Açılır menü test yardımcısına yükleme kontrolü eklendi ve izin testi üç kez geçti.
- Sürüm 1.0.0 tamamlandı. 39 ayrı test ve ZIP üzerinden yapılan üç tekrar geçti. Kurulum ve kanıtlar SABAH.md ile reports/test-results.md içinde.

## 2.0

- Çalışma dizininde Git deposu başlatıldı. Test edilmiş 1.0 paketi ve kaynakları `75c65d8` kaydıyla `v1.0.0` olarak etiketlendi.
- Notları yan yana karşılaştırma, yalnızca farklı ölçütleri gösterme, toplu seçim, ortak etiket, Markdown çıktısı, işaretlenebilir görevler ve sunum modu eklendi. Sürüm geçişi ek izin veya veri dönüşümü gerektirmiyor.
- Güncel editör metni, satır sonu silme ve açık kartın listeye geçişi düzeltildi. Gerçek Chrome’da küçültme simgesinin animasyon boyunca kaydığı ölçüldü. Konum ve ölçek ayrıldı. Altı tekrar geçti.
- Temiz kaynak kopyasından çevrimdışı derleme birebir aynı ZIP’i üretti. Yeni kullanım rehberi [docs/YENILIKLER.md](docs/YENILIKLER.md) içinde.
- 2.0.0 tam izole paket doğrulamasında 24 birim, 14 DOM konumlandırma ve 25 uçtan uca senaryo geçti. [Sürüm raporu](reports/v2.0.0/README.md) ile kanıtlar arşivlendi.
