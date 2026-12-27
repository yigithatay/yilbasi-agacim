// Yılbaşı ağacı: tamamlanan her hayal 12 süs yerinden birini doldurur,
// ilk hayal tamamlanınca tepedeki yıldız yanar.
// Gerçek fotoğrafı eklenen her hayal, bir süsün yerine fotoğraflı büyük süs olarak asılır.
// Sayıların hesabı lib/hayaller.js içindeki agacDurumu'nda.
import { useState } from 'react'
import { SUS_SAYISI, agacDurumu } from '../lib/hayaller'
import Pencere from './Pencere'
import { Fotograf } from './ortak'

// ---- Süsler: hepsi (0,0) merkezli, yaklaşık 26 birim genişlikte ----
const Kanca = () => (
  <>
    <rect x="-3.5" y="-17" width="7" height="5" rx="1.5" fill="#f7d774" />
    <path d="M0 -17v-5" stroke="#f7d774" strokeWidth="1.6" />
  </>
)
const Top = ({ renk, golge }) => (
  <>
    <Kanca />
    <circle r="13" fill={renk} />
    <path d="M-13 0a13 13 0 0 0 26 0a16 12 0 0 1 -26 0" fill={golge} opacity="0.55" />
    <ellipse cx="-5" cy="-6" rx="3.5" ry="2.4" fill="#fff" opacity="0.8" transform="rotate(-35 -5 -6)" />
  </>
)
const Baston = () => (
  <g transform="rotate(12)" fill="none" strokeWidth="7">
    <path d="M-5 15V-6a7 7 0 0 1 14 0v2" stroke="#fff" strokeLinecap="round" />
    <path d="M-5 15V-6a7 7 0 0 1 14 0v2" stroke="#e5383b" strokeDasharray="4.5 5" />
  </g>
)
const Yildiz = () => (
  <path d="M0 -14L4 -5L14 -4L6.5 2.5L8.7 12L0 7L-8.7 12L-6.5 2.5L-14 -4L-4 -5Z" fill="#ffd75e" stroke="#e09a14" strokeWidth="1.4" strokeLinejoin="round" />
)
const Kurabiye = () => (
  <>
    <g fill="#c57b3b">
      <circle cy="-8" r="7.5" />
      <rect x="-13" y="-3" width="26" height="7.5" rx="3.7" />
      <path d="M-6 -2h12l3 14a3.7 3.7 0 0 1 -7 1.5l-2 -5l-2 5a3.7 3.7 0 0 1 -7 -1.5Z" />
    </g>
    <circle cx="-2.5" cy="-9" r="1.2" fill="#3a1d0b" />
    <circle cx="2.5" cy="-9" r="1.2" fill="#3a1d0b" />
    <path d="M-3 -5.5q3 2.5 6 0M-12 1.5q2 -2 4 0M8 1.5q2 -2 4 0" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    <circle cy="1" r="1.5" fill="#e5383b" />
    <circle cy="6" r="1.5" fill="#2fae66" />
  </>
)
const Can = () => (
  <>
    <path d="M0 -14c8 0 9 7 9.500 13c.4 5 2 6 4 9h-27c2 -3 3.600 -4 4 -9c.5 -6 1.500 -13 9.500 -13Z" fill="#f6b93b" />
    <path d="M0 -14c8 0 9 7 9.500 13c.4 5 2 6 4 9h-9c0 -10 0 -18 -4.500 -22Z" fill="#b26a00" opacity="0.45" />
    <circle cy="11" r="3.6" fill="#d48806" />
    <path d="M0 -14q-9 -7 -10 0q4 5 10 0q9 -7 10 0q-4 5 -10 0" fill="#e5383b" />
  </>
)
const CizgiliTop = () => (
  <>
    <Kanca />
    <clipPath id="agac-cizgili"><circle r="13" /></clipPath>
    <g clipPath="url(#agac-cizgili)">
      <rect x="-14" y="-14" width="28" height="28" fill="#fff" />
      <path d="M-14 -7h28M-14 1h28M-14 9h28" stroke="#e5383b" strokeWidth="4.4" />
    </g>
    <ellipse cx="-5" cy="-6" rx="3" ry="2" fill="#fff" opacity="0.8" />
  </>
)
const Hediye = () => (
  <>
    <rect x="-11" y="-7" width="22" height="19" rx="2.5" fill="#7c4dff" />
    <rect x="-2.5" y="-7" width="5" height="19" fill="#ffd75e" />
    <rect x="-13" y="-9" width="26" height="6" rx="2" fill="#6235e0" />
    <path d="M0 -9q-10 -8 -10 -1q4 3 10 1q10 -8 10 -1q-4 3 -10 1" fill="#ffd75e" />
  </>
)
const KarTanesi = () => (
  <>
    <g stroke="#eaf7ff" strokeWidth="2.4" strokeLinecap="round" fill="none">
      {[0, 60, 120].map((a) => (
        <path key={a} transform={`rotate(${a})`} d="M0 -14V14M-4 -11L0 -7L4 -11M-4 11L0 7L4 11" />
      ))}
    </g>
    <circle r="2.5" fill="#bfe6ff" />
  </>
)
const Corap = () => (
  <>
    <path d="M-7 -8H6V3c0 3 7 3 7 8c0 4 -5 4 -9 4C-3 15 -7 11 -7 5Z" fill="#e5383b" />
    <rect x="-9.5" y="-14" width="18" height="7.5" rx="3.5" fill="#fff" />
  </>
)
const Kalp = () => (
  <>
    <Kanca />
    <path d="M0 13C-16 2 -14 -11 -6.5 -11C-2.5 -11 0 -7.5 0 -5.5C0 -7.5 2.5 -11 6.5 -11C14 -11 16 2 0 13Z" fill="#ff6b9a" />
    <ellipse cx="-6.5" cy="-5" rx="3" ry="2" fill="#fff" opacity="0.7" transform="rotate(-35 -6.5 -5)" />
  </>
)

