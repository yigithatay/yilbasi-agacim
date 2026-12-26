// Mevsim teması: arka plan, uçuşan parçacıklar, alttaki manzara,
// yılbaşında ışık zinciri ve dönen motivasyon sözleri.
// Hepsi süs: tıklanmaz (pointer-events-none), ekran okuyucu okumaz (aria-hidden).
import { useEffect, useMemo, useState } from 'react'
import { TEMALAR } from '../lib/mevsim'

// Her açılışta aynı dağılım olsun diye basit, tohumlu rastgele sayı
function rastgele(tohum) {
  let s = tohum
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

const PARCACIK = {
  kar: { adet: 40, isaretler: ['❄', '•', '•', '❅'], sinif: 'p-dus', renk: 'text-white' },
  cicek: { adet: 22, isaretler: ['🌸', '🌼', '✿'], sinif: 'p-suzul', renk: 'text-pink-200' },
  yaprak: { adet: 22, isaretler: ['🍂', '🍁', '🍃'], sinif: 'p-suzul', renk: '' },
  isik: { adet: 26, isaretler: ['✦', '•', '·'], sinif: 'p-yuksel', renk: 'text-amber-100' },
}

function Parcaciklar({ tur }) {
  const ayar = PARCACIK[tur]
  const liste = useMemo(() => {
    const r = rastgele(tur.length * 97 + 11)
    return Array.from({ length: ayar.adet }, () => ({
      sol: r() * 100,
      boy: 0.6 + r() * 1.1,
      sure: 9 + r() * 12,
      gecikme: -r() * 20,
      saydam: 0.35 + r() * 0.5,
      isaret: ayar.isaretler[Math.floor(r() * ayar.isaretler.length)],
    }))
  }, [tur, ayar])

  return liste.map((p, i) => (
    <span
      key={i}
      className={`absolute ${ayar.sinif} ${ayar.renk} ${i % 3 ? 'max-sm:hidden' : ''}`} // telefonda üçte biri: yazılar okunsun
      style={{
        left: `${p.sol}%`,
        fontSize: `${p.boy}rem`,
        opacity: p.saydam,
        animationDuration: `${p.sure}s`,
        animationDelay: `${p.gecikme}s`,
      }}
    >
      {p.isaret}
    </span>
  ))
}

// ---- Alttaki manzaralar (1440 genişlikte çizilir, ekrana göre kırpılır) ----

function Cam({ x, h, renk, kar, taban = 260 }) {
  const w = h * 0.55
  const y = taban
  return (
    <g>
      <rect x={x - 4} y={y - 10} width="8" height="14" fill="#3b2a1a" />
      <path d={`M${x} ${y - h} L${x + w / 2} ${y - 8} H${x - w / 2} Z`} fill={renk} />
      <path d={`M${x} ${y - h * 1.12} L${x + w * 0.38} ${y - h * 0.45} H${x - w * 0.38} Z`} fill={renk} />
      {kar && <path d={`M${x} ${y - h * 1.12} L${x + w * 0.14} ${y - h * 0.86} L${x} ${y - h * 0.9} L${x - w * 0.14} ${y - h * 0.86} Z`} fill="#eef6ff" />}
    </g>
  )
}

function Manzara({ tur }) {
  if (tur === 'karliCam') {
    const r = rastgele(7)
    const arka = Array.from({ length: 22 }, (_, i) => ({ x: i * 70 + r() * 30, h: 70 + r() * 50 }))
    const on = Array.from({ length: 14 }, (_, i) => ({ x: i * 110 + 30 + r() * 40, h: 100 + r() * 70 }))
    return (
      <>
        <path d="M0 230 Q360 200 720 225 T1440 215 V260 H0 Z" fill="#dbe8f5" opacity="0.18" />
        {arka.map((c, i) => <Cam key={`a${i}`} {...c} taban={244} renk="#0b2b22" kar />)}
        <path d="M0 248 Q400 232 800 246 T1440 240 V260 H0 Z" fill="#eef6ff" opacity="0.85" />
        {on.map((c, i) => <Cam key={`o${i}`} {...c} renk="#08281d" kar />)}
        <rect y="252" width="1440" height="8" fill="#eef6ff" />
      </>
    )
  }
  if (tur === 'tepeler') {
    return (
      <>
        <path d="M0 200 Q240 140 480 190 T960 180 T1440 170 V260 H0 Z" fill="#2f6b4f" opacity="0.6" />
        <path d="M0 230 Q300 180 640 225 T1440 215 V260 H0 Z" fill="#245a3f" />
        {Array.from({ length: 30 }, (_, i) => (
          <text key={i} x={i * 48 + 12} y={245 + (i % 3) * 5} fontSize="16" opacity="0.9">{['🌷', '🌼', '🌸'][i % 3]}</text>
        ))}
      </>
    )
  }
  if (tur === 'dalgalar') {
    return (
      <>
        <circle cx="1240" cy="70" r="46" fill="#ffd75e" opacity="0.35" />
        <circle cx="1240" cy="70" r="30" fill="#ffe08a" opacity="0.6" />
        <path d="M0 215 Q90 200 180 215 T360 215 T540 215 T720 215 T900 215 T1080 215 T1260 215 T1440 215 V260 H0 Z" fill="#4fb3c8" opacity="0.45" className="dalga" />
        <path d="M0 235 Q120 220 240 235 T480 235 T720 235 T960 235 T1200 235 T1440 235 V260 H0 Z" fill="#2c8fa6" opacity="0.8" />
        <path d="M0 250 Q360 244 720 250 T1440 248 V260 H0 Z" fill="#f3d9a4" opacity="0.9" />
      </>
    )
  }
  // sonbahar
  const r = rastgele(3)
  return (
    <>
      <path d="M0 230 Q360 205 720 228 T1440 220 V260 H0 Z" fill="#3a1d10" />
      {Array.from({ length: 12 }, (_, i) => {
        const x = i * 125 + 40 + r() * 40
        const h = 80 + r() * 50
        const renk = ['#c2410c', '#d97706', '#b91c1c', '#ca8a04'][i % 4]
        return (
          <g key={i}>
            <rect x={x - 4} y={260 - h * 0.55} width="8" height={h * 0.55} fill="#3b2414" />
            <circle cx={x} cy={260 - h * 0.7} r={h * 0.32} fill={renk} opacity="0.85" />
            <circle cx={x - h * 0.18} cy={260 - h * 0.6} r={h * 0.22} fill={renk} opacity="0.7" />
          </g>
        )
      })}
    </>
  )
}

// ---- Kenar süsleri ----

function KardanAdam() {
  return (
    <svg viewBox="0 0 120 170" className="h-full w-full">
      <ellipse cx="60" cy="162" rx="46" ry="7" fill="#000" opacity="0.15" />
      <circle cx="60" cy="125" r="38" fill="#f8fbff" />
      <circle cx="60" cy="72" r="28" fill="#f8fbff" />
      <circle cx="60" cy="32" r="20" fill="#f8fbff" />
      {/* atkı */}
      <path d="M36 52 Q60 62 84 52 L84 60 Q60 70 36 60 Z" fill="#dc2626" />
      <path d="M74 58 L82 84 L72 86 L68 60 Z" fill="#b91c1c" />
      {/* şapka */}
      <rect x="40" y="12" width="40" height="5" rx="2" fill="#1f2937" />
      <rect x="47" y="-6" width="26" height="20" rx="2" fill="#1f2937" />
      <rect x="47" y="8" width="26" height="4" fill="#dc2626" />
      {/* yüz */}
      <circle cx="53" cy="28" r="2.2" fill="#1f2937" />
      <circle cx="67" cy="28" r="2.2" fill="#1f2937" />
      <path d="M60 33 L76 36 L60 38 Z" fill="#f97316" />
      <path d="M52 42 Q60 46 68 42" stroke="#1f2937" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {/* düğmeler ve kollar */}
      {[80, 96, 116, 134].map((y) => <circle key={y} cx="60" cy={y} r="3" fill="#1f2937" />)}
      <path d="M34 74 L8 58 M14 62 L6 52 M88 74 L112 56 M106 60 L114 50" stroke="#6b4423" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function Hediyeler() {
  const kutu = (x, w, h, renk, kurdele) => (
    <g key={x}>
      <rect x={x} y={150 - h} width={w} height={h} rx="3" fill={renk} />
      <rect x={x + w / 2 - 4} y={150 - h} width="8" height={h} fill={kurdele} />
      <rect x={x} y={150 - h + h * 0.35} width={w} height="7" fill={kurdele} />
      <path d={`M${x + w / 2} ${150 - h} q-14 -14 -16 -2 q4 6 16 2 q12 -14 16 -2 q-4 6 -16 2`} fill={kurdele} />
    </g>
  )
  return (
    <svg viewBox="0 0 170 160" className="h-full w-full">
      <ellipse cx="85" cy="152" rx="80" ry="6" fill="#000" opacity="0.15" />
      {/* baston şeker */}
      <path d="M150 150 V70 a12 12 0 0 0 -24 0" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M150 150 V70 a12 12 0 0 0 -24 0" stroke="#dc2626" strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray="7 7" />
      {kutu(8, 58, 52, '#dc2626', '#f2c14e')}
      {kutu(70, 46, 70, '#16a34a', '#fde68a')}
      {kutu(40, 36, 30, '#2563eb', '#f8fafc')}
    </svg>
  )
}

// Üst köşelerden sarkan yılbaşı topları
function AsiliToplar({ sag }) {
  const toplar = [
    { x: 30, ip: 50, r: 14, renk: '#dc2626' },
    { x: 75, ip: 90, r: 18, renk: '#f2c14e' },
    { x: 118, ip: 35, r: 11, renk: '#38bdf8' },
    { x: 155, ip: 70, r: 15, renk: '#16a34a' },
  ]
  return (
    <svg viewBox="0 0 180 130" className={`h-full w-full ${sag ? '-scale-x-100' : ''}`}>
      {toplar.map((t, i) => (
        <g key={i} className="top-salla" style={{ transformOrigin: `${t.x}px 0px`, animationDelay: `${i * 0.6}s` }}>
          <line x1={t.x} y1="0" x2={t.x} y2={t.ip} stroke="#f2c14e" strokeWidth="1.2" />
          <rect x={t.x - 4} y={t.ip - 2} width="8" height="6" rx="1" fill="#cbd5e1" />
          <circle cx={t.x} cy={t.ip + 4 + t.r} r={t.r} fill={t.renk} />
          <circle cx={t.x - t.r * 0.35} cy={t.ip + 4 + t.r * 0.65} r={t.r * 0.25} fill="#fff" opacity="0.6" />
        </g>
      ))}
    </svg>
  )
}

// Diğer mevsimlerde köşelere küçük emoji süsleri
const KOSE_SUSLERI = {
  ilkbahar: { sol: ['🦋', '🌷', '🐝'], sag: ['🌳', '🐦', '🦋'] },
  yaz: { sol: ['⛱️', '🐚', '🦀'], sag: ['🍉', '🏄', '🌴'] },
  sonbahar: { sol: ['🎃', '🍄', '🦔'], sag: ['🌰', '🍎', '🧣'] },
}

function KenarSusleri({ tema }) {
  if (tema === 'yilbasi' || tema === 'kis') {
    return (
      <>
        <div className="absolute bottom-2 left-4 h-48 w-36 max-sm:hidden"><KardanAdam /></div>
        {tema === 'yilbasi' && (
          <>
            <div className="absolute bottom-1 right-4 h-36 w-40 max-sm:hidden"><Hediyeler /></div>
            <div className="absolute left-0 top-14 hidden h-24 w-28 lg:block xl:h-32 xl:w-40"><AsiliToplar /></div>
            <div className="absolute right-0 top-14 hidden h-24 w-28 lg:block xl:h-32 xl:w-40"><AsiliToplar sag /></div>
          </>
        )}
      </>
    )
  }
  const k = KOSE_SUSLERI[tema]
  return (
    <>
      <div className="absolute bottom-4 left-3 flex gap-2 text-3xl sm:text-5xl">{k.sol.map((e) => <span key={e} className="top-salla inline-block">{e}</span>)}</div>
      <div className="absolute bottom-4 right-3 flex gap-2 text-3xl sm:text-5xl">{k.sag.map((e) => <span key={e} className="top-salla inline-block">{e}</span>)}</div>
    </>
  )
}

// Ekranı çerçeveleyen yılbaşı ışıkları (dört kenar)
const AMPUL_RENK = ['#ef4444', '#f2c14e', '#22c55e', '#38bdf8', '#e879f9']

function AmpulSirasi({ adet, yon }) {
  // yon: üst | alt | sol | sag → ampulün ucu ekranın içine bakar
  const dikey = yon === 'sol' || yon === 'sag'
  const don = { ust: 0, sag: 90, alt: 180, sol: 270 }[yon]
  return (
    <div className={`absolute flex ${dikey ? 'inset-y-6 flex-col max-sm:hidden' : 'inset-x-6'} justify-around ${
      { ust: 'top-0', alt: 'bottom-0', sol: 'left-0', sag: 'right-0' }[yon]
    }`}>
      {Array.from({ length: adet }, (_, i) => (
        <span
          key={i}
          className={`relative flex h-5 w-5 items-start justify-center ${i % 2 ? 'max-sm:hidden' : ''}`}
          style={{ transform: `rotate(${don}deg)` }}
        >
          <span className="block h-1.5 w-2 rounded-sm bg-slate-700" />
          <span
            className="ampul absolute mt-1.5 block h-3.5 w-2.5 rounded-b-full"
            style={{ '--renk': AMPUL_RENK[(i + don / 90) % AMPUL_RENK.length], animationDelay: `${(i % 5) * 0.35}s` }}
          />
        </span>
      ))}
    </div>
  )
}

export function IsikCercevesi() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40">
      {/* kablo */}
      <div className="absolute inset-[3px] rounded-sm border-2 border-slate-800/80" />
      <AmpulSirasi adet={28} yon="ust" />
      <AmpulSirasi adet={28} yon="alt" />
      <AmpulSirasi adet={16} yon="sol" />
      <AmpulSirasi adet={16} yon="sag" />
    </div>
  )
}

// Gökyüzü: ay, uçan kızak (yalnız yılbaşı)
function Gokyuzu({ tema }) {
  return (
    <>
      <div className="absolute right-[18%] top-24 h-16 w-16 max-sm:hidden rounded-full bg-amber-50 shadow-[0_0_60px_18px_rgba(255,244,214,0.25)] sm:h-20 sm:w-20">
        <span className="absolute left-3 top-4 h-3 w-3 rounded-full bg-amber-100" />
        <span className="absolute bottom-4 right-4 h-4 w-4 rounded-full bg-amber-100" />
      </div>
      {tema === 'yilbasi' && (
        <svg viewBox="0 0 260 70" className="kizak absolute top-32 h-10 w-40 sm:h-14 sm:w-56">
          {/* geyikler */}
          {[0, 46, 92].map((x) => (
            <g key={x} transform={`translate(${x} 18)`} fill="#0f172a">
              <ellipse cx="20" cy="16" rx="14" ry="6" />
              <rect x="10" y="20" width="2.5" height="12" />
              <rect x="27" y="20" width="2.5" height="12" />
              <path d="M32 12 L38 2 L42 4 L36 14 Z" />
              <path d="M38 2 L34 -6 M38 2 L44 -5" stroke="#0f172a" strokeWidth="1.6" />
            </g>
          ))}
          <circle cx="139" cy="27" r="3" fill="#ef4444" />
          {/* kızak */}
          <path d="M150 30 H230 Q240 30 238 44 H160 Q150 44 150 30 Z" fill="#b91c1c" />
          <path d="M152 50 H242 Q250 50 252 42" stroke="#f2c14e" strokeWidth="3" fill="none" />
          <circle cx="210" cy="22" r="9" fill="#dc2626" />
          <circle cx="210" cy="12" r="6" fill="#fde2c4" />
          <path d="M203 10 L210 0 L217 10 Z" fill="#dc2626" />
          <circle cx="210" cy="0" r="2.5" fill="#fff" />
          <path d="M2 36 H140" stroke="#f2c14e" strokeWidth="1" strokeDasharray="2 3" opacity="0.6" />
        </svg>
      )}
    </>
  )
}

// Havai fişek: yılbaşı gecesi (31 Aralık) ve 1-6 Ocak arasında
function HavaiFisek() {
  const patlamalar = [
    { x: 15, y: 18, renk: '#f2c14e', gecikme: 0 },
    { x: 78, y: 12, renk: '#f472b6', gecikme: 0.9 },
    { x: 50, y: 25, renk: '#38bdf8', gecikme: 1.8 },
    { x: 30, y: 40, renk: '#4ade80', gecikme: 2.6 },
    { x: 88, y: 35, renk: '#f87171', gecikme: 3.3 },
  ]
  return patlamalar.map((p, i) => (
    <div key={i} className="absolute" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
      {Array.from({ length: 14 }, (_, k) => (
        <span
          key={k}
          className="kivilcim absolute block h-1.5 w-1.5 rounded-full"
          style={{ background: p.renk, boxShadow: `0 0 6px ${p.renk}`, '--aci': `${(k * 360) / 14}deg`, animationDelay: `${p.gecikme}s` }}
        />
      ))}
    </div>
  ))
}

// Yeni yıla geri sayım rozeti (Aralık'ta), 1-6 Ocak'ta "Mutlu yıllar"
export function YeniYilSayaci({ bugun }) {
  const [yil, ay, gun] = bugun.split('-').map(Number)
  let metin
  if (ay === 12) {
    const kalan = Math.round((new Date(yil + 1, 0, 1) - new Date(yil, 11, gun)) / 86400000)
    metin = kalan === 1 ? `🎆 Bu gece yeni yıl! ${yil + 1} geliyor` : `🎄 Yeni yıla ${kalan} gün kaldı`
  } else if (ay === 1 && gun <= 6) {
    metin = `🎉 Mutlu yıllar! ${yil} senin yılın olsun`
  } else return null
  return (
    <div className="mt-4 flex justify-center">
      <span className="rozet-parilti rounded-full border border-altin/50 bg-black/30 px-4 py-1.5 text-sm font-bold text-altin backdrop-blur">
        {metin}
      </span>
    </div>
  )
}

export default function MevsimTemasi({ tema, bugun }) {
  const [, ay, gun] = (bugun ?? '').split('-').map(Number)
  const fisek = tema === 'yilbasi' && ((ay === 12 && gun === 31) || (ay === 1 && gun <= 6))
  const t = TEMALAR[tema]
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ background: t.arkaPlan }}>
      {/* Yılbaşında gökyüzünde parlayan küçük yıldızlar */}
      {(tema === 'yilbasi' || tema === 'kis') && (
        <div className="absolute inset-x-0 top-0 h-1/2">
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              className="p-pirilti absolute text-[10px] text-amber-100"
              style={{ left: `${(i * 53) % 100}%`, top: `${(i * 37) % 90}%`, animationDelay: `${(i % 6) * 0.7}s` }}
            >
              ✦
            </span>
          ))}
        </div>
      )}
      {(tema === 'yilbasi' || tema === 'kis') && <Gokyuzu tema={tema} />}
      {fisek && <HavaiFisek />}
      <Parcaciklar tur={t.parcacik} />
      <svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-40 w-full sm:h-56">
        <Manzara tur={t.manzara} />
      </svg>
      <KenarSusleri tema={tema} />
    </div>
  )
}

