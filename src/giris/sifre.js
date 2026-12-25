// Şifre kuralları tek yerde: ekrandaki liste de kontrol de buradan okur.
// Asıl zorlayan taraf Supabase'deki "Password requirements" ayarıdır, çünkü
// tarayıcıdaki kontrol aşılabilir. İkisi aynı kalmalı.
// Supabase ç, ğ, ş gibi Türkçe harfleri büyük/küçük harf saymadığı için burada da saymıyoruz.
const ISARETLER = '!@#$%^&*()_+-=[]{};\'\\:"|<>?,./`~'

export const SIFRE_KURALLARI = [
  { ad: 'En az 8 karakter', uyar: (s) => s.length >= 8 },
  { ad: 'Büyük harf (A-Z)', uyar: (s) => /[A-Z]/.test(s) },
  { ad: 'Küçük harf (a-z)', uyar: (s) => /[a-z]/.test(s) },
  { ad: 'Rakam', uyar: (s) => /[0-9]/.test(s) },
  { ad: 'İşaret (örn. ! ? . * -)', uyar: (s) => [...s].some((k) => ISARETLER.includes(k)) },
]

export const sifreUygun = (sifre) => SIFRE_KURALLARI.every((k) => k.uyar(sifre))
