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