const Eldiven = () => (
  <>
    <path d="M-8 -5H6C8 0 9 5 8 9C7 15 -7 15 -9 9C-10 5 -9 0 -8 -5Z" fill="#2563eb" />
    <path d="M6 1C10 -4 15 -2 13 3C12 6 10 8 7 9Z" fill="#2563eb" />
    <rect x="-10.5" y="-12" width="18.5" height="8" rx="3.5" fill="#fff" />
    <path d="M-1 0V9M-5 4.5H3M-4 1.5L2 7.5M2 1.5L-4 7.5" stroke="#dbeafe" strokeWidth="1.4" strokeLinecap="round" />
  </>
)
const KardanAdam = () => (
  <>
    <circle cy="6" r="9" fill="#f8fbff" />
    <circle cy="-6" r="6.5" fill="#f8fbff" />
    <path d="M-6.5 -11H6.5M-4 -11V-17H4V-11Z" fill="#1f2937" stroke="#1f2937" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M-6 -1.5Q0 2 6 -1.5V1Q0 4.5 -6 1Z" fill="#e5383b" />
    <circle cx="-2.3" cy="-7" r="1" fill="#1f2937" />
    <circle cx="2.3" cy="-7" r="1" fill="#1f2937" />
    <path d="M0 -5.5L5 -4.3L0 -3.5Z" fill="#f97316" />
    <circle cy="7" r="1.1" fill="#1f2937" />
    <circle cy="11" r="1.1" fill="#1f2937" />
  </>
)

// Süs yerleri, dolma sırasıyla. Yerler karışık ki yarım dolu ağaç da dengeli dursun;
// süsler de her yeni hayalde farklı bir şey takılsın diye çeşitli.
const SUSLER = [
  { x: 118, y: 240, sus: <Corap /> },
  { x: 214, y: 236, sus: <Baston /> },
  { x: 160, y: 138, sus: <Hediye /> },
  { x: 84, y: 292, sus: <Kurabiye /> },
  { x: 186, y: 184, sus: <Can /> },
  { x: 140, y: 290, sus: <Eldiven /> },
  { x: 136, y: 196, sus: <Yildiz /> },
  { x: 238, y: 300, sus: <KardanAdam /> },
  { x: 170, y: 244, sus: <Kalp /> },
  { x: 190, y: 298, sus: <KarTanesi /> },
  { x: 112, y: 338, sus: <CizgiliTop /> },
  { x: 208, y: 340, sus: <Top renk="#4cc3f0" golge="#0f6a9c" /> },
]

