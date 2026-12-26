// Mektupların durduğu ahşap kutu. Kapalıyken mum mühürlü; mektuplar açılabilir olunca kapağı aralık durur
// ve içinden ışık gelir. Dokununca (aciliyor) kapak kalkar. Animasyonlar index.css'te ("Ahşap kutu").
import { useId } from 'react'

export default function AhsapKutu({ sayi = 0, hazir = false, aciliyor = false, className = '' }) {
  const id = useId()
  const zarflar = Math.min(sayi, 3)
  return (
    <svg viewBox="0 0 320 250" className={`overflow-visible ${hazir ? 'kutu-hazir' : ''} ${aciliyor ? 'kutu-aciliyor' : ''} ${className}`} aria-hidden>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8683a" /><stop offset="1" stopColor="#6e3d1c" />
        </linearGradient>
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98a53" /><stop offset="1" stopColor="#8f5229" />
        </linearGradient>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe9a8" /><stop offset="0.5" stopColor="#e0ac3c" /><stop offset="1" stopColor="#a87414" />
        </linearGradient>
        <radialGradient id={`${id}i`}>
          <stop offset="0" stopColor="#fff3b8" stopOpacity="0.95" /><stop offset="1" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="160" cy="240" rx="142" ry="9" fill="#000" opacity="0.35" />
      <ellipse className="kutu-isik" cx="160" cy="100" rx="165" ry="85" fill={`url(#${id}i)`} />
      <rect x="28" y="92" width="264" height="24" fill="#2c1508" />

      {/* Kutudan görünen zarflar */}
      {Array.from({ length: zarflar }, (_, i) => (
        <g key={i} transform={`translate(${[112, 62, 168][i]} 92) rotate(${[-2, -9, 8][i]} 45 30)`}>
          <g className="kutu-zarf" style={{ transitionDelay: `${0.12 + i * 0.07}s` }}>
            <rect width="92" height="62" rx="4" fill="#f6f0e4" stroke="#cdbb9c" strokeWidth="2" />
            <path d="M2 2L46 36L90 2" fill="#ebe0cb" stroke="#cdbb9c" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="46" cy="33" r="9" fill="#b91c1c" />
          </g>
        </g>
      ))}

      {/* Gövde: üç tahta, damarlar, budaklar */}
      <rect x="22" y="106" width="276" height="130" rx="8" fill={`url(#${id}a)`} stroke="#4a260f" strokeWidth="3" />
      <g stroke="#4a260f" fill="none" strokeLinecap="round">
        <path d="M24 149H296M24 193H296" strokeWidth="3" />
        <path d="M60 120C100 114 130 127 175 120S250 116 272 123M58 136C96 141 150 131 200 137M62 164C100 158 128 170 170 163S240 160 268 167M60 180C120 186 190 174 262 181M62 208C110 202 150 214 210 207S260 206 270 210M66 223C120 228 200 218 258 224" strokeWidth="1.6" opacity="0.5" />
        <ellipse cx="86" cy="172" rx="9" ry="4.5" strokeWidth="1.6" opacity="0.65" /><ellipse cx="238" cy="130" rx="8" ry="4" strokeWidth="1.6" opacity="0.65" />
      </g>
      {/* Pirinç köşeler */}
      {[[22, 1], [298, -1]].map(([x, yon]) => (
        <g key={x} transform={`translate(${x} 0) scale(${yon} 1)`} fill={`url(#${id}p)`} stroke="#7a5310" strokeWidth="1.5">
          <path d="M-2 236V204Q14 206 18 218Q32 220 32 238H4Q-2 238 -2 236Z" />
          <circle cx="7" cy="229" r="2.4" fill="#7a5310" />
        </g>
      ))}
      <g transform="translate(160 209)">
        <rect x="-34" y="-13" width="68" height="26" rx="6" fill={`url(#${id}p)`} stroke="#7a5310" strokeWidth="1.5" />
        <text y="6.5" textAnchor="middle" fontSize="18" fontWeight="800" fill="#4a260f">{sayi > 0 ? `✉ ${sayi}` : '✉'}</text>
      </g>

      {/* Kapak */}
      <g className="kutu-kapagi">
        <path d="M14 110V74Q14 44 46 44H274Q306 44 306 74V110Z" fill={`url(#${id}k)`} stroke="#4a260f" strokeWidth="3" strokeLinejoin="round" />
        <g stroke="#4a260f" fill="none" strokeLinecap="round">
          <path d="M17 78H303" strokeWidth="2.5" opacity="0.8" />
          <path d="M66 58C110 53 150 65 200 58S246 56 262 60M64 94C110 88 140 100 196 93S250 91 266 97" strokeWidth="1.6" opacity="0.5" />
        </g>
        {[48, 248].map((x) => (
          <g key={x} fill={`url(#${id}p)`} stroke="#7a5310" strokeWidth="1.5">
            <rect x={x} y="43" width="24" height="68" rx="3" /><circle cx={x + 12} cy="55" r="2.6" fill="#7a5310" /><circle cx={x + 12} cy="100" r="2.6" fill="#7a5310" />
          </g>
        ))}
        {/* Kapakta biriken kar */}
        <path d="M20 66Q18 40 48 38H272Q302 40 300 66Q292 74 284 63Q274 54 264 62Q250 74 238 60Q222 50 206 59Q190 70 176 57Q158 48 142 58Q126 70 112 58Q96 50 82 60Q66 73 54 61Q42 53 34 65Q26 74 20 66Z" fill="#fff" />
      </g>

      {/* Kapağı gövdeye bağlayan mum mühür: açılırken ortadan ikiye kırılır */}
      <clipPath id={`${id}sol`}><path d="M100 70H164L153 98L167 112L154 126L164 140L158 165H100Z" /></clipPath>
      <clipPath id={`${id}sag`}><path d="M220 70H164L153 98L167 112L154 126L164 140L158 165H220Z" /></clipPath>
      {['sol', 'sag'].map((yan) => (
        <g key={yan} className={`kutu-muhru kutu-muhru-${yan}`}>
          <g clipPath={`url(#${id}${yan})`}>
            <path d="M150 86H170V150L160 142L150 150Z" fill="#991b1b" />
            <path d="M160 88C171 82 181 90 187 96C196 101 193 111 195 119C196 129 187 134 182 141C175 149 167 145 158 149C148 151 141 144 134 139C125 133 128 124 124 115C123 105 132 100 138 93C145 86 152 90 160 88Z" fill="#b91c1c" />
            <circle cx="160" cy="118" r="23" fill="#c62828" stroke="#7f1d1d" strokeWidth="2.5" />
            <path d="M160 101L174 118H167L178 132H142L153 118H146Z" fill="#fecaca" />
          </g>
        </g>
      ))}
    </svg>
  )
}

