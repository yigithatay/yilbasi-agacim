// Karlı gecede yan yana üç minik Noel Baba, her biri elinde bir link tutar. Neresine basılsa link açılır.
// Hareketleri index.css'te ("Minik Noel Babalar"): nefes alır, göz kırpar, üstüne gelince zıplar.

// Paketler her yapay zekânın bilinen rengine yakın; üstlerindeki beyaz yazı okunsun diye biraz koyu.
// [sol, sağ]: ikisi farklıysa renk geçişli (Gemini: maviden mora)
const RENKLER = { ChatGPT: ['#0b7d62', '#0b7d62'], Gemini: ['#2f62d3', '#8a4cc4'], Claude: ['#cb5a2e', '#cb5a2e'] }
const BASKA = ['#b91c1c', '#b91c1c']
const KURK = [[28, 46, 10], [42, 42, 10.5], [56, 40, 10.5], [70, 39.5, 10.5], [84, 40, 10.5], [98, 42, 10.5], [112, 46, 10]]
const YILDIZLAR = [[36, 34], [120, 16], [205, 40], [300, 14], [395, 36], [490, 16], [565, 40], [580, 120], [20, 110]]

function Goz({ x, oran = 1 }) {
  return (
    <>
      <ellipse cx={x} cy="66" rx={6.4 * oran} ry={7.8 * oran} fill="#2b1d1a" />
      <circle cx={x + 2.2} cy="62.6" r={2.6 * oran} fill="#fff" />
      <circle cx={x - 2} cy="69.4" r="1.3" fill="#fff" />
    </>
  )
}

// Üç ayrı yüz: gülen, göz kırpan, gözlüklü
const YUZLER = [
  {
    goz: <g className="noel-goz"><Goz x={51} /><Goz x={89} /></g>,
    agiz: (
      <>
        <path d="M62 87Q70 99 78 87Z" fill="#8c2f39" />
        <path d="M66 92Q70 96 74 92Q70 89 66 92Z" fill="#ff8a94" />
      </>
    ),
  },
  {
    goz: (
      <>
        <g className="noel-goz"><Goz x={51} /></g>
        <path d="M81 68Q89 58 97 68" fill="none" stroke="#2b1d1a" strokeWidth="3.6" strokeLinecap="round" />
      </>
    ),
    agiz: <path d="M62 88Q70 97 78 88" fill="none" stroke="#8c2f39" strokeWidth="3" strokeLinecap="round" />,
    elSallar: true,
  },
  {
    goz: (
      <>
        <g className="noel-goz"><Goz x={51} oran={0.9} /><Goz x={89} oran={0.9} /></g>
        <g fill="#fff" fillOpacity="0.13" stroke="#e8b33c" strokeWidth="2.8">
          <circle cx="51" cy="66" r="12.5" />
          <circle cx="89" cy="66" r="12.5" />
          <path d="M63.5 64Q70 60 76.5 64" fill="none" />
        </g>
      </>
    ),
    agiz: <ellipse cx="70" cy="91" rx="4" ry="4.8" fill="#8c2f39" />,
  },
]

