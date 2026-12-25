// Hayaller ve adımlarla ilgili bütün veri işlemleri burada.
// Ekranlar yalnızca bu fonksiyonları çağırır; Supabase'i doğrudan kullanmaz.
//
// İki mod var:
//  - Gerçek mod: Supabase'e bağlanır (.env.local gerekir).
//  - Örnek mod ("npm run ornek"): src/data/ornekVeri.js'teki verilerle, bellekte çalışır.
//    Veritabanı hazır olmadan ekranları denemek için.
import * as ornek from '../data/ornekVeri'
<<<<<<< HEAD
import { isoGun, simdi } from './tarih'
=======
import { adimTarihleri, isoGun, simdi } from './tarih'
>>>>>>> dbec5b6786f2ff2b00d99e29cbd79c8e541c09b0

export const ORNEK_MOD = import.meta.env.MODE === 'ornek' // "npm run ornek" bu modu açar

const DEPO = 'photos'
const IZINLI_TURLER = ['image/jpeg', 'image/png', 'image/webp']
const EN_BUYUK = 5 * 1024 * 1024 // 5 MB, veritabanındaki sınırla aynı

// supabase.js anahtar yoksa hata fırlatıyor; örnek modda hiç yüklemiyoruz.
let _sb
async function sb() {
  if (!_sb) _sb = (await import('./supabase')).supabase
  return _sb
}

async function kullaniciId() {
  const { data } = await (await sb()).auth.getSession()
  const id = data.session?.user?.id
  if (!id) throw new Error('Oturum kapanmış. Tekrar giriş yap.')
  return id
}

function hataVer(error) {
  if (error) {
    console.error(error)
    throw new Error('Bir şeyler ters gitti. Tekrar dene.')
  }
}

// ---- Örnek mod için bellek ------------------------------------------------
const bellek = {
  goals: structuredClone(ornek.goals),
  steps: structuredClone(ornek.steps),
}

// ---- Fotoğraf ----------------------------------------------------------------

// Dosyayı yüklemeden önce kontrol eder; sorun varsa mesaj döndürür.
export function fotografKontrol(dosya) {
  if (!dosya) return null
  if (!IZINLI_TURLER.includes(dosya.type)) return 'Yalnızca JPG, PNG veya WebP fotoğraf yükleyebilirsin.'
  if (dosya.size > EN_BUYUK) return 'Fotoğraf en çok 5 MB olabilir.'
  return null
}

async function fotografYukle(dosya) {
  const hata = fotografKontrol(dosya)
  if (hata) throw new Error(hata)
  if (ORNEK_MOD) return { yol: `ornek/${dosya.name}`, url: URL.createObjectURL(dosya) }

  const uid = await kullaniciId()
  const uzanti = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[dosya.type]
  const yol = `${uid}/${crypto.randomUUID()}.${uzanti}` // ilk klasör kullanıcının id'si olmak zorunda
  const { error } = await (await sb()).storage.from(DEPO).upload(yol, dosya, { contentType: dosya.type })
  hataVer(error)
  return { yol, url: await imzaliBaglanti(yol) }
}

async function imzaliBaglanti(yol) {
  const { data, error } = await (await sb()).storage.from(DEPO).createSignedUrl(yol, 60 * 60)
  hataVer(error)
  return data.signedUrl
}

// Depo gizli olduğu için fotoğraflar 1 saatlik imzalı bağlantıyla gösterilir.
async function baglantilariEkle(goals) {
  const yollar = goals.flatMap((g) => [g.dream_photo, g.real_photo]).filter(Boolean)
  if (yollar.length === 0) return goals.map((g) => ({ ...g, dream_photo_url: null, real_photo_url: null }))
  const { data, error } = await (await sb()).storage.from(DEPO).createSignedUrls(yollar, 60 * 60)
  hataVer(error)
  const url = Object.fromEntries(data.map((d) => [d.path, d.signedUrl]))
  return goals.map((g) => ({
    ...g,
    dream_photo_url: url[g.dream_photo] ?? null,
    real_photo_url: url[g.real_photo] ?? null,
  }))
}

// ---- Hayaller ----------------------------------------------------------------

// Bütün hayaller, her birinin adımlarıyla: [{...goal, steps: [...]}]
export async function hayalleriGetir() {
  if (ORNEK_MOD) {
    return bellek.goals.map((g) => ({
      ...g,
      steps: bellek.steps.filter((s) => s.goal_id === g.id).sort((a, b) => a.step_order - b.step_order),
    }))
  }
  const s = await sb()
  const { data, error } = await s
    .from('goals')
    .select('*, steps(*)')
    .order('created_at', { ascending: true })
    .order('step_order', { referencedTable: 'steps', ascending: true })
  hataVer(error)
  return baglantilariEkle(data)
}

export async function hayalGetir(id) {
  return (await hayalleriGetir()).find((g) => g.id === id) ?? null
}

export async function hayalEkle({ title, category, fotograf }) {
  const foto = fotograf ? await fotografYukle(fotograf) : null
  if (ORNEK_MOD) {
    const g = {
      id: crypto.randomUUID(),
      user_id: 'ornek',
      title,
      category,
      dream_photo: foto?.yol ?? null,
      dream_photo_url: foto?.url ?? null,
      real_photo: null,
      real_photo_url: null,
      answers: {},
      chosen_option: null,
      created_at: simdi().toISOString(),
    }
    bellek.goals.push(g)
    return g
  }
  const { data, error } = await (await sb())
    .from('goals')
    .insert({ title, category, dream_photo: foto?.yol ?? null })
    .select()
    .single()
  hataVer(error)
  return data
}