// Kutunun yanındaki kâğıt ve tüy kalem: yeni mektup buradan yazılır.
export function KalemKagit({ className = '' }) {
  return (
    <svg viewBox="0 0 120 130" className={`overflow-visible ${className}`} aria-hidden>
      <ellipse cx="58" cy="122" rx="52" ry="6" fill="#000" opacity="0.3" />
      <g transform="rotate(-6 55 75)">
        <rect x="16" y="32" width="76" height="90" rx="3" fill="#dccdb0" transform="rotate(5 55 75)" />
        <rect x="14" y="30" width="76" height="90" rx="3" fill="#fffdf7" stroke="#cdbb9c" strokeWidth="1.5" />
        <path d="M24 46H56M24 60H78M24 74H72M24 88H50" stroke="#b9a988" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g className="tuy-kalem">
        <path d="M52 92L60 72L104 8" fill="none" stroke="#7a5310" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M60 74C52 46 74 16 112 0C116 28 102 60 68 70Z" fill="#c62828" />
        <path d="M62 72C70 44 88 20 112 0" fill="none" stroke="#fecaca" strokeWidth="2" />
        <path d="M74 48L66 40M84 34L76 26M80 40L94 38M72 54L88 52" stroke="#7f1d1d" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M52 92L55 79L62 82Z" fill="#e0ac3c" stroke="#7a5310" strokeWidth="1" />
      </g>
    </svg>
  )
}
