// Vision board: bütün hayallerin fotoğrafları tek kolajda. Fotoğrafa dokununca o hayalin özeti açılır.
import { useEffect, useRef, useState } from 'react'
import { durum, ilerleme } from '../lib/hayaller'
import { BOYUTLAR, kolajCiz, parcalariHazirla, yerlestir } from '../lib/kolaj'
import HayalOzeti from './HayalOzeti'
import KolajIndir from './KolajIndir'

const PANO = BOYUTLAR.pano
const yuzdeyle = (sayi, toplam) => `${(sayi / toplam) * 100}%`

function rozet(goal) {
  const d = durum(goal)
  if (d === 'yeni') return 'Yeni'
  return d === 'yolda' ? `%${ilerleme(goal).yuzde}` : '⭐'
}

export default function HayalKolaji({ hayaller, git, adimDegisti }) {
  const tuval = useRef(null)
  const [kutular, setKutular] = useState(null)
  const [secili, setSecili] = useState(null) // açık özetin hayal id'si
  const [indiriyor, setIndiriyor] = useState(false)

  // Adım tamamlanınca pano yeniden çizilmesin, yalnız fotoğraf ya da not değişince çizilsin.
  const anahtar = JSON.stringify(hayaller.map((g) => [g.id, g.dream_photo, g.answers?.neden]))
  useEffect(() => {
    let gecerli = true
    parcalariHazirla(hayaller).then((parcalar) => {
      if (!gecerli) return
      const yeni = yerlestir(parcalar, PANO)
      kolajCiz(tuval.current, yeni, PANO)
      setKutular(yeni)
    })
    return () => {
      gecerli = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anahtar])

  const seciliHayal = hayaller.find((g) => g.id === secili)

  return (
    <div className="mt-8 grid items-center gap-6 rounded-2xl bg-[#1d4439] p-4 sm:p-6 lg:grid-cols-[minmax(0,32rem)_1fr]">
      <div className="relative w-full overflow-hidden rounded-2xl bg-black/20 shadow-2xl" style={{ aspectRatio: `${PANO.en} / ${PANO.boy}` }}>
        <canvas ref={tuval} aria-hidden className="block h-full w-full" />
        {!kutular && <p className="absolute inset-0 flex items-center justify-center text-emerald-100">Panon hazırlanıyor…</p>}
        {kutular?.map((k) => {
          const goal = hayaller.find((g) => g.id === k.goal.id)
          if (!goal) return null // az önce silindi, pano birazdan yeniden çizilecek
          return (
            <button
              key={goal.id}
              type="button"
              onClick={() => setSecili(goal.id)}
              aria-label={`${goal.title}: ilerlemeyi ve bugünün görevlerini aç`}
              title={goal.title}
              className="absolute transition hover:bg-white/15 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-altin"
              style={{
                left: yuzdeyle(k.x, PANO.en),
                top: yuzdeyle(k.y, PANO.boy),
                width: yuzdeyle(k.en, PANO.en),
                height: yuzdeyle(k.boy, PANO.boy),
              }}
            >
              <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-bold text-white">
                {rozet(goal)}
              </span>
            </button>
          )
        })}
      </div>

      <div>
        <h2 className="text-2xl font-bold">Vision board'um</h2>
        <p className="mt-2 text-emerald-100">Bir resme dokun: o hayalde ne kadar ilerlediğini ve bugün ne yapman gerektiğini gör.</p>
        <button
          type="button"
          onClick={() => setIndiriyor(true)}
          disabled={!kutular}
          className="mt-5 rounded-xl bg-altin px-5 py-3 font-semibold text-slate-900 shadow-lg hover:brightness-95 disabled:opacity-60"
        >
          Telefonuma indir
        </button>
        <p className="mt-2 text-sm text-emerald-100">Duvar kâğıdı ya da Instagram story boyutunda.</p>
      </div>

      {seciliHayal && <HayalOzeti goal={seciliHayal} git={git} kapat={() => setSecili(null)} adimDegisti={adimDegisti} />}
      {indiriyor && <KolajIndir hayaller={hayaller} kapat={() => setIndiriyor(false)} />}
    </div>
  )
}
