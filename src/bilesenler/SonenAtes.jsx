// Seri kopunca: kamp ateşi titreyip söner, duman çıkar. yaniyor=true olunca yeniden tutuşur.
// Animasyonlar index.css'te ("Sönen ateş").
export default function SonenAtes({ yaniyor = false, className = '' }) {
  return (
    <svg viewBox="0 0 160 150" className={`overflow-visible ${yaniyor ? 'ates-yandi' : 'ates-sonuyor'} ${className}`} aria-hidden>
      <ellipse className="ates-isik" cx="80" cy="92" rx="70" ry="54" fill="#fdba74" opacity="0.45" style={{ filter: 'blur(12px)' }} />
      <g fill="none" stroke="#94a3b8" strokeWidth="7" strokeLinecap="round">
        {['M80 104C66 88 94 76 80 58S92 32 80 14', 'M68 108C56 94 78 84 66 68S74 48 64 34', 'M94 108C106 94 86 82 98 66S88 46 98 30'].map((d, i) => (
          <path key={d} className="ates-duman" d={d} style={{ animationDelay: `${1.7 + i * 0.5}s` }} />
        ))}
      </g>
      <g className="ates-alev">
        <path className="ozet-alev" d="M80 18C88 46 118 60 114 92C112 112 98 122 80 122S48 112 46 92C44 74 58 66 62 48C70 54 72 62 72 68C80 54 83 38 80 18Z" fill="#f97316" />
        <path className="ozet-alev" style={{ animationDelay: '-0.5s' }} d="M81 54C86 70 104 80 101 98C99 112 91 120 80 120S60 112 59 98C58 88 68 82 70 72C76 76 77 81 77 85C81 77 83 66 81 54Z" fill="#fbbf24" />
        <path className="ozet-alev" style={{ animationDelay: '-0.9s' }} d="M80 84C83 94 92 98 90 107C89 115 85 119 80 119S71 115 70 107C69 101 78 95 80 84Z" fill="#fff7d6" />
      </g>
      <ellipse cx="80" cy="140" rx="58" ry="6" fill="#000" opacity="0.15" />
      {[[-14, '#7c4a24', 128], [14, '#8f5a2e', 128]].map(([aci, renk, y]) => (
        <g key={aci} transform={`rotate(${aci} 80 ${y})`}>
          <rect x="28" y={y - 8} width="104" height="16" rx="8" fill={renk} stroke="#4a260f" strokeWidth="2" />
          <path d={`M44 ${y - 2}H72M86 ${y + 2}H112`} stroke="#4a260f" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
          <ellipse cx={aci < 0 ? 128 : 32} cy={y} rx="4.5" ry="7" fill="#d9a066" stroke="#4a260f" strokeWidth="1.5" />
        </g>
      ))}
      <g className="ates-kor" fill="#ef4444">
        <circle cx="68" cy="121" r="3.5" /><circle cx="80" cy="118" r="4.5" /><circle cx="92" cy="121" r="3.5" />
      </g>
    </svg>
  )
}
