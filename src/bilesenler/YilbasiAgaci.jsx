// Yılbaşı ağacı: bütün hayallerin adımları bittikçe 12 süs yeri dolar,
// bir hayalin bütün adımları bitince tepedeki yıldız yanar.
// Sayıların hesabı lib/hayaller.js içindeki agacDurumu'nda.
import { SUS_SAYISI, agacDurumu } from '../lib/hayaller'

// Süs yerleri, dolma sırasıyla. Sıra karışık ki yarım dolu ağaç da dengeli dursun.
const SUSLER = [
  { x: 102, y: 214, renk: '#ef4444' },
  { x: 160, y: 164, renk: '#f2c14e' },
  { x: 100, y: 103, renk: '#7dd3fc' },
  { x: 182, y: 234, renk: '#ef4444' },
  { x: 78, y: 166, renk: '#f2c14e' },
  { x: 120, y: 132, renk: '#ef4444' },
  { x: 64, y: 232, renk: '#7dd3fc' },
  { x: 142, y: 206, renk: '#7dd3fc' },
  { x: 139, y: 102, renk: '#f2c14e' },
  { x: 118, y: 172, renk: '#7dd3fc' },
  { x: 124, y: 238, renk: '#f2c14e' },
  { x: 120, y: 70, renk: '#ef4444' },
]

// Ağaca sarılı ışık zincirleri: [başlangıç, eğri noktası, bitiş]
const ZINCIRLER = [
  [[84, 104], [120, 124], [156, 104]],
  [[64, 160], [120, 188], [176, 160]],
  [[52, 222], [120, 254], [188, 222]],
]
const ISIK_RENK = ['#fde047', '#f87171', '#60a5fa', '#4ade80', '#f0abfc']

// Eğri üzerinde eşit aralıklı noktalar
function noktalar([[x0, y0], [cx, cy], [x1, y1]], adet) {
  return Array.from({ length: adet }, (_, i) => {
    const t = (i + 0.5) / adet
    const u = 1 - t
    return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]
  })
}

export default function YilbasiAgaci({ hayaller }) {
  const { biten, toplam, sus, yildiz } = agacDurumu(hayaller)

  return (
    <div className="kar-ust relative mt-6 flex items-center gap-4 rounded-2xl bg-white/10 p-4 sm:gap-8 sm:px-8">
      <svg
        viewBox="0 0 240 284"
        role="img"
        aria-label={`Yılbaşı ağacı: ${SUS_SAYISI} süsten ${sus} tanesi takılı, yıldız ${yildiz ? 'yanıyor' : 'sönük'}`}
        className="w-36 shrink-0 sm:w-52"
      >
        <rect x="106" y="246" width="28" height="34" rx="3" fill="#92613a" />
        <g strokeWidth="8" strokeLinejoin="round">
          <path d="M120 138 L216 250 H24 Z" fill="#15803d" stroke="#15803d" />
          <path d="M120 84 L194 182 H46 Z" fill="#16a34a" stroke="#16a34a" />
          <path d="M120 42 L172 118 H68 Z" fill="#22b35a" stroke="#22b35a" />
        </g>

        {/* Işık zincirleri */}
        {ZINCIRLER.map((z, zi) => (
          <g key={zi}>
            <path d={`M${z[0]} Q${z[1]} ${z[2]}`} stroke="#14532d" strokeWidth="1.5" fill="none" />
            {noktalar(z, 6 + zi * 2).map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="3"
                fill={ISIK_RENK[(i + zi) % ISIK_RENK.length]}
                className="agac-isik"
                style={{ animationDelay: `${((i + zi) % 4) * 0.4}s`, filter: 'drop-shadow(0 0 3px currentColor)' }}
              />
            ))}
          </g>
        ))}

        {SUSLER.map(({ x, y, renk }, i) =>
          i < sus ? (
            <g key={i}>
              <circle cx={x} cy={y} r="10" fill={renk} />
              <circle cx={x - 3} cy={y - 3} r="2.5" fill="#fff" opacity="0.7" />
            </g>
          ) : (
            <circle key={i} cx={x} cy={y} r="9" fill="#052e16" fillOpacity="0.25" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="3 3" />
          ),
        )}

        {yildiz && <circle cx="120" cy="28" r="27" fill="#f2c14e" opacity="0.25" />}
        <path
          d="M120 8 L125.9 19.9 L139 21.8 L129.5 31.1 L131.8 44.2 L120 38 L108.2 44.2 L110.5 31.1 L101 21.8 L114.1 19.9 Z"
          fill={yildiz ? '#ffd75e' : '#475f55'}
          stroke={yildiz ? '#fff3c4' : '#8fa79c'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>

      <div className="min-w-0">
        <h2 className="text-xl font-bold">Yılbaşı ağacın</h2>
        <p className="mt-1 text-2xl font-bold text-altin">{sus} / {SUS_SAYISI} süs</p>
        <p className="mt-1 text-sm text-emerald-100">
          {toplam === 0 ? 'Bir hayal için yol seç, adımların bittikçe ağacın süslensin.' : `${biten} / ${toplam} adım tamamlandı`}
        </p>
        <p className="mt-3 text-sm text-emerald-100">
          {yildiz ? '⭐ Bir hayalini tamamladın, yıldızın yanıyor!' : 'Bir hayalinin bütün adımları bitince yıldız yanar.'}
        </p>
      </div>
    </div>
  )
}
