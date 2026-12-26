// Bir hayalin son adımı bitince açılan sahne: ağaç önce eski hâliyle görünür, yeni süs aşağıdan
// uçup yerine takılır. Süsün hangi yere geleceğine YilbasiAgaci karar verir, burada yalnızca izlenir.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { hayalleriGetir } from '../lib/hayaller'
import YilbasiAgaci from './YilbasiAgaci'

const azalt = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function SusKutlama({ git }) {
  const [sahne, setSahne] = useState(null) // { goal, once: [hayaller], sonra: [hayaller] }

  useEffect(() => {
    async function dinle({ detail: { adim, goal, hedefBitti } }) {
      if (!hedefBitti) return
      try {
        const sonra = await hayalleriGetir()
        const once = sonra.map((g) =>
          g.id === goal.id ? { ...g, steps: g.steps.map((s) => (s.id === adim.id ? { ...s, done_at: null } : s)) } : g,
        )
        setSahne({ goal, once, sonra })
      } catch (e) {
        console.error('Kutlama açılamadı', e) // adım kaydedildi, kutlama olmasa da sorun değil
      }
    }
    window.addEventListener('adim-tamamlandi', dinle)
    return () => window.removeEventListener('adim-tamamlandi', dinle)
  }, [])

  return sahne && <Sahne {...sahne} git={git} kapat={() => setSahne(null)} />
}

function Sahne({ goal, once, sonra, git, kapat }) {
  const pencere = useRef(null)
  const agac = useRef(null)
  const eskiler = useRef(new Set())
  const [takildi, setTakildi] = useState(false) // yeni süs ağaçta mı
  const [bitti, setBitti] = useState(false) // yerine oturdu mu

  useEffect(() => {
    const d = pencere.current
    d.showModal()
    document.body.style.overflow = 'hidden'
    const sayac = setTimeout(() => {
      eskiler.current = new Set(agac.current.querySelectorAll('.sus-tak'))
      setTakildi(true)
    }, azalt() ? 0 : 1100)
    return () => {
      clearTimeout(sayac)
      d.close()
      document.body.style.overflow = ''
    }
  }, [])

  // Yeni takılan süsü bul, ekranın altından yerine uçur
  useLayoutEffect(() => {
    if (!takildi) return
    const yeni = [...agac.current.querySelectorAll('.sus-tak')].find((s) => !eskiler.current.has(s))
    if (!yeni || azalt()) return setBitti(true)
    const yer = yeni.parentNode.getScreenCTM()
    const x = (window.innerWidth / 2 - yer.e) / yer.a
    const y = (window.innerHeight - 40 - yer.f) / yer.d
    yeni.style.animation = 'none'
    const ucus = yeni.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(1) rotate(-200deg)`, opacity: 0 },
        { transform: `translate(${x * 0.7 + 30}px, ${y * 0.45}px) scale(4.5) rotate(-60deg)`, opacity: 1, offset: 0.45 },
        { transform: 'translate(0, 0) scale(2.6) rotate(0deg)', offset: 0.85 },
        { transform: 'translate(0, 0) scale(0.8)', offset: 0.93 },
        { transform: 'none' },
      ],
      { duration: 1700, easing: 'cubic-bezier(0.3, 0.6, 0.4, 1)' },
    )
    ucus.onfinish = () => setBitti(true)
    return () => ucus.cancel()
  }, [takildi])

  return (
    <dialog
      ref={pencere}
      aria-labelledby="kutlama-baslik"
      onCancel={(e) => {
        e.preventDefault()
        kapat()
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overflow-x-hidden bg-[linear-gradient(180deg,#06231a,#0b3d2e_45%,#0f2a44)] text-white"
    >
      <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-5 py-8 text-center">
        <h2 id="kutlama-baslik" className="text-3xl font-extrabold">Hayalin tamamlandı!</h2>
        <p className="mt-2 break-words text-lg text-altin">{goal.title}</p>
        <div ref={agac} className="relative mt-6 w-[min(16rem,34vh)]">
          {bitti && (
            <span aria-hidden className="absolute left-1/2 top-[14%]">
              {Array.from({ length: 28 }, (_, i) => {
                const aci = (i / 28) * Math.PI * 2
                const uzak = 90 + ((i * 37) % 80)
                return (
                  <span
                    key={i}
                    className={`ozet-konfeti absolute ${i % 3 ? 'h-3 w-1.5' : 'h-2 w-2 rounded-full'}`}
                    style={{
                      background: ['#f2c14e', '#ef4444', '#34d399', '#60a5fa', '#f472b6', '#ffffff'][i % 6],
                      '--x': `${Math.cos(aci) * uzak}px`,
                      '--y': `${Math.sin(aci) * uzak}px`,
                      '--d': `${(i * 97) % 720}deg`,
                    }}
                  />
                )
              })}
            </span>
          )}
          <div inert><YilbasiAgaci hayaller={takildi ? sonra : once} sade /></div>
        </div>
        <div className={`mt-6 w-full transition-opacity duration-500 ${bitti ? '' : 'opacity-0'}`}>
          <p role="status" className="font-semibold">{bitti ? 'Yeni süsün ağacında ⭐' : ''}</p>
          <button
            type="button"
            onClick={() => {
              kapat()
              git('yilsonu', goal.id)
            }}
            className="mt-4 w-full rounded-xl bg-altin px-5 py-3 font-bold text-slate-900 shadow-lg hover:brightness-95"
          >
            {goal.real_photo ? 'Hayal ve gerçek →' : 'Gerçek fotoğrafını ekle →'}
          </button>
          <button type="button" onClick={kapat} className="mt-2 w-full rounded-xl px-5 py-3 font-semibold hover:bg-white/10">Kapat</button>
        </div>
      </div>
    </dialog>
  )
}
