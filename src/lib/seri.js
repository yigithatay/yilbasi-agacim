// Gün serisi (streak): hangi günler girildi, seri kaç gün, koptu mu?
//
// Tabloda yalnızca girilen günler durur (checkins: user_id, date). Seri sayısını
// kaydetmiyoruz, her seferinde günlerden hesaplıyoruz. Böylece sayı hiç yanlış kalamaz.
import * as ornek from '../data/ornekVeri'
import { ORNEK_MOD } from './hayaller'
import { demoGunSayisi, gunEkle, gunFarki, isoGun } from './tarih'

// ---- Hesap (veritabanından bağımsız) -------------------------------------------

// "gun" ile biten, arada boşluk olmayan gün sayısı
export function seriUzunlugu(gunler, gun) {
  let sayi = 0
  while (gunler.has(gun)) {
    sayi++
    gun = gunEkle(gun, -1)
  }
  return sayi
}

// Bugünden önceki son girişe bakar. Arada boş gün varsa { eskiSeri, kacanGun }, yoksa null.
export function kopusBul(gunler, bugun) {
  const onceki = [...gunler].filter((g) => g < bugun).sort().at(-1)
  if (!onceki) return null // ilk giriş, kopacak seri yok
  const kacanGun = gunFarki(onceki, bugun) - 1
  return kacanGun > 0 ? { eskiSeri: seriUzunlugu(gunler, onceki), kacanGun } : null
}

// ---- Kayıt ---------------------------------------------------------------------

// Örnek modun girişleri: ornekVeri'deki günler, sonuncusu düne gelecek şekilde kaydırılır.
const ornekGunler = new Set()
if (ORNEK_MOD) {
  const fark = gunFarki(ornek.checkins.at(-1).date, gunEkle(isoGun(new Date()), -1))
  ornek.checkins.forEach((c) => ornekGunler.add(gunEkle(c.date, fark)))
}

// Demo modunda "girilen" günler yalnızca burada durur, veritabanına yazılmaz.
// Yoksa denemeden sonra kullanıcının gerçek serisi gelecekteki günlerle bozulurdu.
const demoGunler = new Set()

export function demoGunleriEkle(gunler) {
  gunler.forEach((g) => demoGunler.add(g))
}

export function demoGunleriSil() {
  demoGunler.clear()
}

async function kayitliGunler() {
  if (ORNEK_MOD) return new Set(ornekGunler)
  const { supabase } = await import('./supabase')
  // Kimin günleri olduğunu yazmıyoruz: RLS zaten yalnız kendi satırlarımızı döndürür.
  const { data, error } = await supabase.from('checkins').select('date').order('date', { ascending: false })
  if (error) throw error
  return new Set(data.map((c) => c.date))
}

async function gunuKaydet(gun) {
  if (ORNEK_MOD) {
    ornekGunler.add(gun)
    return
  }
  const { supabase } = await import('./supabase')
  // Gün zaten varsa (ör. ikinci sekme) hata vermeden geçer.
  const { error } = await supabase
    .from('checkins')
    .upsert({ date: gun }, { onConflict: 'user_id,date', ignoreDuplicates: true })
  if (error) throw error
}

async function girisYap(bugun, demo) {
  const gunler = await kayitliGunler()
  if (demo) {
    gunler.add(isoGun(new Date())) // demoyu açan kişi gerçek bugün de burada
    demoGunler.forEach((g) => gunler.add(g))
  }
  // Uyarı günde bir kez: bugün zaten kayıtlıysa daha önce gösterilmiştir.
  const kopus = gunler.has(bugun) ? null : kopusBul(gunler, bugun)
  if (demo) demoGunler.add(bugun)
  else if (!gunler.has(bugun)) await gunuKaydet(bugun)
  gunler.add(bugun)
  return { gunler, seri: seriUzunlugu(gunler, bugun), kopus }
}

// Aynı anda gelen iki istek tek işlem olur. React geliştirme modunda her effect'i
// iki kez çalıştırır; bu olmasa ikinci çalışma uyarıyı kaçırırdı.
let suren = null

// Bugünü "girildi" diye işaretler. Döner: { gunler: Set, seri, kopus }
export function bugunuIsaretle(bugun) {
  const demo = demoGunSayisi() > 0
  if (suren?.bugun !== bugun || suren.demo !== demo) {
    const istek = { bugun, demo }
    istek.sonuc = girisYap(bugun, demo).finally(() => {
      if (suren === istek) suren = null
    })
    suren = istek
  }
  return suren.sonuc
}
