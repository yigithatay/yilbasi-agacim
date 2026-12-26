// Vision board kolajı: hayallerin fotoğraflarını boşluk kalmadan yan yana dizer ve tuvale çizer.
// Ekrandaki pano da indirilen resim de buradan geçer, sadece boyutları farklıdır.
import { KATEGORI_SIMGE } from '../bilesenler/ortak'

export const BOYUTLAR = {
  pano: { en: 1080, boy: 1440 },
  duvar: { en: 1080, boy: 2340, ad: 'Telefon duvar kâğıdı', dosya: 'vision-board-duvar-kagidi.jpg' },
  story: { en: 1080, boy: 1920, ad: 'Instagram story', dosya: 'vision-board-story.jpg' },
}

// ---- Fotoğraflar ---------------------------------------------------------------
// Bir kez indirilen fotoğraf bellekte kalır. Böylece 1 saatlik imzalı bağlantının süresi
// dolsa bile pano indirilebilir.
const bellek = new Map()

function fotografAl(goal) {
  const anahtar = `${goal.id}|${goal.dream_photo}`
  if (!bellek.has(anahtar)) {
    const istek = resimYukle(goal.dream_photo_url)
    istek.catch(() => bellek.delete(anahtar)) // olmadıysa sonraki sefer yeniden denensin
    bellek.set(anahtar, istek)
  }
  return bellek.get(anahtar)
}

// Başka adresten gelen resmi doğrudan çizersek tarayıcı tuvali kilitler ve resim indirilemez.
// O yüzden önce dosyayı kendimiz indirip sonra çiziyoruz.
async function resimYukle(url) {
  const cevap = await fetch(url, { cache: 'no-store' })
  if (!cevap.ok) throw new Error('Fotoğraf indirilemedi')
  const gecici = URL.createObjectURL(await cevap.blob())
  try {
    const resim = new Image()
    resim.src = gecici
    await resim.decode()
    return resim
  } finally {
    URL.revokeObjectURL(gecici)
  }
}

// [{ goal, resim }]; fotoğrafı olmayan ya da açılamayan hayalde resim null olur.
export function parcalariHazirla(hayaller) {
  return Promise.all(
    hayaller.map(async (goal) => ({
      goal,
      resim: goal.dream_photo_url ? await fotografAl(goal).catch(() => null) : null,
    })),
  )
}

