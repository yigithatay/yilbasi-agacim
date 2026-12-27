# 🎄 Yılbaşı Ağacım

Yeni yıl hayalini ekle, birkaç soruyu cevapla, sana uygun yolu seç ve hayalini küçük adımlarla gerçekleştir.
Yıl sonunda hayal ettiğin fotoğrafla gerçeği yan yana gör.

**Canlı site: https://t-tan-eta.vercel.app**

| Tanıtım | Hayallerim ve yılbaşı ağacı |
| --- | --- |
| ![Tanıtım ekranı](docs/tanitim.png) | ![Süslerle dolan yılbaşı ağacı](docs/pano.png) |
| **Yolunu seç** | **Yol haritası** |
| ![Cevaplara göre hazırlanan yollar](docs/uc-yol.png) | ![Tarihli küçük adımlar](docs/yol-haritasi.png) |
| **Advent takvimi** | **Süs takılıyor** |
| ![Kapakları hayalin resminden oluşan takvim](docs/advent-takvimi.png) | ![Biten hayalin süsü ağaca takılıyor](docs/sus-kutlama.png) |
| **Yıl sonunda açılan mektuplar** | **Hayal ve gerçek** |
| ![Mührü kırılan kutudan çıkan mektuplar](docs/mektuplar.png) | ![Hayal ve gerçek fotoğrafı yan yana](docs/hayal-ve-gercek.png) |

## Neler yapıyor?

- **Hayal panosu:** Hayaller fotoğraf ve kategoriyle eklenir (spor, eğitim, para, seyahat).
- **Vision board:** Hayallerin fotoğrafları tek kolajda toplanır. Bir resme dokununca o hayalin ilerlemesi ve bugünün görevleri açılır, görev oradan da işaretlenir. Kolaj telefona duvar kâğıdı ya da Instagram story boyutunda indirilir.
- **Sana özel yol:** 6 soruya verilen cevaplara göre 3-4 yol hazırlanır, tanınan hayallere özel bir yol da eklenir. Hedef tarihe ve haftada ayrılan güne göre tarihli, küçük adımlara bölünür. Adımların yazısı ve tarihi değiştirilebilir, geciken adım bir hafta ertelenebilir. Bu yollar yapay zekâsız hazırlanır, kurallar `src/data/sorular.json` ve `src/lib/adimUretici.js` içindedir.
- **Kendi yapay zekânla hazırla (isteğe bağlı):** Uygulama hayalden ve cevaplardan hazır bir metin oluşturur. Kullanıcı bunu kendi kullandığı yapay zekâya sorar, cevabı geri yapıştırır, uygulama onu tarihli adımlara çevirir. Uygulama hiçbir yapay zekâ servisine bağlanmaz, API anahtarı yoktur.
- **Yılbaşı ağacı:** Tamamlanan her hayal ağaca bir süs takar (12 yer var), ilkinde tepedeki yıldız da yanar. Gerçek fotoğrafı eklenen hayalin süsü o fotoğrafa dönüşür; dokununca hayal ve gerçek yan yana açılır.
- **Süs kutlaması:** Hayalin son adımı bitince ağaç tam ekran gelir, yeni süs uçup yerine takılır.
- **Seri:** Her gün uğradıkça seri uzar. Ara verilirse serinin ateşi söner, uygulama kullanıcının kendi “Neden önemli?” cevabını hatırlatır.
- **Hayal ve gerçek:** Hedef bitince gerçek fotoğraf eklenir, ikisi yan yana görünür.
- **Mektup kutusu:** Kullanıcı yıl sonundaki kendine istediği kadar mektup yazıp mühürler. Ahşap kutu 31 Aralık'a kadar açılmaz.
- **Yılın Özeti:** 1 Aralık – 15 Ocak arasında atılan adımlar, en uzun seri, mektuplar, gerçek olan hayaller ve ağaç animasyonlu kartlarla gösterilir. Özet resim olarak paylaşılabilir; resimde yalnızca isim, ağaç ve sayılar vardır.
- **Profil:** İsim, soyisim, yaş ve iş kayıtta alınır, uygulama içinden değiştirilir.
- **Sahne sürprizleri:** Bilgisayarda aya, hediyelere ve kardan adama tıklayınca ren geyiği ayın arkasından bakar, hediyeler oynaşır, kardan adam düşen burnunu alıp takar.
- **Advent takvimi:** Her günün bir kapağı var, içinden günün sözü çıkar. Kapaklar kullanıcının bir hayalinin resminden kesilir, açıldıkça resim aydınlanır. Açılan kapaklar tarayıcıda saklanır.
- **Demo modu:** Sol alttaki düğme tarihi ileri alır, böylece bir yıl birkaç dakikada gösterilebilir. Atlanan günler seriye kaydedilmez. Demodayken eklenen hayaller ve biten adımlar ise kaydedilir, bu yüzden ayrı bir hesapla deneyin.

