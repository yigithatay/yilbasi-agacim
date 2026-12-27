// Advent takvimi: her günün bir kapağı var, kapaklar birleşince kullanıcının bir hayalinin resmi oluşur.
// Açılan kapaklar tarayıcıda (localStorage) durur; veritabanına yazılmaz.
// Demo modunda açılanlar yalnızca bellekte kalır, gerçek günlere karışmaz.
import { useCallback, useEffect, useRef, useState } from 'react'
import SOZLER from '../data/takvim-sozleri.json'
import { ORNEK_MOD, hayalleriGetir, kullaniciId } from './hayaller'
import { demoGunSayisi, gunFarki } from './tarih'

const KARE = 35 // 7x5 (bilgisayar) ya da 5x7 (telefon) kare; artan kareleri iki kat geniş kapaklar doldurur

export function ayinGunSayisi(gun) {
  const [yil, ay] = gun.split('-').map(Number)
  return new Date(yil, ay, 0).getDate()
}

// Kapakların evdeki sırası: gerçek advent takvimi gibi karışık ama ay boyunca hep aynı. [{ gun, genis }]
export function kapaklar(bugun) {
  const [yil, ay] = bugun.split('-').map(Number)
  const n = ayinGunSayisi(bugun)
  let s = yil * 100 + ay
  const gunler = Array.from({ length: n }, (_, i) => i + 1)
  for (let i = n - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[gunler[i], gunler[j]] = [gunler[j], gunler[i]]
  }
  // Geniş kapaklar ilk sıralara yayılır ki kalan boşlukları tekler doldurabilsin
  const genisler = new Set(Array.from({ length: KARE - n }, (_, i) => i * 3))
  return gunler.map((gun, i) => ({ gun, genis: genisler.has(i) }))
}

export function gununSozu(tarih) {
  const [, ay, gun] = tarih.split('-').map(Number)
  return SOZLER[(((ay - 1) % 2) * 31 + gun - 1) % SOZLER.length]
}

// Ayın resmi: fotoğraflı hayaller sırayla. Hiç yoksa null (kış manzarası çizilir).
function ayinHayali(hayaller, bugun) {
  const fotolu = hayaller.filter((g) => g.dream_photo_url).sort((a, b) => a.id.localeCompare(b.id))
  const [yil, ay] = bugun.split('-').map(Number)
  return fotolu[(yil * 12 + ay) % fotolu.length] ?? null
}

function oku(anahtar) {
  try {
    const kayit = JSON.parse(localStorage.getItem(anahtar))
    return { acilan: Array.isArray(kayit?.acilan) ? kayit.acilan : [], gorulen: kayit?.gorulen ?? null }
  } catch {
    return { acilan: [], gorulen: null }
  }
}

function yaz(anahtar, kayit) {
  try {
    // Yalnız son iki ayın kapakları: kayıt büyüyüp gitmesin
    localStorage.setItem(anahtar, JSON.stringify({ ...kayit, acilan: kayit.acilan.slice(-62) }))
  } catch {
    // Gizli sekmede yazılamayabilir; takvim yine çalışır, yalnız hatırlanmaz
  }
}

export function useTakvim(bugun) {
  const anahtar = useRef(null)
  const oncekiGun = useRef(bugun)
  const [acilan, setAcilan] = useState(null) // ['YYYY-MM-DD']; null: henüz okunmadı
  const [acik, setAcik] = useState(false)
  const [hayal, setHayal] = useState(null)

  useEffect(() => {
    let gecerli = true
    const kimlik = ORNEK_MOD ? Promise.resolve('ornek') : kullaniciId()
    kimlik
      .then((id) => {
        if (!gecerli) return
        anahtar.current = `advent-${id}`
        setAcilan(oku(anahtar.current).acilan)
      })
      .catch((e) => console.error('Takvim açılamadı', e))
    return () => {
      gecerli = false
    }
  }, [])

  const goster = useCallback(async () => {
    try {
      setHayal(ayinHayali(await hayalleriGetir(), bugun))
    } catch {
      setHayal(null) // resim gelmese de takvim açılsın
    }
    setAcik(true)
  }, [bugun])

  // Günün ilk girişinde kendiliğinden açılır. Demoda yalnız "Ertesi gün"de: yıl sonuna atlarken araya girmesin.
  const hazir = acilan !== null
  useEffect(() => {
    if (!hazir) return
    const fark = gunFarki(oncekiGun.current, bugun)
    oncekiGun.current = bugun
    const demoda = demoGunSayisi() > 0
    if (demoda ? fark !== 1 : oku(anahtar.current).gorulen === bugun) return
    let sayac
    async function dene() {
      // Başka bir pencere (sönen ateş gibi) açıksa sırasını bekler
      if (document.querySelector('dialog[open]')) {
        sayac = setTimeout(dene, 600)
        return
      }
      // İlk hayalini eklememiş kişinin önüne çıkmaz
      const hayaller = await hayalleriGetir().catch(() => [])
      if (sayac === null || !hayaller.length) return
      if (document.querySelector('dialog[open]')) sayac = setTimeout(dene, 600)
      else goster()
    }
    sayac = setTimeout(dene, 1200)
    return () => {
      clearTimeout(sayac)
      sayac = null
    }
  }, [hazir, bugun, goster])

  function kapat() {
    setAcik(false)
    if (demoGunSayisi() === 0 && anahtar.current) yaz(anahtar.current, { ...oku(anahtar.current), gorulen: bugun })
  }

  function kapakAc(gun) {
    if (acilan.includes(gun)) return
    setAcilan([...acilan, gun])
    if (demoGunSayisi() === 0) {
      const kayit = oku(anahtar.current)
      yaz(anahtar.current, { ...kayit, acilan: [...kayit.acilan, gun] })
    }
  }

  return { acik, goster, kapat, hayal, acilan: acilan ?? [], kapakAc, yeniKapak: hazir && !acilan.includes(bugun) }
}
