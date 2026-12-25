// Hayalin adına bakıp hayal-listesi.json'daki özel planı bulur. Yapay zekâ kullanmaz.
// Bulamazsa null döner, o zaman hazır 3 yol tek başına gösterilir.
import LISTE from '../data/hayal-listesi.json'

// "İSPANYOLCA Öğrenmek!" → "ispanyolca ogrenmek"
export function sadelestir(metin) {
  return metin
    .toLocaleLowerCase('tr-TR')
    .replace(/[ıİ]/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Kelimenin sonuna gelebilecek Türkçe ekler: "kitap" → "kitaplarimi" tutar, "bali" → "balik" tutmaz.
const EKLER =
  /^(y?[aeiu]|n?[aeiu]|m|n|[iu]m|[iu]n|n?[iu]n|m[iu]z|s[iu]|l[ae]r|[dt][ae]n?|y?l[ae]|m[ae]k?|[iu]yor|y?[ae]bil|l[iu]k)*$/
const ISTISNA = new Set(LISTE.istisna)

const kelimeTutar = (kelime, anahtar) =>
  !ISTISNA.has(kelime) && kelime.startsWith(anahtar) && EKLER.test(kelime.slice(anahtar.length))

function geciyor(kelimeler, anahtar) {
  const parcalar = anahtar.split(' ')
  return kelimeler.some((_, i) => parcalar.every((p, j) => kelimeTutar(kelimeler[i + j] ?? '', p)))
}

export function ozelHayalBul(baslik, kategori) {
  const kelimeler = sadelestir(baslik).split(' ')
  let enIyi = null
  let enPuan = 0
  for (const hayal of LISTE.hayaller) {
    // Birikim planları hedef tutarı kullanır, o soru yalnız para kategorisinde var.
    if ((hayal.kategori === 'para') !== (kategori === 'para')) continue
    for (const anahtar of hayal.anahtarlar) {
      // Birden çok eşleşmede en uzun (en özel) anahtar kazanır, genel olanlar en sona kalır.
      const puan = hayal.genel ? anahtar.length / 100 : anahtar.length
      if (puan > enPuan && geciyor(kelimeler, anahtar)) {
        enIyi = hayal
        enPuan = puan
      }
    }
  }
  return enIyi
}

// Yol seçme ekranındaki kart biçiminde: { id, baslik, aciklama, uygunsa, plan, ozel }
export function ozelYol(baslik, kategori) {
  const hayal = ozelHayalBul(baslik, kategori)
  if (!hayal) return null
  return { id: hayal.id, baslik: hayal.baslik, aciklama: 'Hayaline özel hazırlanan yol.', plan: hayal.plan, ozel: true }
}

// Kaydedilmiş yolun adını göstermek için (YolHaritasi.jsx)
export const ozelYolBaslik = (id) => LISTE.hayaller.find((h) => h.id === id)?.baslik ?? null
