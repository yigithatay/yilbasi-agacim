// Seçilen yoldan, kullanıcının cevaplarına göre küçük adımlar üretir. Yapay zekâ kullanmaz.
//
// Kural:
//   süre (bugün → "ne zamana kadar") × "haftada kaç gün" = toplam seans sayısı
//   Her seans bir küçük adım olur. Adımlar haftanın seçilen günlerine dağılır.
//   Adım sayısı çok artarsa (EN_COK) seanslar haftalık, gerekirse birkaç haftalık gruplara toplanır.
//
// Örnek: 2 ay, haftada 3 gün, yürüyüş, "neredeyse hiç hareket etmiyorum"
//   → 2 hazırlık + 24 seans (10 dk'dan 45 dk'ya artarak) + 2 ara hedef + final = 29 adım
import { gunEkle, gunFarki, isoGun } from './tarih'

const EN_COK = 70 // bir hedefte en fazla adım; üstü haftalık gruplanır (3 ay × 5 gün sığar)
const VARSAYILAN_GUN = 90 // "ne zamana kadar" boşsa

// {"anahtar":"siklik","degerler":{...},"varsayilan":15} ya da düz sayı
function baslangicDegeri(b, cevaplar) {
  if (typeof b === 'number') return b
  if (!b) return null
  return b.degerler?.[cevaplar[b.anahtar]] ?? b.varsayilan ?? null
}

function yuvarla(x, adim = 1) {
  return Math.max(adim, Math.round(x / adim) * adim)
}

const binlik = (n) => n.toLocaleString('tr-TR')

// i: 0'dan başlayan seans sırası, n: toplam seans
function seansDegeri(seans, cevaplar, i, n) {
  if (seans.toplam) {
    const toplam = Number(cevaplar[seans.toplam]) || seans.varsayilanToplam || 0
    if (seans.dagit === 'artan') {
      // a, 2a ... gibi değil: ilk tutar son tutarın 1/3'ü, toplamları hedefe eşit
      const ilk = (2 * toplam) / (n * (1 + 3)) // a1 = 2T / (n(1+r)), r = son/ilk = 3
      const son = ilk * 3
      return binlik(yuvarla(n === 1 ? toplam : ilk + ((son - ilk) * i) / (n - 1), 10))
    }
    return binlik(yuvarla(toplam / n, 10))
  }
  const bas = baslangicDegeri(seans.baslangic, cevaplar)
  if (bas == null) return ''
  const bit = seans.bitis ?? bas
  return yuvarla(n === 1 ? bit : bas + ((bit - bas) * i) / (n - 1), seans.yuvarla ?? 1)
}

function doldur(sablon, { deger, i, konu }) {
  return sablon.replace('{deger}', deger).replace('{i}', i).replace('{konu}', konu ?? '')
}

/**
 * @returns {{ title: string, due_date: string }[]}
 */
export function adimlariUret(plan, cevaplar) {
  const bugun = isoGun()
  const hedefGun =
    cevaplar.ne_zaman && gunFarki(bugun, cevaplar.ne_zaman) > 0 ? cevaplar.ne_zaman : gunEkle(bugun, VARSAYILAN_GUN)
  const haftadaGun = Math.max(1, Math.min(7, Number(cevaplar.haftada_gun) || 2))

  // Daha önce denediyse ilk hazırlık işi (genelde "araştır/seç") atlanır
  const hazirlik = cevaplar.denedin_mi === true && plan.hazirlik.length > 1 ? plan.hazirlik.slice(1) : plan.hazirlik
  const seans = plan.seans
  const araHedefler = plan.araHedefler ?? []

  // Hazırlık işleri ilk günlere, birer gün arayla
  const adimlar = hazirlik.map((title, k) => ({ title, due_date: gunEkle(bugun, k) }))
  const seansBasi = gunEkle(bugun, hazirlik.length)
  const toplamGun = Math.max(1, gunFarki(seansBasi, hedefGun)) // son gün finale kalır
  const haftalikSeans = seans.haftalik ? 1 : haftadaGun // grup buluşması, birikim vb. haftada bir
  const toplamSeans = Math.max(1, Math.round((toplamGun / 7) * haftalikSeans))

  // Adım sayısı sınırı aşılırsa birkaç seans tek adımda toplanır
  const yer = EN_COK - (adimlar.length + araHedefler.length + 1)
  // Gruplar hep tam hafta olsun: "Bu hafta 3 gün: ..." gibi
  const haftaBasina = Math.ceil(toplamSeans / yer) > 1 ? Math.ceil(Math.ceil(toplamSeans / yer) / haftalikSeans) : 0
  const grup = haftaBasina ? haftaBasina * haftalikSeans : 1 // bir adımda kaç seans
  const n = Math.ceil(toplamSeans / grup) // seans adımı sayısı
  const konular = seans.konular ?? []

  for (let i = 0; i < n; i++) {
    const metin = doldur(seans.sablon, {
      deger: seansDegeri(seans, cevaplar, i, n),
      i: grup > 1 ? `${i * grup + 1}-${Math.min((i + 1) * grup, toplamSeans)}` : i + 1,
      konu: konular.length ? konular[i % konular.length] : '',
    }).replace(/[:\s]+$/, '')
    // Birikim adımlarında tutar zaten grubun toplamı; numaralı adımlarda "1-4." yazıyor
    let onEk = ''
    if (grup > 1 && !seans.toplam && !seans.sablon.includes('{i}')) {
      if (haftalikSeans === 1) onEk = `${haftaBasina} hafta boyunca her hafta: `
      else if (haftaBasina === 1) onEk = `Bu hafta ${haftalikSeans} gün: `
      else onEk = `${haftaBasina} hafta boyunca haftada ${haftalikSeans} gün: `
    }
    const title = onEk + metin
    // Seanslar hedef gününe kadar eşit aralıkla, i. adım grubun son seansının gününde
    const gun = Math.floor((((i + 1) * grup - 1) * toplamGun) / toplamSeans)
    adimlar.push({ title, due_date: gunEkle(seansBasi, Math.min(gun, toplamGun - 1)) })
  }

  // Ara hedefleri oranlarına göre seansların arasına yerleştir (aynı günle)
  const sirali = [...araHedefler].sort((a, b) => b.oran - a.oran)
  for (const ah of sirali) {
    const seansNo = Math.max(1, Math.round(n * ah.oran))
    const konum = hazirlik.length + seansNo
    const tarih = adimlar[konum - 1]?.due_date ?? seansBasi
    adimlar.splice(konum, 0, { title: ah.baslik, due_date: tarih })
  }

  adimlar.push({ title: plan.final, due_date: hedefGun })
  return adimlar
}