// ---- Yerleşim ------------------------------------------------------------------
// Tohumlu rastgelelik: aynı hayaller her açılışta aynı düzende dursun.
function rastgeleUret(metin) {
  let t = 7
  for (const harf of metin) t = (Math.imul(t, 31) + harf.codePointAt(0)) | 0
  return () => {
    t = (t + 0x6d2b79f5) | 0
    let x = Math.imul(t ^ (t >>> 15), 1 | t)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

const enBoy = ({ resim }) => (resim ? resim.naturalWidth / resim.naturalHeight || 1 : 1)

// Alanı ikiye böler, her yarıyı da böler; her hayale bir dikdörtgen kalana kadar.
function bol(parcalar, x, y, en, boy, r) {
  if (parcalar.length === 1) return [{ ...parcalar[0], x, y, en, boy }]
  const orta = Math.floor(parcalar.length / 2)
  const n = parcalar.length % 2 && r() < 0.5 ? orta + 1 : orta
  const pay = n / parcalar.length + (r() - 0.5) * 0.16
  const ilk = parcalar.slice(0, n)
  const son = parcalar.slice(n)
  if (r() < en / (en + boy) + (en > boy ? 0.2 : -0.2)) {
    return [...bol(ilk, x, y, en * pay, boy, r), ...bol(son, x + en * pay, y, en * (1 - pay), boy, r)]
  }
  return [...bol(ilk, x, y, en, boy * pay, r), ...bol(son, x, y + boy * pay, en, boy * (1 - pay), r)]
}

// Çok sayıda düzen dener, fotoğrafların en az kırpıldığını seçer.
export function yerlestir(parcalar, { en, boy }) {
  if (parcalar.length === 0) return []
  const r = rastgeleUret(parcalar.map((p) => p.goal.id).join())
  let enIyi = null
  let enAz = Infinity
  for (let i = 0; i < 300; i++) {
    const sira = parcalar.map((p) => [r(), p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p)
    const kutular = bol(sira, 0, 0, en, boy, r)
    const puan = kutular.reduce((t, k) => t + Math.log(k.en / k.boy / enBoy(k)) ** 2, 0)
    if (puan < enAz) {
      enAz = puan
      enIyi = kutular
    }
  }
  return enIyi
}

// ---- Çizim ---------------------------------------------------------------------
const YAZI = 'Georgia, "Times New Roman", serif'
const KAGITLAR = {
  spor: ['#d9e4d4', '#26402f'],
  egitim: ['#e9dcc6', '#4a3522'],
  para: ['#efe3b8', '#4b3d10'],
  seyahat: ['#d3e0e8', '#203a4a'],
}

// Metni verilen genişliğe göre satırlara böler; sığmayanı "…" ile keser.
function satirlar(kalem, metin, en, enCok) {
  const sonuc = ['']
  for (const kelime of metin.trim().split(/\s+/)) {
    const son = sonuc[sonuc.length - 1]
    const deneme = son ? `${son} ${kelime}` : kelime
    if (!son || kalem.measureText(deneme).width <= en) sonuc[sonuc.length - 1] = deneme
    else sonuc.push(kelime)
  }
  const tasti = sonuc.length > enCok
  return sonuc.slice(0, enCok).map((satir, i) => {
    let s = satir
    const devam = tasti && i === enCok - 1
    if (!devam && kalem.measureText(s).width <= en) return s
    while (s && kalem.measureText(`${s}…`).width > en) s = s.slice(0, -1)
    return `${s.trimEnd()}…`
  })
}

function yaziYaz(kalem, liste, x, ortaY, aralik) {
  kalem.textAlign = 'center'
  kalem.textBaseline = 'middle'
  liste.forEach((s, i) => kalem.fillText(s, x, ortaY + (i - (liste.length - 1) / 2) * aralik))
}

function golge(kalem, acik) {
  kalem.shadowColor = acik ? 'rgba(0,0,0,0.4)' : 'transparent'
  kalem.shadowBlur = acik ? 18 : 0
  kalem.shadowOffsetY = acik ? 4 : 0
}

function parcaCiz(kalem, { goal, resim, x, y, en, boy }) {
  const [zemin, murekkep] = KAGITLAR[goal.category] ?? KAGITLAR.egitim
  // Kenarlardan biraz taşır: fotoğraflar üst üste yapıştırılmış gibi durur, arada çizgi kalmaz.
  const T = 8
  golge(kalem, true)
  kalem.fillStyle = zemin
  kalem.fillRect(x - T, y - T, en + 2 * T, boy + 2 * T)
  golge(kalem, false)

  if (resim) {
    const [e, b] = [en + 2 * T, boy + 2 * T]
    const olcek = Math.max(e / resim.naturalWidth, b / resim.naturalHeight)
    const [re, rb] = [resim.naturalWidth * olcek, resim.naturalHeight * olcek]
    kalem.save()
    kalem.beginPath()
    kalem.rect(x - T, y - T, e, b)
    kalem.clip() // kutudan taşan kısım görünmesin
    kalem.drawImage(resim, x + (en - re) / 2, y + (boy - rb) / 2, re, rb)
    kalem.restore()
    return
  }
  // Fotoğrafı olmayan hayal renkli kâğıtta yazıyla durur.
  const boyut = Math.max(24, Math.min(58, en / 9, boy / 6))
  kalem.fillStyle = murekkep
  kalem.font = `${boyut * 1.5}px ${YAZI}`
  yaziYaz(kalem, [KATEGORI_SIMGE[goal.category] ?? '✨'], x + en / 2, y + boy / 2 - boyut * 1.9, 0)
  kalem.font = `${boyut}px ${YAZI}`
  yaziYaz(kalem, satirlar(kalem, goal.title, en * 0.82, 3), x + en / 2, y + boy / 2 + boyut * 0.8, boyut * 1.3)
}

// "Neden önemli?" cevabı, fotoğrafın alt köşesinde küçük bir not kâğıdı.
function notCiz(kalem, { goal, x, y, en, boy }, solda) {
  const boyut = Math.max(22, Math.min(36, en / 14))
  kalem.font = `italic ${boyut}px ${YAZI}`
  const liste = satirlar(kalem, goal.answers.neden, Math.min(en * 0.6, 420), 3)
  const ke = Math.max(...liste.map((s) => kalem.measureText(s).width)) + boyut * 1.8
  const kb = liste.length * boyut * 1.35 + boyut * 1.4
  const kx = solda ? x + en * 0.06 : x + en * 0.94 - ke
  const ky = y + boy - kb - Math.min(50, boy * 0.08)
  golge(kalem, true)
  kalem.fillStyle = '#f6f0e4'
  kalem.fillRect(kx, ky, ke, kb)
  golge(kalem, false)
  kalem.fillStyle = '#3d3128'
  yaziYaz(kalem, liste, kx + ke / 2, ky + kb / 2, boyut * 1.35)
}

export function kolajCiz(tuval, kutular, { en, boy }, notlar = true) {
  tuval.width = en
  tuval.height = boy
  const kalem = tuval.getContext('2d')
  kutular.forEach((k) => parcaCiz(kalem, k))
  if (!notlar) return
  kutular
    .filter((k) => k.resim && k.goal.answers?.neden?.trim() && k.en > 200 && k.boy > 260)
    .slice(0, 6)
    .forEach((k, i) => notCiz(kalem, k, i % 2 === 0))
}

// İndirilecek JPG dosyası.
export async function kolajDosyasi(hayaller, boyutAdi, notlar) {
  const olcu = BOYUTLAR[boyutAdi]
  const tuval = document.createElement('canvas')
  kolajCiz(tuval, yerlestir(await parcalariHazirla(hayaller), olcu), olcu, notlar)
  const jpg = await new Promise((bitti) => tuval.toBlob(bitti, 'image/jpeg', 0.92))
  if (!jpg) throw new Error('Resim hazırlanamadı. Tekrar dene.')
  return new File([jpg], olcu.dosya, { type: 'image/jpeg' })
}