## Teknolojiler

React, Vite, Tailwind CSS · Supabase (giriş, PostgreSQL, fotoğraf deposu) · Vercel (yayın)

## Güvenlik

Tarayıcıdaki kod herkese açıktır. Bu yüzden korumayı ekranda değil, veritabanında yaptık.

| Risk | Önlem |
| --- | --- |
| Birinin başkasının verisini görmesi | Bütün tablolarda Row Level Security: veritabanı herkese yalnız kendi satırlarını verir |
| Başkasının adına kayıt eklemek | Satırın sahibi oturumdan kontrol edilir; adım yalnız aynı kişinin hayaline bağlanabilir |
| Fotoğraflara dışarıdan ulaşmak | Depo gizlidir; fotoğraflar 1 saat geçerli imzalı bağlantıyla açılır |
| Fotoğraftaki konum bilgisi | Fotoğraf yüklenmeden önce tarayıcıda yeniden çizilir; konum ve cihaz bilgisi silinir |
| Zararlı dosya yüklemek | Depo yalnız JPG, PNG ve WebP kabul eder, en çok 5 MB; SVG kapalıdır |
| Zayıf şifre | En az 8 karakter; büyük harf, küçük harf, rakam ve işaret |
| Kimin üye olduğunu öğrenmek | Giriş hatası, e-postanın mı şifrenin mi yanlış olduğunu söylemez |

**Nasıl denedik?** 25 Aralık 2026'da canlı veritabanında iki ayrı hesap açtık. Ekranı atlayıp doğrudan API'ye istek
göndererek bir hesaptan ötekinin hayallerini, adımlarını, giriş günlerini ve fotoğraflarını okumayı, değiştirmeyi,
silmeyi ve onun adına kayıt eklemeyi denedik. Girişsiz istekleri, SVG ve 5 MB üstü dosya yüklemeyi de denedik.
32 kontrolün hepsi beklediğimiz gibi sonuçlandı. Profil ve mektup tabloları aynı kurallarla yerel veritabanında denendi.

## Çalıştırma

```bash
npm install
npm run ornek    # Supabase olmadan, örnek veriyle
npm run dev      # gerçek mod: önce .env.example'ı .env.local olarak kopyalayıp doldur
npm run build    # canlı sürüm (dist/)
```

### Supabase kurulumu

1. SQL Editor'de sırayla `supabase/01-kurulum.sql`, `03-profil.sql`, `04-iki-faktor.sql` ve `05-mektup.sql` dosyalarını çalıştır.
   `02-ornek-veri.sql` isteğe bağlıdır: seçilen hesaba örnek veri ekler ama **o hesabın mevcut verisini siler**.
2. E-postayla giriş ayarlarında *Confirm email* kapalı olsun. Şifre kuralını en az 8 karakter; küçük harf, büyük harf, rakam ve işaret olarak seç.
3. Proje adresini ve *publishable* anahtarı `.env.local` dosyasına yaz. `service_role` anahtarı bu projede hiç kullanılmaz.

### Vercel'e yayın

Yayın elle yapılır: `main`'e giren değişiklik, aşağıdaki komut çalıştırılana kadar canlı siteye geçmez.

```bash
git checkout main
git pull
npx vercel --prod
```

İlk kurulumda Vercel projesine `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` değişkenleri eklenir.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/ekranlar/` | Hayal panosu, sorular, yol haritası, mektuplar, yılın özeti, yıl sonu, profil |
| `src/bilesenler/` | Üst menü, vision board kolajı, yılbaşı ağacı, advent takvimi, mektup kutusu, seri sayacı, demo modu ve ortak parçalar |
| `src/giris/` | Tanıtım, aydınlatma metni, kayıt, giriş, çıkış |
| `src/lib/` | Veri işlemleri, adım üretici, seri hesabı, tarih, fotoğraf hazırlama |
| `src/data/` | Sorular, yollar, hayal türleri, takvim sözleri ve örnek veri |
| `supabase/` | Tablolar, güvenlik kuralları, fotoğraf deposu |

## Geliştirirken

- "Bugün" gereken her yerde `new Date()` yerine `lib/tarih` içindeki `simdi()` ya da `isoGun()` kullanın, yoksa demo modu o ekranı etkilemez.
- Bir adım tamamlanınca pencereye olay gider; ağaç ve sürpriz kutusu bunu dinleyebilir:
  ```js
  window.addEventListener('adim-tamamlandi', (e) => {
    const { adim, goal, bitenSayisi, hedefBitti } = e.detail
  })
  ```
