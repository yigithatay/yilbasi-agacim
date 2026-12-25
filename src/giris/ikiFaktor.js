// İki faktörlü doğrulama (TOTP): telefondaki uygulama 30 saniyede bir yeni kod üretir.
// Hata varsa Türkçe mesaj döner ya da { hata } içinde gelir.
import { supabase } from '../lib/supabase'
import { turkceHata } from './oturum'

export async function ikiFaktorAcikMi() {
  const { data, error } = await supabase.auth.mfa.listFactors()
  if (error) return { hata: turkceHata(error) }
  return { acik: data.totp.length > 0 } // totp listesinde yalnızca doğrulanmış olanlar var
}

// Kurulumu başlatır: { id, qr, anahtar, baglanti }. Kod girilene kadar iki faktör açılmış sayılmaz.
export async function kurulumBaslat() {
  const liste = await supabase.auth.mfa.listFactors()
  if (liste.error) return { hata: turkceHata(liste.error) }
  // Yarıda bırakılmış eski kurulumları temizle, yoksa Supabase aynı adı ikinci kez kabul etmez.
  for (const f of liste.data.all.filter((f) => f.factor_type === 'totp' && f.status === 'unverified')) {
    await supabase.auth.mfa.unenroll({ factorId: f.id })
  }
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', issuer: 'Yilbasi Agacim' }) // Türkçe harf kare kodu sıklaştırıyor
  if (error) return { hata: turkceHata(error) }
  return { id: data.id, qr: data.totp.qr_code, anahtar: data.totp.secret, baglanti: data.totp.uri }
}

// factorId verilmezse kullanıcının açık olan doğrulaması kullanılır (giriş sırasında).
export async function koduDogrula(kod, factorId) {
  if (!factorId) {
    const { data, error } = await supabase.auth.mfa.listFactors()
    if (error) return turkceHata(error)
    factorId = data.totp[0]?.id
    // Başka bir cihazdan kapatılmış olabilir: oturumu tazeleyince kod ekranı kendiliğinden gider.
    if (!factorId) {
      const { error: hata } = await supabase.auth.refreshSession()
      return hata ? turkceHata(hata) : null
    }
  }
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: kod })
  return error ? turkceHata(error) : null
}

export async function ikiFaktorKapat() {
  const { data, error } = await supabase.auth.mfa.listFactors()
  if (error) return turkceHata(error)
  for (const f of data.totp) {
    const sonuc = await supabase.auth.mfa.unenroll({ factorId: f.id })
    if (sonuc.error) return turkceHata(sonuc.error)
  }
  await supabase.auth.refreshSession() // oturumdaki eski bilgi hemen yenilensin
  return null
}