// ---- Ağacın gövdesi ----
// Kat: üst nokta, alt kenar, yarı genişlik, dal sayısı
const KATLAR = [
  { ust: 214, alt: 352, en: 122, dal: 8 },
  { ust: 158, alt: 298, en: 102, dal: 7 },
  { ust: 104, alt: 242, en: 80, dal: 6 },
  { ust: 56, alt: 186, en: 58, dal: 5 },
].map(({ ust, alt, en, dal }) => {
  const g = (2 * en) / dal
  const orta = ust + (alt - ust) * 0.5
  const dallar = `q${g / 2} 20 ${g} 0`.repeat(dal)
  return {
    yesil: `M160 ${ust}C${160 - en * 0.22} ${orta} ${160 - en * 0.62} ${alt - 14} ${160 - en} ${alt - 6}${dallar}C${160 + en * 0.62} ${alt - 14} ${160 + en * 0.22} ${orta} 160 ${ust}Z`,
    kar: Array.from({ length: dal }, (_, i) => `M${160 - en + g * i + 3} ${alt - 5}q${g / 2 - 3} 17 ${g - 6} 0q${3 - g / 2} 8 ${6 - g} 0Z`).join(''),
  }
})

// Çapraz sarılan altın kurdele: [x0, y0, x1, y1]. Uçları ağacın kenarında kesilir.
const KURDELE = [
  [112, 150, 214, 170],
  [84, 198, 240, 222],
  [62, 254, 262, 278],
  [36, 308, 288, 334],
].map(([x0, y0, x1, y1]) => `M${x0} ${y0}C${x0 + (x1 - x0) * 0.3} ${(y0 + y1) / 2 + 20} ${x0 + (x1 - x0) * 0.7} ${y1 + 14} ${x1} ${y1}`)

// Her açılışta aynı yerde duran ışıklar (tohumlu rastgele)
function isiklar(adet, tohum, yap) {
  let s = tohum
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280
  return Array.from({ length: adet }, () => yap(r))
}
const AGAC_ISIK = isiklar(46, 11, (r) => {
  const y = 96 + r() * 246
  const w = (y - 60) * 0.36 * r()
  return { x: 160 + (r() < 0.5 ? -1 : 1) * w, y, b: 1.2 + r() * 1.7 }
})
const CEVRE_ISIK = isiklar(34, 47, (r) => {
  const y = 70 + r() * 290
  const w = (y - 40) * 0.42 + 10 + r() * 20
  return { x: 160 + (r() < 0.5 ? -1 : 1) * w, y, b: 0.7 + r() * 1.5, o: 0.3 + r() * 0.6 }
})

// Fotoğraflı süslerin asılacağı yerler (SUSLER sırası), ağaca dengeli dağılsın diye karışık.
const FOTO_SIRA = [8, 3, 7, 6, 4, 10, 11, 0, 1, 5, 9, 2]
// viewBox: x 20–300, y -16–424
const yuzde = ({ x, y }) => ({ left: `${((x - 20) / 280) * 100}%`, top: `${((y + 16) / 440) * 100}%` })

