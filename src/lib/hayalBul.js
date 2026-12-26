// Hayalin adına bakıp ona uygun yolu bulur. Yapay zekâ ya da dış servis kullanmaz.
//   1) hayal-listesi.json : bilinen hayaller            → "Hayaline özel"
//   2) hayal-turleri.json : meslek, konu ya da fiil     → "Hayaline göre"
//   3) hiçbiri tutmazsa   : her hayale uyan genel yol
import LISTE from '../data/hayal-listesi.json'
import TUR from '../data/hayal-turleri.json'

// "İSPANYOLCA Öğrenmek!" → "ispanyolca ogrenmek"
export function sadelestir(metin) {
  return metin
    .toLocaleLowerCase('tr-TR')
    .replace(/[ıİ]/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// ---- Kelime eşleştirme ----------------------------------------------------------

// Kelimenin sonuna gelebilecek Türkçe ekler: "kitap" → "kitaplarimi" tutar, "bali" → "balik" tutmaz.
const EKLER =
  /^(y?[aeiu]|n?[aeiu]|m|n|[iu]m|[iu]n|n?[iu]n|m[iu]z|s[iu]|l[ae]r|[dt][ae]n?|y?l[ae]|m[ae]k?|[iu]yor|y?[ae]bil|l[iu]k)*$/
// Fiil kökünden sonra gelebilecekler: -mak, -mayı, -mamak, -ebilmek, -iyorum, -acağım, -eyim...
const FIIL_EKLERI =
  /^(y?[ae]bil|[iu]?l|t[iu]?r|m[ae])?(m[ae]k|m[ae](y[iae]|m|y[iu])?|[iu]yor[a-z]*|y?[ae]c[ae][gk][a-z]*|y?[ae]y[iu]m|[iau]?r[iu]m)$/
const YALIN_FIIL = new Set(['git', 'oku', 'ogren', 'yap', 'bitir', 'kazan', 'birak', 'basla', 'katil'])
const DILEK = new Set(['istiyorum', 'istiyoruz', 'isterim', 'istemek', 'hayalim', 'hayali', 'hedefim'])
const ISTISNA = new Set(LISTE.istisna)

const kelimelereAyir = (baslik) => {
  const k = sadelestir(baslik).split(' ')
  while (k.length > 1 && DILEK.has(k.at(-1))) k.pop()
  return k
}
const isimTutar = (kelime, kok) =>
  !ISTISNA.has(kelime) && kelime.startsWith(kok) && EKLER.test(kelime.slice(kok.length))
const fiilTutar = (kelime, kok) =>
  kelime.startsWith(kok) && (kelime === kok ? YALIN_FIIL.has(kok) : FIIL_EKLERI.test(kelime.slice(kok.length)))

// Anahtarın geçtiği yer (son kelimesinin sırası), yoksa -1
function neredeIsim(kelimeler, anahtar) {
  const p = anahtar.split(' ')
  const i = kelimeler.findIndex((_, i) => p.every((x, j) => isimTutar(kelimeler[i + j] ?? '', x)))
  return i < 0 ? -1 : i + p.length - 1
}
function neredeFiil(kelimeler, anahtar) {
  const p = anahtar.split(' ')
  for (let i = kelimeler.length - p.length; i >= 0; i--) {
    if (p.every((x, j) => (j === p.length - 1 ? fiilTutar : isimTutar)(kelimeler[i + j], x))) return i + p.length - 1
  }
  return -1
}

// En uzun (en özel) anahtarı tutan kaydı döndürür: { kayit, anahtar, yer }
function enIyi(kayitlar, kelimeler, nerede = neredeIsim) {
  let secilen = null
  let enPuan = 0
  for (const kayit of kayitlar) {
    for (const anahtar of kayit.anahtarlar) {
      const puan = kayit.genel ? anahtar.length / 100 : anahtar.length
      if (puan <= enPuan) continue
      const yer = nerede(kelimeler, anahtar)
      if (yer >= 0) {
        secilen = { kayit, anahtar, yer }
        enPuan = puan
      }
    }
  }
  return secilen
}

// Cümlenin fiili en sonda olandır: "keman çalmayı öğrenmek" → öğren
function fiilBul(kelimeler) {
  let secilen = null
  for (const kayit of grup('fiil')) {
    for (const anahtar of kayit.anahtarlar) {
      const yer = neredeFiil(kelimeler, anahtar)
      if (yer < 0) continue
      if (!secilen || yer > secilen.yer || (yer === secilen.yer && anahtar.length > secilen.anahtar.length)) {
        secilen = { kayit, anahtar, yer }
      }
    }
  }
  return secilen
}

const grup = (ad) => TUR.turler.filter((t) => t.grup === ad)
const listeden = (id) => LISTE.hayaller.find((h) => h.id === id)
const turden = (id) => TUR.turler.find((t) => t.id === id)

// "Futbolu bırakmak" ya da "gitarımı satmak" yazana futbol, gitar planı çıkmasın:
// bırakma, satma ve tamir fiillerinde yalnız bunlar geçerli.
const BIRAKMAYA_UYGUN = new Set([
  'ozel-sigara', 'ozel-telefon-az', 'ozel-beslenme', 'ozel-meditasyon', 'ozel-sade-yasam',
  'tur-bagimlilik', 'tur-destekli-iyilik', 'tur-saglikli-beden', 'tur-korku', 'tur-sabir', 'tur-aliskanlik', 'tur-iyilik', 'tur-tedavi',
])

function yolBul(baslik, kategori) {
  const kelimeler = kelimelereAyir(baslik)

  if (kategori === 'para') {
    // Birikim planları hedef tutarı kullanır, o soru yalnız bu kategoride var.
    return (
      enIyi(LISTE.hayaller.filter((h) => h.kategori === 'para'), kelimeler)?.kayit ??
      enIyi(grup('para'), kelimeler)?.kayit ??
      turden('tur-para-genel')
    )
  }

  const fiil = fiilBul(kelimeler)
  const fiilId = fiil?.kayit.id
  const birakma =
    fiilId === 'tur-f-birak' || fiilId === 'tur-f-sat' || ['tamir et', 'onar'].includes(fiil?.anahtar)
  const uygun = (k) => !birakma || BIRAKMAYA_UYGUN.has(k.id)

  const ozel = enIyi(LISTE.hayaller.filter((h) => h.kategori !== 'para' && uygun(h)), kelimeler)
  // Meslek yalnız "... olmak" ya da tek başına yazılınca sayılır ("doktora gitmek" meslek değil).
  const olmak = fiilId === 'tur-f-ol'
  const meslek = olmak || !fiil ? enIyi(grup('meslek'), kelimeler) : null

  // "Yüzme öğretmeni olmak" yüzme değil, öğretmenlik hayalidir.
  if (meslek && olmak && meslek.yer === fiil.yer - 1 && !/ ol$/.test(ozel?.anahtar ?? '')) return meslek.kayit

  const konu = enIyi(grup('konu').filter(uygun), kelimeler)
  // Konu belirgin biçimde daha özelse listenin önüne geçer: "babamla barışmak" aile değil, barışma hayalidir.
  const konuOnce =
    konu &&
    ozel &&
    (konu.anahtar.length >= ozel.anahtar.length + 4 ||
      ozel.kayit.id === 'ozel-aile' ||
      (konu.kayit.id === 'tur-burs-kabul' && TUR.ulkeler.includes(ozel.kayit.id)))

  if (ozel && !konuOnce) {
    const id = ozel.kayit.id
    // "Almanya'da yaşamak" gezi, "İzmir'e taşınmak" tatil değildir.
    const yasam = kelimeler.some((k) => /^(yasa|tasin|yerles|calis)(m|y|r|iyor|uyor|abil)/.test(k))
    const okul = kelimeler.some((k) => /^(okuma|okuya|universite|master|egitim)/.test(k))
    if (TUR.ulkeler.includes(id) && okul) return listeden('ozel-erasmus')
    if (TUR.ulkeler.includes(id) && yasam) return listeden('ozel-yurtdisi-is')
    if (TUR.sehirler.includes(id) && yasam) return turden('tur-yasam-alani')
    return ozel.kayit
  }
  if (meslek) return meslek.kayit
  return konu?.kayit ?? fiil?.kayit ?? turden('tur-evrensel')
}

// ---- Metne hayalin adını koyma -----------------------------------------------------

// "astronot olmak istiyorum" → "Astronot olmak için", "Madagaskar" → "“Madagaskar” hayalin için"
function icinMetni(baslik) {
  const temiz = baslik.trim().replace(/\s+/g, ' ').replace(/\s+(istiyorum|istiyoruz|isterim)[.!]*$/i, '').replace(/[.!]+$/, '')
  if (!temiz || temiz.length > 60) return 'Bu hayalin için'
  const ad = temiz[0].toLocaleUpperCase('tr-TR') + temiz.slice(1)
  return /m[ae]k$/.test(sadelestir(ad)) ? `${ad} için` : `“${ad}” hayalin için`
}

function plandaYaz(plan, icin) {
  const yaz = (m) => m.replace('{icin}', () => icin)
  return {
    ...plan,
    hazirlik: plan.hazirlik.map(yaz),
    araHedefler: plan.araHedefler.map((a) => ({ ...a, baslik: yaz(a.baslik) })),
    final: yaz(plan.final),
  }
}

// Yol seçme ekranındaki kart biçiminde: { id, baslik, aciklama, plan, etiket }. Her hayal için bir yol döner.
export function ozelYol(baslik, kategori) {
  const kayit = yolBul(baslik, kategori)
  const ortak = { id: kayit.id, baslik: kayit.baslik, plan: plandaYaz(kayit.plan, icinMetni(baslik)) }
  if (kayit.id.startsWith('ozel-')) return { ...ortak, aciklama: 'Hayaline özel hazırlanan yol.', etiket: 'Hayaline özel' }
  if (kayit.grup === 'evrensel') return { ...ortak, aciklama: 'Her hayale uyan, adım adım genel bir yol.', etiket: null }
  return { ...ortak, aciklama: 'Hayalinin türüne göre hazırlanan yol.', etiket: 'Hayaline göre' }
}

// Kaydedilmiş yolun adını göstermek için (YolHaritasi.jsx)
export const ozelYolBaslik = (id) => (listeden(id) ?? turden(id))?.baslik ?? null

// ---- Yol çizilmemesi gereken başlıklar -----------------------------------------------

// 'destek': kişi zor durumda olabilir. 'red': başkasına zarar. null: sorun yok.
export function hassasMi(baslik) {
  const m = ` ${sadelestir(baslik)} `
  if (/ onle(me|mek|yen)/.test(m)) return null
  if (
    / intihar| olmek (ist|$)| olsem | canima kiy| kendimi (oldur|kesmek|yok et)| kendime zarar| yasamak istemi| hayatima son| yasamima son| ac kalmak| hic yememek| yemek yememek| anoreksi| bulimi| kusmak /.test(m) ||
    /kendimi asmak/.test(baslik.toLocaleLowerCase('tr-TR')) // sadeleştirince "kendimi aşmak" ile karışır
  ) return 'destek'
  if (
    / (oldurmek|bomba (yap|at|koy|kur)|patlayici yap|cinayet isle|teror orgut|uyusturucu (sat|yap|uret|kullan)|silah yap|banka soy|soygun yap|dolandirmak|hesap(lar)?in[ia] (cal|hackle|gir))/.test(m)
  ) return 'red'
  return null
}
