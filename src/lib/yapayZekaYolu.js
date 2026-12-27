// "Kendi yapay zekânla hazırla": uygulama hazır bir istek metni verir, kullanıcı bunu kendi kullandığı
// yapay zekâya sorar ve gelen cevabı geri yapıştırır. Uygulama hiçbir yapay zekâ servisine bağlanmaz.
import { gunEkle, gunFarki, isoGun } from './tarih'

export const YAPAY_ZEKA_YOLU = 'kendi-yapay-zekan'
export const YAPAY_ZEKA_BASLIK = 'Kendi yapay zekânla hazırladığın yol'

const EN_COK = 100 // adım
const VARSAYILAN_GUN = 90 // "ne zamana kadar" boşsa (adimUretici ile aynı)

function hedefTarihi(cevaplar) {
  const bugun = isoGun()
  return cevaplar.ne_zaman > bugun ? cevaplar.ne_zaman : gunEkle(bugun, VARSAYILAN_GUN)
}

function cevapMetni(soru, deger) {
  if (soru.tip === 'evethayir') return deger ? 'Evet' : 'Hayır'
  if (soru.tip === 'secim') return soru.secenekler.find((s) => s.deger === deger)?.etiket ?? ''
  return String(deger ?? '')
}

// İsim, yaş gibi profil bilgileri bilerek konmaz; yalnız hayal ve sorulara verilen cevaplar var.
export function istekMetni(goal, sorular, cevaplar) {
  const satirlar = sorular
    .filter((s) => s.anahtar !== 'ne_zaman')
    .map((s) => [s.soru, cevapMetni(s, cevaplar[s.anahtar])])
    .filter(([, c]) => c)
    .map(([s, c]) => `- ${s} ${c}`)
  return `Hayalim: ${goal.title}
Başlangıç: ${isoGun()}
Bitiş: ${hedefTarihi(cevaplar)}
${satirlar.join('\n')}

Bana bu hayal için Türkçe bir yol haritası hazırla.
- 12 ile 30 arasında küçük, somut adım yaz. Her adım tek oturumda bitebilsin.
- Adımları kolaydan zora sırala ve iki tarih arasına, haftada ayırdığım güne göre dağıt.
- Son adım hayalimin gerçekleştiği adım olsun.
- Güvenli olmayan ya da yaşıma uygun olmayabilecek bir şey önerme.

Yalnızca adımları yaz, başka açıklama ekleme. Her satır tam olarak şu biçimde olsun:
YYYY-AA-GG | adımın yazısı
Örnek: ${gunEkle(isoGun(), 2)} | İlk küçük adım`
}

const iki = (n) => String(n).padStart(2, '0')

// Satırın başındaki tarihi ayırır: 2027-01-15 ya da 15.01.2027
function tarihAyir(satir) {
  let m = satir.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/)
  let parca = m && [m[1], m[2], m[3]]
  if (!m) {
    m = satir.match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{4})/)
    parca = m && [m[3], m[2], m[1]]
  }
  if (!m) return null
  const [y, a, g] = parca.map(Number)
  const d = new Date(y, a - 1, g)
  if (d.getMonth() !== a - 1 || d.getDate() !== g) return null // 31 Şubat gibi
  return { tarih: `${y}-${iki(a)}-${iki(g)}`, kalan: satir.slice(m[0].length) }
}

const sade = (s) => s.replace(/\*\*|__|`/g, '').trim()

/**
 * Yapıştırılan cevabı adımlara çevirir. Biçim biraz bozuksa da (madde işareti, numara, tablo) okumaya çalışır.
 * @returns {{ title: string, due_date: string }[]} hiç adım bulunamazsa boş dizi
 */
export function cevabiOku(metin, cevaplar) {
  const bugun = isoGun()
  const son = hedefTarihi(cevaplar)
  const tarihli = []
  const maddeler = []
  for (const ham of metin.split('\n')) {
    const maddeMi = /^\s*(?:[-*•]|\d{1,3}[.)])\s+/.test(ham)
    const satir = sade(ham)
      .replace(/^\|\s*/, '')
      .replace(/^(?:[-*•]|\d{1,3}[.)])\s+/, '')
      .replace(/^\d{1,3}\s*\|\s*/, '')
      .trim()
    const t = tarihAyir(satir)
    if (t) {
      const title = t.kalan.replace(/^[\s|:–—-]+/, '').replace(/[\s|]+$/, '').slice(0, 200).trim()
      if (title) tarihli.push({ title, due_date: t.tarih < bugun ? bugun : t.tarih > son ? son : t.tarih })
    } else if (maddeMi && satir) {
      maddeler.push(satir.slice(0, 200))
    }
  }
  if (tarihli.length) return tarihli.sort((a, b) => a.due_date.localeCompare(b.due_date)).slice(0, EN_COK)
  // Tarih hiç yoksa maddeler bugünden hedefe kadar eşit aralıkla dağıtılır
  const liste = maddeler.slice(0, EN_COK)
  const gun = gunFarki(bugun, son)
  return liste.map((title, i) => ({ title, due_date: gunEkle(bugun, Math.round((gun * (i + 1)) / liste.length)) }))
}