// Yılbaşı ışık zinciri: üst menünün altında sarkan, yanıp sönen ampuller
export function IsikZinciri() {
  const renkler = ['#ef4444', '#f2c14e', '#22c55e', '#38bdf8', '#e879f9']
  const ampuller = Array.from({ length: 24 }, (_, i) => i)
  return (
    <div aria-hidden className="pointer-events-none relative z-0 -mb-6 h-10 overflow-hidden">
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 4 Q25 22 50 4 T100 4 T150 4 T200 4 T250 4 T300 4 T350 4 T400 4 T450 4 T500 4 T550 4 T600 4 T650 4 T700 4 T750 4 T800 4 T850 4 T900 4 T950 4 T1000 4 T1050 4 T1100 4 T1150 4 T1200 4" stroke="#1f2937" strokeWidth="2" fill="none" />
      </svg>
      <div className="absolute inset-0 flex justify-around">
        {ampuller.map((i) => (
          <span
            key={i}
            className="ampul mt-[10px] block h-3.5 w-2.5 rounded-b-full"
            style={{ '--renk': renkler[i % renkler.length], animationDelay: `${(i % 5) * 0.35}s` }}
          />
        ))}
      </div>
    </div>
  )
}

// Dönen motivasyon sözü (12 saniyede bir değişir)
export function MotivasyonSozu({ tema }) {
  const sozler = TEMALAR[tema].sozler
  const [sira, setSira] = useState(() => Math.floor(Math.random() * sozler.length))
  useEffect(() => {
    const zaman = setInterval(() => setSira((s) => (s + 1) % sozler.length), 12000)
    return () => clearInterval(zaman)
  }, [sozler.length])
  return (
    <p key={`${tema}-${sira}`} className="soz-belir mx-auto mt-5 max-w-xl px-4 text-center text-sm italic text-white/75">
      “{sozler[sira % sozler.length]}”
    </p>
  )
}
