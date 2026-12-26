// Gelecekteki kendine mektuplar: istediği kadar yazar, hepsi yıl sonunda açılır.
// Tablo: letters (supabase/05-mektup.sql).
import { ORNEK_MOD } from './hayaller'
import { isoGun } from './tarih'

export const MEKTUP_EN_COK = 2000 // harf
export const BASLIK_EN_COK = 60

let ornekMektuplar = [
  { id: 'm1', title: 'Pes etmek istersen', body: 'Sevgili ben,\n\nBu yıl zor günler de oldu, biliyorum. Ama buraya kadar geldin. Yazarken hayal ettiğin yere bak, bir de şimdi durduğun yere.\n\nKendinle gurur duy.', written_on: '2026-12-20', opens_on: '2027-12-31' },
]

async function tablo() {
  const { supabase } = await import('./supabase')
  return supabase.from('letters')
}

function hataVer(error, mesaj) {
  if (error) {
    console.error(error)
    throw new Error(mesaj)
  }
}

// Mektup yıl sonunda açılır. Aralıkta yazılan, gelecek yılın sonunu bekler (hayaller yeni yıl için).
export function mektupAcilisi(bugun) {
  const [yil, ay] = bugun.split('-').map(Number)
  return `${ay === 12 ? yil + 1 : yil}-12-31`
}

export const acilabilir = (mektup, bugun) => bugun >= mektup.opens_on

// En yeni mektup başta
export async function mektuplariGetir() {
  if (ORNEK_MOD) return [...ornekMektuplar]
  const { data, error } = await (await tablo()).select('*').order('created_at', { ascending: false })
  hataVer(error, 'Mektup kutun açılamadı. Tekrar dene.')
  return data
}

export async function mektupMuhurle({ title, body }) {
  const bugun = isoGun()
  const mektup = { title: title.trim() || null, body: body.trim(), written_on: bugun, opens_on: mektupAcilisi(bugun) }
  if (ORNEK_MOD) {
    const yeni = { ...mektup, id: crypto.randomUUID() }
    ornekMektuplar = [yeni, ...ornekMektuplar]
    return yeni
  }
  const { data, error } = await (await tablo()).insert(mektup).select().single()
  hataVer(error, 'Mektup mühürlenemedi. Tekrar dene.')
  return data
}

export async function mektupSil(id) {
  if (ORNEK_MOD) {
    ornekMektuplar = ornekMektuplar.filter((m) => m.id !== id)
    return
  }
  const { error } = await (await tablo()).delete().eq('id', id)
  hataVer(error, 'Mektup silinemedi. Tekrar dene.')
}
