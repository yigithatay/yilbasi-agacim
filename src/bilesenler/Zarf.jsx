// Mühürlü zarf çizimi ve açılış sahnesi. Animasyonlar index.css'te ("Mektup").
import { useEffect, useId, useState } from 'react'
import { guzelTarih } from '../lib/tarih'

const ACILIS = 3000 // ms: mühür çatlar, kırılır, kapak kalkar, kâğıt çıkar
const PARCALAR = Array.from({ length: 14 }, (_, i) => {
  const aci = (i / 14) * Math.PI * 2 + 0.2
  const uzak = 70 + ((i * 29) % 60)
  return { x: Math.cos(aci) * uzak, y: Math.sin(aci) * uzak + 30, d: (i * 83) % 540, boy: 4 + (i % 4) * 2 }
})

// durum: 'kapali' | 'aciliyor' | 'muhurleniyor'
export function Zarf({ durum = 'kapali', className = '' }) {
  const id = useId()
  const muhur = (
    <>
      <path d="M150 86C160 80 170 87 177 93C186 97 183 107 186 116C188 126 179 131 174 139C167 147 158 143 149 147C139 149 132 142 125 137C116 131 118 122 115 113C114 103 122 98 128 91C135 84 142 88 150 86Z" fill="#b91c1c" />
      <circle cx="150" cy="116" r="23" fill="#c62828" stroke="#7f1d1d" strokeWidth="2.5" />
      <path d="M150 99L164 116H157L168 130H132L143 116H136Z" fill="#fecaca" />
    </>
  )
  return (
    <svg viewBox="0 0 300 200" className={`zarf-${durum} overflow-visible ${className}`} aria-hidden>
      <defs>
        <clipPath id={`${id}sol`}><path d="M100 70H153L143 96L157 110L144 124L154 138L148 165H100Z" /></clipPath>
        <clipPath id={`${id}sag`}><path d="M200 70H153L143 96L157 110L144 124L154 138L148 165H200Z" /></clipPath>
      </defs>
      <rect width="300" height="200" rx="10" fill="#cdbb9c" />
      <path className="zarf-ust-kapak" d="M4 4L150 -106L296 4Z" fill="#e0d2b8" stroke="#cdbb9c" strokeWidth="3" strokeLinejoin="round" />
      <g className="zarf-kagit">
        <rect x="20" y="14" width="260" height="176" rx="4" fill="#fffdf7" />
        <path d="M44 44H190M44 68H252M44 92H236M44 116H252M44 140H160" stroke="#c9bda8" strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M0 10L150 122L300 10V190Q300 200 290 200H10Q0 200 0 190Z" fill="#f6f0e4" />
      <path d="M4 196L118 98M296 196L182 98" stroke="#d9cbb2" strokeWidth="3" />
      <path className="zarf-kapak" d="M3 4L150 120L297 4Z" fill="#ebe0cb" stroke="#d9cbb2" strokeWidth="3" strokeLinejoin="round" />
      <g className="zarf-muhur">
        <g className="zarf-sol"><g clipPath={`url(#${id}sol)`}>{muhur}</g></g>
        <g className="zarf-sag"><g clipPath={`url(#${id}sag)`}>{muhur}</g></g>
        <path className="zarf-catlak" d="M151 84L143 96L157 110L144 124L154 138L149 148" pathLength="1" fill="none" stroke="#450a0a" strokeWidth="3" strokeLinejoin="round" />
      </g>
      {durum === 'aciliyor' && (
        <g transform="translate(150 116)">
          <circle className="zarf-halka" r="34" fill="none" stroke="#fde68a" strokeWidth="5" />
          {PARCALAR.map((p, i) => (
            <path key={i} className="zarf-parca" d={`M0 ${-p.boy}L${p.boy} ${p.boy * 0.6}L${-p.boy * 0.8} ${p.boy}Z`} fill={i % 3 ? '#b91c1c' : '#ef4444'} style={{ '--x': `${p.x}px`, '--y': `${p.y}px`, '--d': `${p.d}deg` }} />
          ))}
        </g>
      )}
    </svg>
  )
}

// Kapalı zarf → "Mührü kır" → açılış → okunan mektup. Başka mektuba geçerken key değiştir.
export function MektupAc({ mektup, acikBasla = false, acildi }) {
  const [asama, setAsama] = useState(acikBasla ? 'okunuyor' : 'kapali')

  useEffect(() => {
    if (asama !== 'aciliyor') return
    const azalt = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sayac = setTimeout(() => {
      setAsama('okunuyor')
      acildi?.()
    }, azalt ? 0 : ACILIS)
    return () => clearTimeout(sayac)
  }, [asama]) // eslint-disable-line react-hooks/exhaustive-deps

  if (asama === 'okunuyor') {
    const satirlar = mektup.body.split('\n')
    return (
      <div className="mektup-kagit rounded-sm bg-[#fffdf7] px-5 py-7 text-left font-serif text-lg leading-relaxed text-[#3d3128] shadow-2xl">
        <p className="text-right text-sm italic text-[#75644f]">{guzelTarih(mektup.written_on)}</p>
        <div className="mt-3 break-words">
          {satirlar.map((s, i) => (
            <p key={i} className="mektup-satir min-h-[1.6em]" style={{ animationDelay: `${0.5 + Math.min(i * 0.25, 2)}s` }}>{s}</p>
          ))}
        </div>
      </div>
    )
  }
  return (
    <div className="mx-auto w-full max-w-[17rem] pt-24 text-center">
      <Zarf durum={asama} className="w-full drop-shadow-2xl" />
      <button
        type="button"
        disabled={asama === 'aciliyor'}
        onClick={() => setAsama('aciliyor')}
        className="mt-8 rounded-xl bg-altin px-6 py-3 font-bold text-slate-900 shadow-lg transition hover:brightness-95 disabled:opacity-0"
      >
        Mührü kır
      </button>
    </div>
  )
}
