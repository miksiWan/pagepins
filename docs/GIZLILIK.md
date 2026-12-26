# PagePins 1.0.0 ile gizlilik

## Cihazda kalan bilgiler

- Not metni, renk, konum, boyut, küçültme durumu, etiketler, favori, çöp kutusu, kayıt kimliği ve tarihler Chrome profilindeki uzantı veritabanında tutulur.
- Kaynak sayfanın başlığı, alan adı ve temizlenmiş adresi saklanır. Bilinen takip alanları kaldırılır. Anlamlı sorgu değerleri veya okunabilir dosya yolları kişisel bilgi içerebilir.
- Bir vurguda seçilen alıntı, her iki yanından en fazla 64’er UTF-16 birimi, yakın öğe veya mesaj kimliği ve yapısal ipuçları saklanabilir. Bir nokta notunda hedefi tanımak için kısa bir örnekten hesaplanmış eşleştirme değeri bulunabilir.
- Metin konumunu bulmak için gereken bölüm tarayıcı belleğinde geçici olarak dizinlenir. Uygun dar bir bölüm yoksa bu işlem belgenin okunabilen gövdesine kadar genişleyebilir. Tam sayfanın veya bütün sohbetin kopyası arşive yazılmaz.
- Görünürlük tercihi sayfa anahtarıyla saklanır. **Yerine git** için sekme, sayfa anahtarı, kayıt kimliği, işlem türü ve süre sınırı `chrome.storage.session` içinde geçici tutulur. Hedef iki dakika geçerlidir. İşlem alındığında, sekme kapandığında ya da süresi geçmiş hedef yeniden denetlendiğinde kaldırılır.

## İzinlerin anlamı

| İzin | Kullanım |
| --- | --- |
| `activeTab` | Kullanıcı menüyü veya kısayolu çalıştırınca o sekmede geçici erişim |
| `scripting` | Sayfa araçlarını ana çerçeveye yerleştirme ve izin verilen sitelerde sonraki ziyaretler için kaydetme |
| `storage` | Açılmakta olan sekmeye ait geçici gezinme hedefi |
| İsteğe bağlı HTTP ve HTTPS | Her site için doğrudan kullanıcı eylemiyle otomatik yükleme izni |

Site izni protokol ve ana bilgisayar adına bağlıdır. Chrome izin deseni bütün portları kapsar. Sayfa kayıtları portu da hesaba katar. İzni menüden kapatabilir veya Chrome uzantı ayarlarında kaldırabilirsiniz. Bu işlem kaydedilmiş notları silmez.

## Paylaşım ve sınırlar

PagePins hesap, bulut eşitleme, analitik veya harici yazı tipi hizmeti kullanmaz. Uzantı sunucuya not göndermez. **Yerine git** seçildiğinde tarayıcı kaynak siteyi açar. Site, bu normal ziyareti görebilir. Panoda **Kopyala** seçeneği bir kullanıcı eylemiyle metni sistem panosuna yazar. Uzantı pano geçmişini okumaz.

Kartlar kapalı Shadow DOM içinde çalışır. Bu katman sayfa stilleri ile arayüzün karışmasını azaltır. Kötü niyetli bir sayfa klavye olaylarını dinleyebilir veya vurgulanan aralığı fark edebilir. Güvenmediğiniz sitelere hassas bilgi yazmayın. Sunumdan önce **Bu sayfada göster** seçeneğini kapatın. Pano ve açılır menü yine kayıtları gösterebilir.

Şifre alanları, form düzenleyicileri ve düzenlenebilir sohbet girişleri vurgu hedefi olarak kabul edilmez. Bilinen oturum açma, imzalı bağlantı ve erişim bilgisi kalıpları engellenir. Tüm özel adres biçimlerinin tanınacağı garanti edilemez. Aynı tarayıcı profilinde aynı URL’yi farklı site hesapları kullanıyorsa notlar ortak görünebilir. Ayırmak için ayrı Chrome profilleri kullanın.

## Yedek ve silme

**Yedekleme** çöp kutusu dahil not ve vurguları şifresiz JSON biçiminde indirir. Site izinleri ve görünürlük ayarları yedeğe girmez. Büyük arşivlerde tüm bölümleri indirin. Her dosya bağımsız içe aktarılır. Yalnızca güvendiğiniz yedekleri açın. Kayıt kimliği zaten varsa yerel içerik korunur. Aynı dosyada çelişkili kimlikler, geçersiz konumlar ve desteklenmeyen adresler reddedilir.

Çöp kutusu otomatik boşalmaz. **Kalıcı olarak sil** seçimi kayıt metnini ve konumunu yerel arşivden kaldırır. Önceden indirdiğiniz dosyalar bu işlemden etkilenmez. Uzantıyı kaldırmadan veya farklı bir klasörden yüklemeden önce yedek alın.
