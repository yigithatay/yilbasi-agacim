// Sürpriz kutusu: her 3 tamamlanan adımda bir hediye kutusu açılır,
// içinden küçük bir görev çıkar ve sürpriz görev olarak listeye eklenir.
//
//   0-2 adım  → kutu kapalı, kilitli, "2 adım kaldı"
//   3. adım   → kutu sallanır, "Kutuyu aç!"
//   açınca    → görev görünür, aşağıdaki sürpriz görevlere eklenir
import { useState } from 'react'
import SURPRIZLER from '../data/surprizler.json'
import { KUTU_ADIM, ilerleme, kutuDurumu, surprizEkle } from '../lib/hayaller'
import { Hata } from './ortak'

function gorevSec(goal) {
  const kullanilan = new Set((goal.steps ?? []).filter((s) => s.is_surprise).map((s) => s.title))
  const havuz = [...(SURPRIZLER[goal.category] ?? []), ...SURPRIZLER.genel]
  const yeniler = havuz.filter((g) => !kullanilan.has(g))
  const liste = yeniler.length ? yeniler : havuz // hepsi çıktıysa tekrar edebilir
  return liste[Math.floor(Math.random() * liste.length)]
}

export default function SurprizKutusu({ goal, eklendi }) {
  const { hazir, kalan, dolu } = kutuDurumu(goal)
  const [aciliyor, setAciliyor] = useState(false)
  const [cikan, setCikan] = useState(null) // az önce kutudan çıkan görev
  const [hata, setHata] = useState(null)

  async function ac() {
    setAciliyor(true)
    setHata(null)
    const gorev = gorevSec(goal)
    try {
      const [adim] = await Promise.all([
        surprizEkle(goal, gorev),
        new Promise((r) => setTimeout(r, 700)), // açılma animasyonu
      ])
      setCikan(adim.title)
      eklendi(adim)
      window.dispatchEvent(new CustomEvent('surpriz-acildi', { detail: { adim, goal } }))
    } catch (e) {
      setHata(e.message)
    } finally {
      setAciliyor(false)
    }
  }

  // Az önce açıldıysa çıkan görevi göster
  if (cikan) {
    return (
      <div className="kutu-belir mt-6 rounded-2xl bg-altin p-5 text-center text-slate-900 shadow-xl">
        <p className="text-4xl" aria-hidden>🎉</p>
        <p className="mt-1 text-sm font-semibold uppercase tracking-wide">Sürpriz görevin</p>
        <p className="mt-1 text-lg font-bold">{cikan}</p>
        <p className="mt-2 text-sm">Aşağıdaki sürpriz görevlerine eklendi.</p>
        <button
          type="button"
          onClick={() => setCikan(null)}
          className="mt-3 rounded-lg bg-emerald-950 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          Tamam
        </button>
      </div>
    )
  }

  // Kalan adımlar yeni bir kutuya yetmiyorsa kilitli kutuyu hiç gösterme
  const { toplam, biten } = ilerleme(goal)
  if (!hazir && kalan > toplam - biten) return null

  return (
    <div
      className={`mt-6 flex items-center gap-4 rounded-2xl p-4 ${
        hazir ? 'bg-red-600 shadow-xl' : 'bg-white/10'
      }`}
    >
      <div
        className={`relative flex h-16 w-16 shrink-0 items-center justify-center text-5xl ${
          hazir && !aciliyor ? 'kutu-salla' : ''
        } ${aciliyor ? 'kutu-ac' : ''} ${!hazir ? 'opacity-60 grayscale' : ''}`}
        aria-hidden
      >
        🎁
        {!hazir && <span className="absolute -bottom-1 -right-1 text-xl">🔒</span>}
      </div>

      <div className="min-w-0 flex-1">
        {hazir ? (
          <>
            <p className="font-bold">Hediye kutun açılmaya hazır!</p>
            <p className="text-sm text-red-100">{KUTU_ADIM} adımı bitirdin, içinde küçük bir görev var.</p>
          </>
        ) : (
          <>
            <p className="font-semibold">Sürpriz kutu</p>
            <p className="text-sm text-emerald-100">
              {kalan} adım daha tamamla, kutu açılsın.
            </p>
            <div className="mt-2 flex gap-1.5" aria-label={`${dolu} / ${KUTU_ADIM}`}>
              {Array.from({ length: KUTU_ADIM }, (_, i) => (
                <span key={i} className={`h-2 w-8 rounded-full ${i < dolu ? 'bg-altin' : 'bg-white/20'}`} />
              ))}
            </div>
          </>
        )}
        <div className="mt-2"><Hata mesaj={hata} /></div>
      </div>

      {hazir && (
        <button
          type="button"
          onClick={ac}
          disabled={aciliyor}
          className="shrink-0 rounded-xl bg-white px-4 py-3 font-bold text-red-700 shadow hover:bg-red-50 disabled:opacity-70"
        >
          {aciliyor ? 'Açılıyor…' : 'Kutuyu aç!'}
        </button>
      )}
    </div>
  )
}
