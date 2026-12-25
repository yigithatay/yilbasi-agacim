// Uygulamanın "bugün"ü. B'nin demo modu tarihi ileri almak için
// yalnızca gunKaydir() fonksiyonunu çağırması yeterli.
let kayma = 0 // gün

export function gunKaydir(gun) {
  kayma += gun
}

export function simdi() {
  return new Date(Date.now() + kayma * 86400000)
}

// 'YYYY-MM-DD' (yerel saate göre)
export function isoGun(tarih = simdi()) {
  const y = tarih.getFullYear()
  const a = String(tarih.getMonth() + 1).padStart(2, '0')
  const g = String(tarih.getDate()).padStart(2, '0')
  return `${y}-${a}-${g}`
}

export function gunEkle(iso, gun) {
  const [y, a, g] = iso.split('-').map(Number)
  return isoGun(new Date(y, a - 1, g + gun))
}

export function gunFarki(isoA, isoB) {
  const [y1, a1, g1] = isoA.split('-').map(Number)
  const [y2, a2, g2] = isoB.split('-').map(Number)
  return Math.round((new Date(y2, a2 - 1, g2) - new Date(y1, a1 - 1, g1)) / 86400000)
}

export function guzelTarih(iso) {
  if (!iso) return ''
  const [y, a, g] = iso.slice(0, 10).split('-').map(Number)
  return new Date(y, a - 1, g).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}
<<<<<<< HEAD
=======

// Adım tarihleri:
// - "Ne zamana kadar" varsa adımlar bugünden o güne eşit aralıkla dağılır, son adım hedef gündür.
// - "Haftada kaç gün" az ise adımlar arasında en az 7/gün kadar boşluk bırakılır
//   (haftada 1 gün ayıran kişiye 2 günde bir adım verilmez).
// - Hedef tarihi yoksa ara, ayrılan güne göre belirlenir.
export function adimTarihleri(adimSayisi, neZaman, haftadaGun) {
  const bugun = isoGun()
  const gun = Math.max(1, Math.min(7, Number(haftadaGun) || 2))
  const enAzAra = Math.ceil(7 / gun) // 7 gün → 1, 3 gün → 3, 1 gün → 7

  if (neZaman && gunFarki(bugun, neZaman) > 0) {
    const toplam = gunFarki(bugun, neZaman)
    const ara = Math.max(toplam / adimSayisi, enAzAra)
    return Array.from({ length: adimSayisi }, (_, i) =>
      i === adimSayisi - 1 ? neZaman : gunEkle(bugun, Math.min(toplam, Math.round(ara * (i + 1)))),
    )
  }
  return Array.from({ length: adimSayisi }, (_, i) => gunEkle(bugun, enAzAra * 2 * (i + 1)))
}
>>>>>>> dbec5b6786f2ff2b00d99e29cbd79c8e541c09b0
