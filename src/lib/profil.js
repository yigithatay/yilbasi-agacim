// Profil bilgileri (isim, soyisim, yaş, iş): okuma, kaydetme ve profil değişince haber verme.
// Tablo: profiles, her kullanıcının tek satırı var (supabase/03-profil.sql).
import { useEffect, useState } from 'react'
import { ORNEK_MOD } from './hayaller'

export const BOS_PROFIL = { first_name: '', last_name: '', age: '', job: '' }

let ornekProfil = { first_name: 'Deniz', last_name: 'Yılmaz', age: 20, job: 'Öğrenci' }

// Profil kaydedilince üst menüdeki isim ve hatırlatma da yenilensin diye.
const dinleyenler = new Set()

// Kayıt olurken oturum, profil yazılmadan bir an önce açılır. Profili okuyan ekranlar
// bu işin bitmesini bekler, yoksa yeni üyeye "profilini tamamla" denirdi.
let suren = Promise.resolve()

async function tablo() {
  const { supabase } = await import('./supabase')
  return supabase.from('profiles')
}

// Profil yoksa null döner (bu özellikten önce açılmış hesaplar).
export async function profilGetir() {
  if (ORNEK_MOD) return ornekProfil
  await suren
  // Süzmeye gerek yok: RLS kuralı yalnızca kullanıcının kendi satırını gösterir.
  const { data, error } = await (await tablo()).select('first_name, last_name, age, job').maybeSingle()
  if (error) {
    console.error(error)
    throw new Error('Profilin yüklenemedi. Tekrar dene.')
  }
  return data
}

export async function profilKaydet(form) {
  const profil = {
    first_name: form.first_name.trim(),
    last_name: form.last_name.trim(),
    age: Number(form.age),
    job: form.job.trim(),
  }
  if (!profil.first_name || !profil.last_name || !profil.job) throw new Error('Bütün alanları doldur.')

  if (ORNEK_MOD) {
    ornekProfil = profil
  } else {
    // upsert: satır yoksa ekler, varsa günceller. user_id'yi veritabanı kendisi yazar.
    const { error } = await (await tablo()).upsert(profil, { onConflict: 'user_id' })
    if (error) {
      console.error(error)
      throw new Error('Profilin kaydedilemedi. Tekrar dene.')
    }
  }
  dinleyenler.forEach((haberVer) => haberVer(profil))
  return profil
}

// islem bitene kadar profilGetir bekler. Kayıt sırasında kullanılır.
export function profilBeklet(islem) {
  suren = islem.catch(() => {})
  return islem
}

// { profil, hata }: profil undefined ise yükleniyor, null ise henüz doldurulmamış.
export function useProfil() {
  const [profil, setProfil] = useState(undefined)
  const [hata, setHata] = useState(null)

  useEffect(() => {
    let gecerli = true
    dinleyenler.add(setProfil)
    profilGetir()
      .then((p) => gecerli && setProfil(p))
      .catch((e) => gecerli && setHata(e.message))
    return () => {
      gecerli = false
      dinleyenler.delete(setProfil)
    }
  }, [])

  return { profil, hata }
}