export async function hayalSil(goal) {
  if (ORNEK_MOD) {
    bellek.goals = bellek.goals.filter((g) => g.id !== goal.id)
    bellek.steps = bellek.steps.filter((s) => s.goal_id !== goal.id)
    return
  }
  const s = await sb()
  const fotolar = [goal.dream_photo, goal.real_photo].filter(Boolean)
  if (fotolar.length) await s.storage.from(DEPO).remove(fotolar)
  const { error } = await s.from('goals').delete().eq('id', goal.id) // adımlar da silinir
  hataVer(error)
}

<<<<<<< HEAD
// Cevapları ve seçilen yolu kaydeder, adımları oluşturur.
// adimlar: adimlariUret()'in döndürdüğü [{ title, due_date }]
export async function yolSec(goal, answers, secenekId, adimlar) {
  const yeniAdimlar = adimlar.map(({ title, due_date }, i) => ({
    goal_id: goal.id,
    step_order: i + 1,
    title: title.slice(0, 200), // veritabanı sınırı
    due_date,
=======
// Cevapları ve seçilen yolu kaydeder, yolun adımlarını tarihleriyle oluşturur.
// adimBasliklari: seçilen yolun adım metinleri (sorular.json'dan)
export async function yolSec(goal, answers, secenekId, adimBasliklari) {
  const tarihler = adimTarihleri(adimBasliklari.length, answers.ne_zaman, answers.haftada_gun)
  const yeniAdimlar = adimBasliklari.map((title, i) => ({
    goal_id: goal.id,
    step_order: i + 1,
    title,
    due_date: tarihler[i],
>>>>>>> dbec5b6786f2ff2b00d99e29cbd79c8e541c09b0
    done_at: null,
    is_surprise: false,
  }))

  if (ORNEK_MOD) {
    const g = bellek.goals.find((x) => x.id === goal.id)
    g.answers = answers
    g.chosen_option = secenekId
    bellek.steps = bellek.steps.filter((s) => s.goal_id !== goal.id)
    bellek.steps.push(...yeniAdimlar.map((a) => ({ ...a, id: crypto.randomUUID(), user_id: 'ornek' })))
    return
  }
  const s = await sb()
  let r = await s.from('goals').update({ answers, chosen_option: secenekId }).eq('id', goal.id)
  hataVer(r.error)
  r = await s.from('steps').delete().eq('goal_id', goal.id) // yol değiştirilirse eski adımlar gider
  hataVer(r.error)
  r = await s.from('steps').insert(yeniAdimlar)
  hataVer(r.error)
}

// Adımı tamamlar (bitti=true) ya da geri alır. Güncellenen adımı döndürür.
export async function adimIsaretle(adim, bitti) {
  const done_at = bitti ? simdi().toISOString() : null
  if (ORNEK_MOD) {
    const s = bellek.steps.find((x) => x.id === adim.id)
    s.done_at = done_at
    return { ...s }
  }
  const { data, error } = await (await sb())
    .from('steps')
    .update({ done_at })
    .eq('id', adim.id)
    .select()
    .single()
  hataVer(error)
  return data
}

// Yıl sonu: gerçekleşmiş hâlin fotoğrafını yükler.
export async function gercekFotografYukle(goal, dosya) {
  const foto = await fotografYukle(dosya)
  if (ORNEK_MOD) {
    const g = bellek.goals.find((x) => x.id === goal.id)
    g.real_photo = foto.yol
    g.real_photo_url = foto.url
    return
  }
  const s = await sb()
  const eski = goal.real_photo
  const { error } = await s.from('goals').update({ real_photo: foto.yol }).eq('id', goal.id)
  hataVer(error)
  if (eski) await s.storage.from(DEPO).remove([eski])
}

export async function gercekFotografSil(goal) {
  if (ORNEK_MOD) {
    const g = bellek.goals.find((x) => x.id === goal.id)
    g.real_photo = null
    g.real_photo_url = null
    return
  }
  const s = await sb()
  const { error } = await s.from('goals').update({ real_photo: null }).eq('id', goal.id)
  hataVer(error)
  if (goal.real_photo) await s.storage.from(DEPO).remove([goal.real_photo])
}

// ---- Yardımcılar (ekranlar için) ---------------------------------------------

export function ilerleme(goal) {
  const toplam = goal.steps?.length ?? 0
  const biten = goal.steps?.filter((s) => s.done_at).length ?? 0
  return { toplam, biten, yuzde: toplam ? Math.round((biten / toplam) * 100) : 0 }
}

// 'yeni' | 'yolda' | 'bitti' | 'gerceklesti'
export function durum(goal) {
  if (!goal.chosen_option || !goal.steps?.length) return 'yeni'
  if (goal.real_photo) return 'gerceklesti'
  const { toplam, biten } = ilerleme(goal)
  return biten === toplam ? 'bitti' : 'yolda'
}

export function gecikti(adim) {
  return !adim.done_at && adim.due_date && adim.due_date < isoGun()
}
