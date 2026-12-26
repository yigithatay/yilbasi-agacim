// Yılın Özeti: hayallerden ve giriş günlerinden sayıları çıkarır, paylaşılacak resmi çizer.
import { asilAdimlar, durum } from './hayaller'
import { gunEkle, isoGun, simdi } from './tarih'

// Özet 1 Aralık – 15 Ocak arasında açılır (demo modunda atlanan tarih de sayılır).
export function ozetZamani(bugun) {
  const [, ay, gun] = bugun.split('-').map(Number)
  return ay === 12 || (ay === 1 && gun <= 15)
}

// Ocakta açılan özet biten yıla aittir.
export function ozetYili(bugun) {
  const [yil, ay] = bugun.split('-').map(Number)
  return ay === 1 ? yil - 1 : yil
}

const bitenAdimlar = (hayaller) => hayaller.flatMap((g) => (g.steps ?? []).filter((s) => s.done_at).map((s) => ({ ...s, goal: g })))

export const ozetVar = (hayaller) => bitenAdimlar(hayaller).length > 0

export function enUzunSeri(gunler) {
  let enUzun = 0
  for (const gun of gunler) {
    if (gunler.has(gunEkle(gun, -1))) continue // serinin başı değil
    let sayi = 1
    while (gunler.has(gunEkle(gun, sayi))) sayi++
    enUzun = Math.max(enUzun, sayi)
  }
  return enUzun
}

// Yolculuğun başından bugüne her şey sayılır: aralıkta kurulan hayal, sonraki yılın hayalidir.
export function ozetHesapla(hayaller, gunler) {
  const biten = bitenAdimlar(hayaller)
  const kategoriler = Object.entries(
    biten.reduce((t, s) => ({ ...t, [s.goal.category]: (t[s.goal.category] ?? 0) + 1 }), {}),
  ).sort((a, b) => b[1] - a[1])
  const ilkGun = [...hayaller.map((g) => isoGun(new Date(g.created_at))), ...gunler].sort()[0] ?? isoGun(simdi())

  return {
    ilkGun,
    hayal: hayaller.length,
    tamamlanan: hayaller.filter((g) => ['bitti', 'gerceklesti'].includes(durum(g))).length,
    adim: biten.filter((s) => asilAdimlar(s.goal).some((a) => a.id === s.id)).length,
    surpriz: biten.filter((s) => s.is_surprise).length,
    // "20 dakika çalış: ..." gibi adımlardaki süreler
    dakika: biten.reduce((t, s) => t + Number(s.title.match(/(\d+) dakika/)?.[1] ?? 0), 0),
    kategoriler,
    enUzunSeri: enUzunSeri(gunler),
    toplamGun: gunler.size,
    // Tamamlanan bütün hayaller; gerçek fotoğrafı olmayanlar da sayılır
    gerceklesen: hayaller.filter((g) => ['bitti', 'gerceklesti'].includes(durum(g))),
    neden: [...hayaller].sort((a, b) => bitenAdimlar([b]).length - bitenAdimlar([a]).length).find((g) => g.answers?.neden?.trim()) ?? null,
  }
}

export function sureYaz(dakika) {
  const saat = Math.floor(dakika / 60)
  const kalan = dakika % 60
  return [saat && `${saat} saat`, kalan && `${kalan} dakika`].filter(Boolean).join(' ')
}

// ---- Paylaşılacak resim (1080 × 1920). Hayallerin adı ve fotoğrafı bilerek konmaz. ----

function svgResmi(svg) {
  const kopya = svg.cloneNode(true)
  kopya.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  kopya.setAttribute('width', 700)
  kopya.setAttribute('height', 1100)
  const resim = new Image()
  resim.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(kopya))}`
  return resim.decode().then(() => resim)
}

export async function ozetResmi({ svg, yil, isim, ozet }) {
  const agac = await svgResmi(svg)
  const tuval = document.createElement('canvas')
  tuval.width = 1080
  tuval.height = 1920
  const k = tuval.getContext('2d')
  const YAZI = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

  const zemin = k.createLinearGradient(0, 0, 0, 1920)
  zemin.addColorStop(0, '#06231a')
  zemin.addColorStop(0.5, '#0b3d2e')
  zemin.addColorStop(1, '#0f2a44')
  k.fillStyle = zemin
  k.fillRect(0, 0, 1080, 1920)
  let t = 9
  const r = () => (t = (t * 9301 + 49297) % 233280) / 233280
  for (let i = 0; i < 130; i++) {
    k.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.5})`
    k.beginPath()
    k.arc(r() * 1080, r() * 1920, 1.5 + r() * 5, 0, Math.PI * 2)
    k.fill()
  }

  k.textAlign = 'center'
  k.fillStyle = '#ffffff'
  k.font = `700 76px ${YAZI}`
  k.fillText(isim ? `${isim}, ${yil} özetin` : `${yil} özetim`, 540, 190, 960)
  k.drawImage(agac, 190, 240, 700, 1100)

  const kutular = [
    [ozet.tamamlanan, 'hayal tamamlandı'],
    [ozet.adim, 'adım tamamlandı'],
    [ozet.enUzunSeri, 'gün en uzun seri'],
  ]
  kutular.forEach(([sayi, ad], i) => {
    const x = 60 + i * 325
    k.fillStyle = 'rgba(255,255,255,0.12)'
    k.beginPath()
    k.roundRect(x, 1410, 310, 240, 36)
    k.fill()
    k.fillStyle = '#f2c14e'
    k.font = `800 104px ${YAZI}`
    k.fillText(String(sayi), x + 155, 1540, 280)
    k.fillStyle = '#d1fae5'
    k.font = `500 31px ${YAZI}`
    k.fillText(ad, x + 155, 1605, 285)
  })
  k.fillStyle = '#ffffff'
  k.font = `700 46px ${YAZI}`
  k.fillText('🎄 Yılbaşı Ağacım', 540, 1780)

  const dosya = await new Promise((bitti) => tuval.toBlob(bitti, 'image/png'))
  if (!dosya) throw new Error('Resim hazırlanamadı. Tekrar dene.')
  return new File([dosya], `yil-ozetim-${yil}.png`, { type: 'image/png' })
}
