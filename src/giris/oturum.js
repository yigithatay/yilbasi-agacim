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
  over_email_send_rate_limit: 'Çok fazla kayıt denendi. Bir süre sonra tekrar dene.',
}

function turkceHata(error) {
  if (HATALAR[error.code]) return HATALAR[error.code]
  if (error.name === 'AuthRetryableFetchError') {
    return 'Sunucuya ulaşılamadı. İnternetini kontrol edip tekrar dene.'
  }
  console.error(error)
  return 'Bir şeyler ters gitti. Tekrar dene.'
}

// Üç fonksiyon da sorun varsa gösterilecek mesajı, yoksa null döndürür.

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

// Oturum her değiştiğinde (sayfa açılışı, giriş, çıkış) haber verir.
// Kullanıcı varsa { id, email, ... }, yoksa null gelir.
// Dönen fonksiyon dinlemeyi bırakır.
export function oturumuDinle(haberVer) {
  const { data } = supabase.auth.onAuthStateChange((_olay, session) => {
    haberVer(session?.user ?? null)
  })
  return () => data.subscription.unsubscribe()
}