// sade: yalnız ağaç, kutu ve yazılar yok. fotografsiz: fotoğraf yerine süs (Yılın Özeti resmi için).
export default function YilbasiAgaci({ hayaller, sade = false, fotografsiz = false }) {
  const { tamamlanan, sus, yildiz } = agacDurumu(hayaller)
  const [acik, setAcik] = useState(null) // penceresi açılan hayal
  const gerceklesen = tamamlanan.filter((h) => !fotografsiz && h.real_photo_url).slice(-SUS_SAYISI)
  // Fotoğraflar önce yerleşir, kalan süsler sırayla boş yerlere takılır.
  const fotoYeri = new Map(gerceklesen.map((h, i) => [FOTO_SIRA[i], h]))
  const bosYerler = SUSLER.map((_, i) => i).filter((i) => !fotoYeri.has(i))
  const takili = new Set(bosYerler.slice(0, Math.max(0, sus - gerceklesen.length)))

  return (
    <div className={sade ? '' : 'kar-ust relative mt-6 flex flex-col items-center gap-2 rounded-2xl bg-[#1d4439] p-4 text-center sm:flex-row sm:gap-10 sm:px-10 sm:text-left'}>
      <div className={sade ? 'relative w-full' : 'relative w-60 shrink-0 sm:w-72'}>
        <svg
          viewBox="20 -16 280 440"
          role="img"
          aria-label={`Yılbaşı ağacı: ${SUS_SAYISI} süsten ${sus} tanesi takılı, yıldız ${yildiz ? 'yanıyor' : 'sönük'}`}
          className="block w-full overflow-visible"
        >
          <defs>
            <radialGradient id="agac-parilti">
              <stop offset="0" stopColor="#ffe9a8" />
              <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="agac-yesil">
              <stop offset="0" stopColor="#2fa35c" />
              <stop offset="0.5" stopColor="#1c8046" />
              <stop offset="1" stopColor="#0d5330" />
            </linearGradient>
            <linearGradient id="agac-govde">
              <stop offset="0" stopColor="#a56a3c" />
              <stop offset="1" stopColor="#5e3719" />
            </linearGradient>
            <linearGradient id="agac-altin">
              <stop offset="0" stopColor="#b8791d" />
              <stop offset="0.5" stopColor="#ffe7a0" />
              <stop offset="1" stopColor="#b8791d" />
            </linearGradient>
            <clipPath id="agac-sinir">
              {KATLAR.map((k, i) => <path key={i} d={k.yesil} />)}
            </clipPath>
          </defs>

          <ellipse cx="160" cy="220" rx="150" ry="190" fill="url(#agac-parilti)" opacity="0.2" />
          {CEVRE_ISIK.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.b} fill="#ffe9a8" opacity={p.o} />)}

          {/* Gövde ve altlık */}
          <ellipse cx="160" cy="410" rx="92" ry="8" fill="#000" opacity="0.25" />
          <path d="M146 340h28l5 66h-38Z" fill="url(#agac-govde)" />
          <path d="M126 398q34 -14 68 0l5 11q-39 9 -78 0Z" fill="#c1272d" />
          <path d="M126 398q34 -14 68 0l1 4q-35 -12 -70 0Z" fill="#ffe7a0" />

          {KATLAR.map((k, i) => (
            <g key={i}>
              <path d={k.yesil} fill="url(#agac-yesil)" />
              <path d={k.kar} fill="#f3faff" />
            </g>
          ))}

          <g clipPath="url(#agac-sinir)" fill="none">
            {KURDELE.map((d) => (
              <g key={d}>
                <path d={d} stroke="#062e1a" strokeWidth="9" opacity="0.28" transform="translate(0 4)" />
                <path d={d} stroke="url(#agac-altin)" strokeWidth="6.5" />
                <path d={d} stroke="#fff6d0" strokeWidth="1.4" opacity="0.8" transform="translate(0 -1.6)" />
              </g>
            ))}
          </g>

          {AGAC_ISIK.map((p, i) => (
            <g key={i} className="agac-isik" style={{ animationDelay: `${(i % 5) * 0.35}s` }}>
              {i % 3 === 0 && <circle cx={p.x} cy={p.y} r="9" fill="url(#agac-parilti)" opacity="0.6" />}
              <circle cx={p.x} cy={p.y} r={p.b} fill="#ffe9a8" />
            </g>
          ))}

          {SUSLER.map(({ x, y, sus: cizim }, i) => !fotoYeri.has(i) && (
            <g key={i} transform={`translate(${x} ${y})`}>
              {takili.has(i) ? (
                <g className="sus-tak" style={{ animationDelay: `${i * 0.07}s` }}>{cizim}</g>
              ) : (
                <circle r="8" fill="#052e16" fillOpacity="0.4" stroke="#ffe7a0" strokeOpacity="0.75" strokeWidth="1.4" strokeDasharray="2.5 3" />
              )}
            </g>
          ))}

          {/* Tepe yıldızı */}
          {yildiz && <circle cx="160" cy="46" r="60" fill="url(#agac-parilti)" opacity="0.9" />}
          <g transform="translate(160 46)">
            <path
              d="M0 -26L7.5 -9L26 -7.5L12 4.5L16.3 22.5L0 13L-16.3 22.5L-12 4.5L-26 -7.5L-7.5 -9Z"
              fill={yildiz ? '#ffd75e' : '#475f55'}
              stroke={yildiz ? '#fff3c4' : '#8fa79c'}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {yildiz && <path d="M0 -26L7.5 -9L26 -7.5L12 4.5L16.3 22.5L0 13Z" fill="#f0a81c" opacity="0.45" />}
          </g>
        </svg>

        {/* Gerçekleşen hayallerin fotoğrafları */}
        {[...fotoYeri].map(([yer, h]) => (
          <button
            key={h.id}
            type="button"
            onClick={() => setAcik(h)}
            aria-label={`${h.title}: hayal ve gerçek fotoğrafını aç`}
            style={yuzde(SUSLER[yer])}
            className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-altin bg-altin shadow-[0_0_12px_2px_rgba(255,215,94,0.55)] transition hover:z-10 hover:scale-125 sm:h-12 sm:w-12"
          >
            <span aria-hidden className="absolute -top-2 left-1/2 h-2 w-2.5 -translate-x-1/2 rounded-sm bg-altin" />
            <Fotograf url={h.real_photo_url} alt="" className="h-full w-full rounded-full" />
          </button>
        ))}
      </div>

      {!sade && <div className="min-w-0">
        <h2 className="text-xl font-bold sm:text-2xl">Yılbaşı ağacın</h2>
        <p className="mt-1 text-2xl font-bold text-altin sm:text-3xl">{sus} süs</p>
        <p className="mt-1 text-sm text-emerald-100">
          {hayaller.length === 0 ? 'İlk hayalini ekle, tamamlayınca ağacına süs takılsın.' : `${tamamlanan.length} / ${hayaller.length} hayal tamamlandı`}
        </p>
        <p className="mt-2 text-sm text-emerald-100">
          {yildiz ? '⭐ Yıldızın yanıyor! Tamamladığın her hayal yeni bir süs takar.' : 'Bir hayalinin bütün adımlarını bitir, ilk süsün takılsın ve yıldız yansın.'}
        </p>
        {gerceklesen.length > 0 && (
          <p className="mt-2 text-sm text-emerald-100">📸 Fotoğraflı süse dokun, hayalini gerçeğiyle yan yana gör.</p>
        )}
      </div>}

      {acik && (
        <Pencere baslikId="hayal-gercek-baslik" kapat={() => setAcik(null)}>
          <h2 id="hayal-gercek-baslik" className="text-center text-xl font-bold">{acik.title}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center text-sm font-semibold">
            <figure>
              <Fotograf url={acik.dream_photo_url} alt="Hayal" className="aspect-square w-full rounded-xl" />
              <figcaption className="mt-2">Hayal</figcaption>
            </figure>
            <figure>
              <Fotograf url={acik.real_photo_url} alt="Gerçek" className="aspect-square w-full rounded-xl" />
              <figcaption className="mt-2">Gerçek ⭐</figcaption>
            </figure>
          </div>
          <button type="button" onClick={() => setAcik(null)} className="mt-5 w-full rounded-xl bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800">
            Kapat
          </button>
        </Pencere>
      )}
    </div>
  )
}
