// Yol seçme ekranındaki "Kendi yapay zekânla hazırla" kartı: metni kopyala, kendi yapay zekâna sor, cevabı yapıştır.
import { useRef, useState } from 'react'
import { cevabiOku, istekMetni } from '../lib/yapayZekaYolu'
import { guzelTarih } from '../lib/tarih'
import MinikNoelBabalar from './MinikNoelBabalar'
import { Hata } from './ortak'

const SITELER = [
  ['ChatGPT', 'https://chatgpt.com/'],
  ['Gemini', 'https://gemini.google.com/'],
  ['Claude', 'https://claude.ai/'],
]

export default function YapayZekaKarti({ goal, sorular, cevaplar, adimlar, setAdimlar, secili, sec }) {
  const [acik, setAcik] = useState(false)
  const [kopya, setKopya] = useState(null) // null | 'tamam' | 'elle'
  const [cevap, setCevap] = useState('')
  const [hata, setHata] = useState(null)
  const istekAlani = useRef(null)
  const istek = istekMetni(goal, sorular, cevaplar)

  async function kopyala() {
    try {
      await navigator.clipboard.writeText(istek)
      setKopya('tamam')
    } catch {
      // Tarayıcı izin vermediyse metni seçili bırak, kullanıcı kendisi kopyalasın
      istekAlani.current.focus()
      istekAlani.current.select()
      setKopya('elle')
    }
  }

  function hazirla() {
    const yeni = cevabiOku(cevap, cevaplar)
    if (!yeni.length) return setHata('Yapıştırdığın yazıda adım bulamadık. Yapay zekânın cevabının tamamını yapıştırdığından emin ol.')
    setHata(null)
    setAdimlar(yeni)
    sec()
  }

  const no = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-sm font-bold text-white'
  const alan = 'mt-2 w-full rounded-lg border border-slate-400 px-3 py-2 text-sm'
  return (
    <div className={`rounded-2xl border-4 bg-white p-5 text-slate-900 shadow-lg transition ${secili && adimlar ? 'border-red-600' : 'border-transparent'}`}>
      <button type="button" aria-expanded={acik} onClick={() => (adimlar ? sec() : setAcik(!acik))} className="flex w-full items-start justify-between gap-3 text-left">
        <span>
          <span className="block text-lg font-bold">✨ Kendi yapay zekânla hazırla</span>
          <span className="block text-slate-600">Hazır metni ChatGPT, Gemini ya da Claude'a sor, cevabını buraya yapıştır.</span>
        </span>
        <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">İsteğe bağlı</span>
      </button>

      {!acik && (
        <button type="button" onClick={() => setAcik(true)} className="mt-3 text-sm font-medium text-emerald-800 underline">
          {adimlar ? `${adimlar.length} adımı gör ya da değiştir` : 'Nasıl yapılır?'}
        </button>
      )}

      {acik && (
        <ol className="mt-5 space-y-6">
          <li className="flex gap-3">
            <span className={no} aria-hidden>1</span>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold">Metni kopyala</h4>
              <p className="text-sm text-slate-600">İçinde hayalin ve verdiğin cevaplar var. İsmin, yaşın ve fotoğrafın yok.</p>
              <textarea ref={istekAlani} readOnly rows={5} value={istek} aria-label="Yapay zekâya sorulacak metin" className={`${alan} bg-slate-50`} />
              <button type="button" onClick={kopyala} className="mt-2 rounded-lg bg-emerald-900 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
                {kopya === 'tamam' ? '✓ Kopyalandı' : 'Metni kopyala'}
              </button>
              <p role="status" className="mt-1 text-sm">{kopya === 'elle' ? 'Metin seçildi. Ctrl + C (Mac’te Cmd + C) ile kopyala.' : ''}</p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className={no} aria-hidden>2</span>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold">Kullandığın yapay zekâya sor</h4>
              <p className="text-sm text-slate-600">Yeni sekmede açılır. Yazdıkların o sitenin kurallarına göre işlenir.</p>
              <MinikNoelBabalar linkler={SITELER} />
            </div>
          </li>
          <li className="flex gap-3">
            <span className={no} aria-hidden>3</span>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold">Cevabı buraya yapıştır</h4>
              <textarea
                rows={6}
                maxLength={20000}
                value={cevap}
                onChange={(e) => {
                  setCevap(e.target.value)
                  setHata(null)
                }}
                aria-label="Yapay zekânın cevabı"
                placeholder={'2027-01-05 | İlk adım\n2027-01-09 | İkinci adım'}
                className={alan}
              />
              <Hata mesaj={hata} />
              <button type="button" onClick={hazirla} disabled={!cevap.trim()} className="mt-2 rounded-lg bg-emerald-900 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
                Adımlara çevir
              </button>
            </div>
          </li>
        </ol>
      )}

      {acik && adimlar && (
        <div className="mt-6 rounded-xl bg-emerald-50 p-4">
          <p role="status" className="font-bold">{adimlar.length} adım hazır</p>
          <p className="text-sm text-slate-600">Kontrol et, uygunsa aşağıdan “Bu yolu seç” de. Adımları sonra da düzenleyebilirsin.</p>
          <ol className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-2 text-sm">
            {adimlar.map((a, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-20 shrink-0 text-xs leading-5 text-slate-600">{guzelTarih(a.due_date).replace(/ \d{4}$/, '')}</span>
                <span className="min-w-0 break-words">{a.title}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
