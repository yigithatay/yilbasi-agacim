# Yılbaşı Ağacım

Hayallerini ekle, adımlara böl, her adımda yılbaşı ağacını süsle.
React + Vite + Tailwind, veri için Supabase, yayın için Vercel.

## Çalıştırma

```bash
npm install
npm run ornek    # Supabase olmadan, örnek veriyle (ekran denemek için)
npm run dev      # gerçek mod: önce .env.example'ı .env.local olarak kopyalayıp doldur
npm run build    # canlı sürüm (dist/)
```

Visual Studio 2022: *Dosya > Aç > Klasör* ile bu klasörü aç, terminali *Görünüm > Terminal* ile açıp
yukarıdaki komutları yaz. Tarayıcıda http://localhost:5173 açılır.

## Klasörler

| Yol | İçerik | Kim |
| --- | --- | --- |
| `src/ekranlar/VisionBoard.jsx` | Hayal kartları, yeni hayal formu | A |
| `src/ekranlar/SoruSihirbazi.jsx` | 4 ortak + 2 kategori sorusu, 3 yol kartı | A |
| `src/ekranlar/YolHaritasi.jsx` | Adımlar, "Tamamladım" düğmesi | A |
| `src/ekranlar/YilSonu.jsx` | Gerçek fotoğraf yükleme, hayal–gerçek yan yana | A |
| `src/lib/hayaller.js` | Hayal/adım/fotoğraf veri işlemleri (Supabase + örnek mod) | A, B |
| `src/lib/tarih.js` | Uygulamanın "bugün"ü; demo modu `gunKaydir(gun)` ile ileri alır | B |
| `src/data/sorular.json` | Sorular, yollar, her yolun 6 adımı | C |
| `src/giris/` | Kayıt, giriş, çıkış | B |
| `supabase/` | Tablolar, RLS, fotoğraf deposu | B |

## Ekipe bağlantı noktaları

- **Streak (B):** Hesap ve kayıt `src/lib/seri.js`, sayaç, takvim ve uyarı `src/bilesenler/StreakSayaci.jsx`.
- **Ağaç ve sürpriz kutusu (C):** Adım tamamlanınca pencereye olay gider:
  ```js
  window.addEventListener('adim-tamamlandi', (e) => {
    const { adim, goal, bitenSayisi, hedefBitti } = e.detail
  })
  ```
- **Demo modu (B):** `src/bilesenler/DemoModu.jsx`, sol alttaki düğme. "Bugün" gereken her yerde `new Date()` yerine
  `lib/tarih` içindeki `simdi()` ya da `isoGun()` kullanın, yoksa demo o ekranı etkilemez.

## Vercel'e yayın

1. vercel.com → *Add New > Project* → GitHub'daki `yilbasi-agacim` reposunu seç.
2. Framework: **Vite** (kendisi bulur).
3. *Environment Variables*: `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. *Deploy*. Bundan sonra `main`'e her push otomatik yayınlanır.
