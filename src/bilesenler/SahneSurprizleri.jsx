// Arka plandaki tıklanınca oynayan süsler: ay (ren geyiği), kardan adam (burnu düşer), hediyeler.
// Hareketlerin kendisi index.css içinde ("Sahne sürprizleri"); burada yalnızca çizim ve ne zaman oynayacağı var.
// Yalnız çizimin kendisi tıklanır (pointer-events-auto), sahnenin geri kalanı tıklamaları geçirir.
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { gunFarki } from '../lib/tarih'

// Tıklanınca `sure` ms boyunca oynar. Oynarken gelen tıklamalar sayılmaz, animasyon yarıda kesilmez.
function useOyun(sure) {
  const [oynuyor, setOynuyor] = useState(false)
  const [kacinci, setKacinci] = useState(0)
  useEffect(() => {
    if (!oynuyor) return
    const zaman = setTimeout(() => setOynuyor(false), sure)
    return () => clearTimeout(zaman)
  }, [oynuyor, sure])
  function oyna() {
    if (oynuyor) return
    setKacinci((k) => k + 1)
    setOynuyor(true)
  }
  return { oynuyor, kacinci, oyna }
}

// Sahne kartların arkasında kalır; balon okunabilsin diye sayfanın en üstüne çizilir.
function Balon({ yer, children }) {
  return createPortal(
    <div role="status" className={`pointer-events-none fixed z-30 max-sm:hidden ${yer}`}>
      <p className="balon-belir relative max-w-56 rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-900 shadow-xl">
        {children}
      </p>
    </div>,
    document.body,
  )
}
const KUYRUK = 'after:absolute after:-bottom-1.5 after:h-4 after:w-4 after:rotate-45 after:bg-white'

// ---- Ay ve arkasından bakan ren geyiği ----

function GeyikKafasi() {
  return (
    <svg viewBox="0 0 100 110" className="h-full w-full overflow-visible">
      {/* boynuzlar */}
      <path d="M38 42 Q30 26 18 22 M31 30 Q30 16 24 8 M25 25 Q14 28 8 20 M62 42 Q70 26 82 22 M69 30 Q70 16 76 8 M75 25 Q86 28 92 20" stroke="#d6a66a" strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* kulaklar */}
      <g className="geyik-kulak"><ellipse cx="18" cy="51" rx="14" ry="7" transform="rotate(14 18 51)" fill="#8b5a33" /><ellipse cx="18" cy="51" rx="8" ry="3.5" transform="rotate(14 18 51)" fill="#f0b9a0" /></g>
      <ellipse cx="82" cy="51" rx="14" ry="7" transform="rotate(-14 82 51)" fill="#8b5a33" />
      <ellipse cx="82" cy="51" rx="8" ry="3.5" transform="rotate(-14 82 51)" fill="#f0b9a0" />
      {/* yüz */}
      <path d="M50 34 C70 34 76 48 73 64 C71 78 70 102 50 102 C30 102 29 78 27 64 C24 48 30 34 50 34 Z" fill="#a46c3f" />
      <ellipse cx="50" cy="85" rx="20" ry="17" fill="#d9ae82" />
      <path d="M42 36 Q50 26 58 36 Q52 44 50 42 Q46 45 42 36 Z" fill="#7a4d2a" />
      <g className="geyik-goz">
        <ellipse cx="39" cy="59" rx="4.5" ry="6" fill="#1f2937" />
        <ellipse cx="61" cy="59" rx="4.5" ry="6" fill="#1f2937" />
        <circle cx="40.5" cy="56.5" r="1.7" fill="#fff" />
        <circle cx="62.5" cy="56.5" r="1.7" fill="#fff" />
      </g>
      <path d="M42 92 Q50 99 58 92" stroke="#5b3a20" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="50" cy="78" r="13" fill="#ef4444" opacity="0.25" />
      <circle cx="50" cy="78" r="8.5" fill="#ef4444" />
      <circle cx="47" cy="75" r="2.5" fill="#fff" opacity="0.8" />
    </svg>
  )
}

export function Ay() {
  const { oynuyor, oyna } = useOyun(4000)
  return (
    <div className="absolute right-[18%] top-24 h-20 w-20 max-sm:hidden">
      {oynuyor && <div className="geyik-bak absolute -left-1 -top-2 h-[5.5rem] w-20"><GeyikKafasi /></div>}
      <div
        onClick={oyna}
        className="pointer-events-auto absolute inset-0 cursor-pointer rounded-full bg-amber-50 shadow-[0_0_60px_18px_rgba(255,244,214,0.25)]"
      >
        <span className="absolute left-3 top-4 h-3 w-3 rounded-full bg-amber-100" />
        <span className="absolute bottom-4 right-4 h-4 w-4 rounded-full bg-amber-100" />
      </div>
    </div>
  )
}

// ---- Kardan adam ----
// Üç burun var, aynı anda biri görünür: yüzdeki, yere düşen, eldeki.
// Eldeki burun el ile birlikte hareket eder; görünme anları index.css'te eşleşir.

export function KardanAdam() {
  const { oynuyor, oyna } = useOyun(6500)
  if (!oynuyor) return <KardanAdamCizimi oyna={oyna} />
  // Yana eğilince kartların arkasında kalmasın diye oynarken aynı yerde ama sayfanın önünde çizilir.
  // Yeri MevsimTemasi.jsx'teki KenarSusleri ile aynı olmalı.
  return (
    <>
      {createPortal(
        <div aria-hidden className="pointer-events-none fixed bottom-2 left-4 z-10 h-48 w-36 max-sm:hidden"><KardanAdamCizimi /></div>,
        document.body,
      )}
      <KardanAdamBalonu />
    </>
  )
}

