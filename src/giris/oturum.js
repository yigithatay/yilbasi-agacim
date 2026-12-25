// Kayıt, giriş ve çıkış işlemleri. Supabase ile konuşan tek yer burası,
// ekran dosyaları yalnızca bu fonksiyonları çağırır.
import { supabase } from '../lib/supabase'
import { profilBeklet, profilKaydet } from '../lib/profil'

// Supabase hataları İngilizce ve kodlu döner, kullanıcıya Türkçesini gösteriyoruz.
const HATALAR = {
  // Hangisinin yanlış olduğunu bilerek söylemiyoruz: söylersek yabancı biri
  // e-posta deneyerek kimin üye olduğunu öğrenebilir.
  invalid_credentials: 'E-posta veya şifre hatalı.',
  user_already_exists: 'Bu e-postayla bir hesap var. Giriş yapmayı dene.',
  email_exists: 'Bu e-postayla bir hesap var. Giriş yapmayı dene.',
  weak_password: 'Bu şifre çok zayıf. Büyük harf, küçük harf, rakam ve işaret içeren bir şifre dene.',
  email_address_invalid: 'Bu e-posta adresi kabul edilmedi. Başka bir adres dene.',
  validation_failed: 'E-posta adresini kontrol et.',
  email_not_confirmed: 'Bu hesabın e-postası henüz onaylanmamış.',
  signup_disabled: 'Şu anda yeni kayıt alınmıyor.',
  email_provider_disabled: 'E-postayla giriş şu anda kapalı.',
  over_request_rate_limit: 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.',
  over_email_send_rate_limit: 'Çok fazla e-posta istendi. Bir süre sonra tekrar dene.',
  email_address_not_authorized: 'Şu anda bu adrese e-posta gönderemiyoruz.',
  same_password: 'Yeni şifren eskisinden farklı olmalı.',
  mfa_verification_failed: 'Kod yanlış ya da süresi doldu. Uygulamadaki yeni kodu dene.',
  mfa_challenge_expired: 'Kodun süresi doldu. Uygulamadaki yeni kodu dene.',
}

export function turkceHata(error) {
  if (HATALAR[error.code]) return HATALAR[error.code]
  if (error.name === 'AuthRetryableFetchError') {
    return 'Sunucuya ulaşılamadı. İnternetini kontrol edip tekrar dene.'
  }
  console.error(error)
  return 'Bir şeyler ters gitti. Tekrar dene.'
}

// Aşağıdaki fonksiyonlar sorun varsa gösterilecek mesajı, yoksa null döndürür.

export function kayitOl(email, password, profil) {
  return profilBeklet(hesapAc(email, password, profil))
}

async function hesapAc(email, password, profil) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) return turkceHata(error)
  // Oturum gelmediyse Supabase'de "Confirm email" açık kalmış demektir.
  if (!data.session) return 'Hesabın açıldı. Giriş yapmadan önce e-postana gelen bağlantıya tıkla.'
  try {
    await profilKaydet(profil)
  } catch {
    // Hesap açıldı, yalnızca profil yazılamadı. Kişiyi durdurmuyoruz:
    // uygulama içindeki "Profilini tamamla" hatırlatması tekrar sorar.
  }
  return null
}

export async function girisYap(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  return error ? turkceHata(error) : null
}

export async function cikisYap() {
  // 'local': yalnız bu cihazdan çıkar, diğer cihazlardaki oturum açık kalır.
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  return error ? turkceHata(error) : null
}

// Sıfırlama bağlantısını e-postayla yollar. Hesap olmasa da hata dönmez:
// yoksa yabancı biri e-posta deneyerek kimin üye olduğunu öğrenebilirdi.
export async function sifirlamaIste(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
  return error ? turkceHata(error) : null
}

export async function sifreDegistir(password) {
  const { error } = await supabase.auth.updateUser({ password })
  return error ? turkceHata(error) : null
}

// Sıfırlama bağlantısı siteyi, adresin sonunda #...&type=recovery ile açar. Supabase bunu okuyup
// oturumu açar ve adresi temizler; o yüzden sayfa yüklenirken biz de bakıp aklımızda tutuyoruz.
const adres = new URLSearchParams(window.location.hash.slice(1))
let sifreYenileniyor = adres.get('type') === 'recovery'

// Bağlantı bozuk ya da süresi dolmuşsa giriş ekranında gösterilecek mesaj.
export const baglantiHatasi = adres.has('error_code')
  ? 'Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Yeni bir bağlantı iste.'
  : null

let sonOturum = null
let dinleyen = null

export function sifreYenilemeBitti() {
  sifreYenileniyor = false
  dinleyen?.(durumCikar(sonOturum))
}

// Kişi iki faktörü açmışsa ve bu oturumda kod girilmediyse true.
// Oturum anahtarının (JWT) içindeki "aal" alanı: aal1 yalnızca şifre, aal2 şifre ve kod.
function kodGerekli(session) {
  if (!session.user.factors?.some((f) => f.status === 'verified')) return false
  const govde = session.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(atob(govde)).aal !== 'aal2'
}

function durumCikar(session) {
  if (!session) return { kullanici: null }
  return { kullanici: session.user, kodGerekli: kodGerekli(session), sifreYenileniyor }
}

// Oturum her değiştiğinde (sayfa açılışı, giriş, kod girme, çıkış) haber verir:
// { kullanici, kodGerekli, sifreYenileniyor }. Giriş yoksa kullanici null gelir.
// Dönen fonksiyon dinlemeyi bırakır.
export function oturumuDinle(haberVer) {
  dinleyen = haberVer
  const { data } = supabase.auth.onAuthStateChange((olay, session) => {
    if (olay === 'PASSWORD_RECOVERY') sifreYenileniyor = true
    if (olay === 'SIGNED_OUT') sifreYenileniyor = false
    sonOturum = session
    haberVer(durumCikar(session))
  })
  return () => data.subscription.unsubscribe()
}