function NoelBaba({ ad, sira }) {
  const { goz, agiz, elSallar } = YUZLER[sira % 3]
  const [sol, sag] = RENKLER[ad] ?? BASKA
  const renkId = `paket-${sira}`
  return (
    <svg viewBox="0 0 140 196" className="block w-full overflow-visible" aria-hidden>
      <linearGradient id={renkId}>
        <stop offset="0" stopColor={sol} />
        <stop offset="1" stopColor={sag} />
      </linearGradient>
      <g className="noel-zipla">
        {/* çizmeler ve paçalar */}
        <ellipse cx="52" cy="184" rx="17" ry="9" fill="#4a2c20" />
        <ellipse cx="88" cy="184" rx="17" ry="9" fill="#4a2c20" />
        <rect x="38" y="170" width="28" height="9" rx="4.5" fill="#fff" />
        <rect x="74" y="170" width="28" height="9" rx="4.5" fill="#fff" />
        <g className="noel-govde" style={{ animationDelay: `-${sira * 0.8}s` }}>
          <path d="M24 150C22 112 44 100 70 100S118 112 116 150C116 170 98 176 70 176S24 170 24 150Z" fill="#e23b41" />
          <path d="M26 160Q70 176 114 160Q114 172 100 174Q70 180 40 174Q26 172 26 160Z" fill="#fff" />
        </g>
        <g className="noel-bas" style={{ animationDelay: `-${sira * 1.1}s` }}>
          <circle cx="24" cy="70" r="7.5" fill="#f7b999" />
          <circle cx="116" cy="70" r="7.5" fill="#f7b999" />
          <ellipse cx="70" cy="66" rx="46" ry="40" fill="#ffd9bf" />
          {/* sakal, ağız, bıyık */}
          <path d="M24 70C16 78 18 90 27 93C25 104 36 111 45 107C50 117 63 118 70 112C77 118 90 117 95 107C104 111 115 104 113 93C122 90 124 78 116 70C112 82 100 84 92 80C84 76 76 77 70 80C64 77 56 76 48 80C40 84 28 82 24 70Z" fill="#fff" />
          {agiz}
          <path d="M70 79C62 73 50 75 46 83C54 90 65 88 70 83C75 88 86 90 94 83C90 75 78 73 70 79Z" fill="#f3f6fb" />
          <ellipse cx="37" cy="77" rx="8" ry="5.5" fill="#ff9d9d" opacity="0.75" />
          <ellipse cx="103" cy="77" rx="8" ry="5.5" fill="#ff9d9d" opacity="0.75" />
          {goz}
          <ellipse cx="70" cy="76" rx="6.5" ry="5.2" fill="#f58a72" />
          <ellipse cx="68" cy="74.5" rx="2" ry="1.3" fill="#fff" opacity="0.8" />
          {/* külah, ponpon, kürk */}
          <path d="M26 44C26 12 52 -8 80 -4C104 0 118 16 128 34C131 42 126 46 120 44C115 38 112 38 112 46Z" fill="#e23b41" />
          <path d="M88 6C102 10 114 22 120 38" fill="none" stroke="#c02a33" strokeWidth="4" strokeLinecap="round" />
          <circle cx="126" cy="46" r="11" fill="#fff" />
          {KURK.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" />)}
        </g>
        {elSallar && (
          <g className="noel-el">
            <path d="M108 124L128 106" stroke="#d2323a" strokeWidth="17" strokeLinecap="round" />
            <path d="M125 97L138 111" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
            <circle cx="141" cy="95" r="11" fill="#7a1f22" />
            <circle cx="131" cy="91" r="5" fill="#7a1f22" />
          </g>
        )}
        {/* paket: linkin adı üstünde */}
        <rect x="17" y="124" width="106" height="42" rx="11" fill={`url(#${renkId})`} />
        <rect x="17" y="124" width="106" height="9" rx="4.5" fill="#ffd257" />
        <path d="M70 126C60 108 42 110 45 121C47 131 61 130 70 126C79 130 93 131 95 121C98 110 80 108 70 126Z" fill="#ffd257" stroke="#e0a526" strokeWidth="1.8" />
        <circle cx="70" cy="125" r="5" fill="#ffe89a" stroke="#e0a526" strokeWidth="1.8" />
        <text x="70" y="154.5" textAnchor="middle" fontSize="17.5" fontWeight="700" fill="#fff">{ad}</text>
        {/* eldivenler */}
        <circle cx="19" cy="146" r="10.5" fill="#7a1f22" />
        <rect x="8" y="129" width="22" height="9" rx="4.5" fill="#fff" />
        {!elSallar && (
          <>
            <circle cx="121" cy="146" r="10.5" fill="#7a1f22" />
            <rect x="110" y="129" width="22" height="9" rx="4.5" fill="#fff" />
          </>
        )}
      </g>
    </svg>
  )
}

// linkler: [[ad, adres]]
export default function MinikNoelBabalar({ linkler }) {
  return (
    <div className="relative mt-3 overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#0f2a44,#17506a)] px-1.5 pb-2 pt-7 max-sm:-ml-10 sm:px-4">
      <svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full" aria-hidden>
        {YILDIZLAR.map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 2 ? 2 : 3} fill="#fff" opacity="0.8" />)}
      </svg>
      <span aria-hidden className="absolute -inset-x-4 bottom-0 h-6 rounded-t-[50%] bg-white" />
      <div className="relative mx-auto flex max-w-lg justify-center gap-0.5 sm:gap-4">
        {linkler.map(([ad, adres], i) => (
          <a
            key={ad}
            href={adres}
            target="_blank"
            rel="noopener noreferrer"
            className="noel-link block min-w-0 max-w-40 flex-1 rounded-xl focus-visible:outline-4 focus-visible:outline-altin"
          >
            <NoelBaba ad={ad} sira={i} />
            <span className="sr-only">{ad} (yeni sekmede açılır)</span>
          </a>
        ))}
      </div>
    </div>
  )
}