// `oyna` verilmezse çizim tıklanmaz ve burun oyunu oynar.
function KardanAdamCizimi({ oyna }) {
  return (
    <svg viewBox="0 0 120 170" className="h-full w-full overflow-visible">
      <g onClick={oyna} className={oyna ? 'pointer-events-auto cursor-pointer' : 'burun-oyunu'}>
        <g className="kardan-kay">
          <ellipse cx="60" cy="162" rx="46" ry="7" fill="#000" opacity="0.15" />
          <circle cx="60" cy="125" r="38" fill="#f8fbff" />
          {[116, 134].map((y) => <circle key={y} cx="60" cy={y} r="3" fill="#1f2937" />)}
          <g className="kardan-egil">
            <path d="M34 74 L8 58 M14 62 L6 52" stroke="#6b4423" strokeWidth="3" strokeLinecap="round" />
            <circle cx="60" cy="72" r="28" fill="#f8fbff" />
            {[80, 96].map((y) => <circle key={y} cx="60" cy={y} r="3" fill="#1f2937" />)}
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
            <path d="M60 33 L76 36 L60 38 Z" fill="#f97316" className="burun-yuzde" />
            <path d="M52 42 Q60 46 68 42" stroke="#1f2937" strokeWidth="1.6" fill="none" strokeLinecap="round" className="agiz-mutlu" />
            <ellipse cx="60" cy="44" rx="4" ry="3.5" fill="#1f2937" className="agiz-saskin" />
            {/* sağ kol: omuz (86,74), dal x ekseni boyunca 31 birim uzar, el ucunda */}
            <g transform="translate(86 74)">
              <g className="kol-don">
                <path d="M0 0 H31" stroke="#6b4423" strokeWidth="3" strokeLinecap="round" className="kol-uza" />
                <g className="kol-el">
                  <path d="M-16 -3 L0 0 L-16 2 Z" fill="#f97316" className="burun-elde" />
                  <path d="M-6 0 L3 -5 M-6 0 L4 3" stroke="#6b4423" strokeWidth="3" strokeLinecap="round" />
                </g>
              </g>
            </g>
          </g>
        </g>
        <path d="M-16 -3 L0 0 L-16 2 Z" fill="#f97316" className="burun-yerde" />
      </g>
    </svg>
  )
}

function KardanAdamBalonu() {
  const [takti, setTakti] = useState(false)
  useEffect(() => {
    const zaman = setTimeout(() => setTakti(true), 5000) // burun yerine takıldığı an
    return () => clearTimeout(zaman)
  }, [])
  return (
    <Balon key={takti ? 'takti' : 'dustu'} yer={`bottom-[13.5rem] left-8 ${KUYRUK} after:left-12`}>
      {takti ? 'Oh be, yerine taktım! 🥕' : 'Ya, burnumu rahat bırak!'}
    </Balon>
  )
}

// ---- Hediyeler ----

function hediyeSozu(bugun, kacinci) {
  const [yil, ay] = bugun.split('-').map(Number)
  if (ay !== 12) return 'Yeni yıl geldi, mutlu yıllar! 🎉' // tema 6 Ocak'a kadar sürüyor
  if (kacinci % 2) return 'Yeni yıl gelmeden bizi açamazsın! 🎁'
  return `Sabret biraz, ${gunFarki(bugun, `${yil + 1}-01-01`)} gün kaldı! 🎄`
}

export function Hediyeler({ bugun }) {
  const { oynuyor, kacinci, oyna } = useOyun(3200)
  const kutu = (x, w, h, renk, kurdele, gecikme) => (
    <g key={x} className="hediye" style={{ animationDelay: gecikme }}>
      <rect x={x} y={150 - h} width={w} height={h} rx="3" fill={renk} />
      <rect x={x + w / 2 - 4} y={150 - h} width="8" height={h} fill={kurdele} />
      <rect x={x} y={150 - h + h * 0.35} width={w} height="7" fill={kurdele} />
      <path d={`M${x + w / 2} ${150 - h} q-14 -14 -16 -2 q4 6 16 2 q12 -14 16 -2 q-4 6 -16 2`} fill={kurdele} />
    </g>
  )
  return (
    <>
      <svg viewBox="0 0 170 160" className="h-full w-full overflow-visible">
        <ellipse cx="85" cy="152" rx="80" ry="6" fill="#000" opacity="0.15" />
        <g onClick={oyna} className={`pointer-events-auto cursor-pointer ${oynuyor ? 'hediye-oyunu' : ''}`}>
          {/* baston şeker */}
          <g className="hediye-baston">
            <path d="M150 150 V70 a12 12 0 0 0 -24 0" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M150 150 V70 a12 12 0 0 0 -24 0" stroke="#dc2626" strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray="7 7" />
          </g>
          {kutu(8, 58, 52, '#dc2626', '#f2c14e', '0s')}
          {kutu(70, 46, 70, '#16a34a', '#fde68a', '0.15s')}
          {kutu(40, 36, 30, '#2563eb', '#f8fafc', '0.3s')}
        </g>
      </svg>
      {oynuyor && <Balon yer={`bottom-40 right-8 ${KUYRUK} after:right-16`}>{hediyeSozu(bugun, kacinci)}</Balon>}
    </>
  )
}
