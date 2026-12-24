// Veritabanı bağlanana kadar ekranları bununla yapın.
// Alan adları Supabase tablolarıyla aynı, gerçek veri gelince ekran değişmez.
//
// Fotoğraflar: dream_photo / real_photo veritabanındaki dosya yoludur, <img> içinde çalışmaz.
// Ekranda dream_photo_url / real_photo_url kullanın. Bunlar tabloda yok,
// hayalleri getiren fonksiyon imzalı bağlantıyı buraya koyacak.

export const KATEGORILER = {
  spor: 'Sağlık ve spor',
  egitim: 'Eğitim ve kariyer',
  para: 'Para ve birikim',
  seyahat: 'Seyahat ve hobi',
}

const user_id = '00000000-0000-4000-8000-000000000001'
const japonya = '00000000-0000-4000-8000-0000000000a1'
const kosu = '00000000-0000-4000-8000-0000000000a2'
const kurs = '00000000-0000-4000-8000-0000000000a3'

export const goals = [
  {
    // Yolda: 3 adım bitti, sürpriz görev açıldı
    id: japonya,
    user_id,
    title: "Japonya'ya gitmek",
    category: 'seyahat',
    dream_photo: `${user_id}/japonya.jpg`,
    dream_photo_url: '/ornek/japonya.svg',
    real_photo: null,
    real_photo_url: null,
    answers: {
      neden: 'Küçüklüğümden beri hayalim',
      ne_zaman: '2027-12-31',
      haftada_gun: 2,
      denedin_mi: false,
      butce_gerekli: true,
      tek_mi: 'birlikte',
    },
    chosen_option: 'once-biriktir',
    created_at: '2026-12-19T18:00:00+00:00',
  },
  {
    // Yeni eklendi: sorular cevaplanmadı, yol seçilmedi, adımı yok
    id: kosu,
    user_id,
    title: 'İlk 5 kilometremi koşmak',
    category: 'spor',
    dream_photo: null,
    dream_photo_url: null,
    real_photo: null,
    real_photo_url: null,
    answers: {},
    chosen_option: null,
    created_at: '2026-12-23T18:00:00+00:00',
  },
  {
    // Bitti: bütün adımlar tamam, yıl sonu fotoğrafı var
    id: kurs,
    user_id,
    title: 'Kendi web sitemi yapmak',
    category: 'egitim',
    dream_photo: `${user_id}/site-hayal.jpg`,
    dream_photo_url: '/ornek/site-hayal.svg',
    real_photo: `${user_id}/site-gercek.jpg`,
    real_photo_url: '/ornek/site-gercek.svg',
    answers: {
      neden: 'Projelerimi göstermek istiyorum',
      ne_zaman: '2026-12-22',
      haftada_gun: 3,
      denedin_mi: true,
      seviye: 'baslangic',
      ogrenme: 'proje',
    },
    chosen_option: 'proje-yaparak',
    created_at: '2026-12-01T18:00:00+00:00',
  },
]

const adim = (goal_id, step_order, title, due_date, done_at = null, is_surprise = false) => ({
  id: `${goal_id.slice(0, -4)}${goal_id.slice(-2)}${String(step_order).padStart(2, '0')}`,
  goal_id,
  user_id,
  step_order,
  title,
  due_date,
  done_at, // null ise tamamlanmadı
  is_surprise,
})

export const steps = [
  adim(japonya, 1, 'Hedef bütçeyi yaz', '2026-12-19', '2026-12-19T19:00:00+00:00'),
  adim(japonya, 2, 'Ayrı bir birikim hesabı aç', '2026-12-21', '2026-12-21T17:30:00+00:00'),
  adim(japonya, 3, 'İlk ayın birikimini ayır', '2026-12-23', '2026-12-23T16:00:00+00:00'),
  adim(japonya, 4, 'Japonca 3 kelime öğren', '2026-12-24', null, true),
  adim(japonya, 5, 'Uçak bileti fiyatlarını izle', '2027-01-22'),
  adim(japonya, 6, 'Bütçenin yarısına ulaş', '2027-06-21'),
  adim(japonya, 7, 'Biletini al', '2027-10-19'),

  adim(kurs, 1, 'Sitede ne olacağını yaz', '2026-12-04', '2026-12-04T18:00:00+00:00'),
  adim(kurs, 2, 'Ana sayfayı kodla', '2026-12-12', '2026-12-11T20:00:00+00:00'),
  adim(kurs, 3, 'Siteyi yayınla', '2026-12-22', '2026-12-22T21:00:00+00:00'),
]

export const checkins = [
  { user_id, date: '2026-12-21' },
  { user_id, date: '2026-12-22' },
  { user_id, date: '2026-12-23' },
]
