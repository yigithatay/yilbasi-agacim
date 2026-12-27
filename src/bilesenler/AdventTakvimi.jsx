// Advent takvimi penceresi: karlı bir ev, her güne bir kapak. Kapakların hepsi hayalin resminin bir parçası.
// Hangi kapağın ne zaman açılacağı lib/takvim.js'te, hareketler index.css'te ("Advent takvimi").
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gununSozu, kapaklar } from '../lib/takvim'
import { guzelTarih } from '../lib/tarih'

const KIS_MANZARASI = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 420">
<rect width="700" height="420" fill="#27407a"/><rect y="150" width="700" height="150" fill="#5a6fae"/><rect y="230" width="700" height="80" fill="#e59a86"/>
<circle cx="560" cy="85" r="42" fill="#fff3c4"/><g fill="#fff"><circle cx="80" cy="60" r="3"/><circle cx="190" cy="100" r="2.5"/><circle cx="300" cy="45" r="3"/><circle cx="420" cy="90" r="2.5"/><circle cx="660" cy="160" r="3"/></g>
<path d="M0 300L130 170L230 280L340 150L470 290L580 200L700 300V420H0Z" fill="#3b4f86"/><path d="M340 150L378 191L355 200L338 188L318 202L303 194ZM130 170L160 203L135 212L108 194Z" fill="#fff"/>
<path d="M0 320Q180 270 360 315T700 300V420H0Z" fill="#eaf3ff"/><path d="M0 365Q220 325 430 365T700 350V420H0Z" fill="#fff"/>
<g fill="#1c6b45"><path d="M80 235L125 350H35Z"/><path d="M165 270L198 355H132Z"/><path d="M620 225L668 350H572Z"/></g><g fill="#fff"><path d="M80 235L96 276L80 268L64 276Z"/><path d="M165 270L177 301L165 295L153 301Z"/><path d="M620 225L637 269L620 260L603 269Z"/></g>
<path d="M340 300H470V375H340Z" fill="#8a4b2a"/><path d="M320 306L405 245L490 306Z" fill="#fff"/><rect x="390" y="330" width="32" height="45" fill="#5b2e17"/><rect x="354" y="322" width="24" height="24" fill="#ffd75e"/><rect x="434" y="322" width="24" height="24" fill="#ffd75e"/></svg>`)}`

const RENKLER = ['#ef4444', '#f2c14e', '#22c55e', '#38bdf8']

export default function AdventTakvimi({ bugun, hayal, acilan, kapakAc, kapat }) {
  const pencere = useRef(null)
  const govde = useRef(null)
  const [yer, setYer] = useState(null) // { en, boy, kapak: [{ x, y, en, boy }] }: her kapağa resmin hangi parçası düşüyor
  const [secili, setSecili] = useState(null) // önde duran kapak: { gun, tarih, ...yer }
  const [not, setNot] = useState('')
  const [titreyen, setTitreyen] = useState(null)
  const [bozuk, setBozuk] = useState(false) // fotoğraf yüklenemedi
  const liste = kapaklar(bugun)
  const [yil, ay, bugunGun] = bugun.split('-').map(Number)
  const tarihi = (gun) => `${bugun.slice(0, 8)}${String(gun).padStart(2, '0')}`
  const resim = !bozuk && hayal?.dream_photo_url ? hayal.dream_photo_url : KIS_MANZARASI
  const ayAdi = new Date(yil, ay - 1, 1).toLocaleDateString('tr-TR', { month: 'long' })
  const acikSayisi = liste.filter((k) => acilan.includes(tarihi(k.gun))).length
  const bugunAcik = acilan.includes(bugun)

  useEffect(() => {
    const d = pencere.current
    d.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      d.close()
      document.body.style.overflow = ''
    }
  }, [])

  useLayoutEffect(() => {
    const olc = () => {
      const g = govde.current
      setYer({
        en: g.clientWidth,
        boy: g.clientHeight,
        kapak: [...g.children].map((k) => ({ x: k.offsetLeft, y: k.offsetTop, en: k.offsetWidth, boy: k.offsetHeight })),
      })
    }
    olc()
    const izle = new ResizeObserver(olc)
    izle.observe(govde.current)
    return () => izle.disconnect()
  }, [bugun])

  function dokun(gun, i) {
    if (gun > bugunGun) {
      setTitreyen(gun)
      setNot(`🔒 Bu kapak ${guzelTarih(tarihi(gun))} günü açılacak.`)
      return
    }
    setNot('')
    setSecili({ gun, tarih: tarihi(gun), ...yer.kapak[i] })
  }

  function kapagiBirak() {
    kapakAc(secili.tarih)
    setSecili(null)
  }

  const mesaj =
    not ||
    (acikSayisi === liste.length
      ? '🎉 Resmin tamamlandı!'
      : bugunAcik
        ? 'Yarın yeni bir kapak seni bekliyor.'
        : 'Parlayan kapak bugünün. Dokun ve aç.')

  return (
    <dialog
      ref={pencere}
      aria-labelledby="advent-baslik"
      onCancel={(e) => {
        e.preventDefault()
        if (secili) kapagiBirak()
        else kapat()
      }}
      // Arka arkaya Esc'e basılınca tarayıcı pencereyi kendisi kapatabilir; o zaman durum da kapansın
      onClose={() => pencere.current && !pencere.current.open && kapat()}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overflow-x-hidden bg-[linear-gradient(180deg,#071c33,#0f3a4a_60%,#0b3d2e)] text-white"
    >
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        {Array.from({ length: 22 }, (_, i) => (
          <span key={i} className="p-dus absolute text-white" style={{ left: `${(i * 61) % 100}%`, fontSize: `${0.6 + (i % 4) * 0.25}rem`, opacity: 0.5, animationDuration: `${10 + (i % 5) * 2}s`, animationDelay: `-${i * 1.7}s` }}>
            {i % 3 ? '•' : '❄'}
          </span>
        ))}
      </div>

      <div inert={!!secili} className="relative mx-auto flex min-h-full max-w-xl flex-col justify-center px-3 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="advent-baslik" className="text-xl font-extrabold sm:text-2xl">{ayAdi} takvimin</h2>
            <p className="break-words text-sm text-emerald-100">
              {hayal && !bozuk ? `Kapaklar açıldıkça hayalin aydınlanıyor: ${hayal.title}` : 'Kapaklar açıldıkça resim aydınlanıyor.'}
            </p>
          </div>
          <button type="button" onClick={kapat} aria-label="Takvimi kapat" className="shrink-0 rounded-full bg-black/30 px-3 py-1.5 hover:bg-black/50">✕</button>
        </div>

        <div className="mt-2">
          <Cati />
          <div className="advent-duvar relative px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
            <div aria-hidden className="mb-2 flex justify-between">
              {Array.from({ length: 15 }, (_, i) => (
                <span key={i} className="ampul h-3 w-2 rounded-b-full" style={{ '--renk': RENKLER[i % 4], animationDelay: `${(i % 4) * 0.35}s` }} />
              ))}
            </div>
            <div ref={govde} className="advent-govde relative grid grid-cols-5 gap-1 sm:grid-cols-7">
              {liste.map(({ gun, genis }, i) => {
                const acikMi = acilan.includes(tarihi(gun))
                const bugunMu = gun === bugunGun
                const durum = acikMi ? 'açıldı' : bugunMu ? 'bugün' : gun > bugunGun ? 'kilitli' : 'açılabilir'
                return (
                  <button
                    key={gun}
                    type="button"
                    onClick={() => dokun(gun, i)}
                    onAnimationEnd={() => titreyen === gun && setTitreyen(null)}
                    aria-label={`${gun} ${ayAdi}, ${durum}`}
                    className={`relative h-[clamp(3rem,8.4vh,4.5rem)] rounded border focus-visible:outline-4 focus-visible:outline-white ${genis ? 'col-span-2' : ''} ${
                      bugunMu && !acikMi ? 'advent-bugun z-10 border-altin' : acikMi ? 'border-amber-100' : 'border-altin/80'
                    } ${titreyen === gun ? 'advent-titre' : ''}`}
                  >
                    <span aria-hidden className="absolute inset-0 overflow-hidden rounded-[3px]">
                      {yer?.kapak[i] && <Parca resim={resim} yer={yer} kapak={yer.kapak[i]} bozuldu={() => setBozuk(true)} />}
                      {!acikMi && !bugunMu && <span className="absolute inset-0 bg-[#0a2a3f]/60" />}
                    </span>
                    {acikMi ? (
                      <span aria-hidden className="absolute bottom-0.5 right-0.5 text-xs">⭐</span>
                    ) : (
                      <span aria-hidden className="absolute bottom-1 right-1 flex h-6 min-w-6 items-center justify-center rounded-full border border-altin bg-[#7a1f22] text-xs font-bold">{gun}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
          <Zemin />
        </div>

        <p role="status" className="mt-3 text-center font-semibold">{mesaj}</p>
        <button type="button" onClick={kapat} className="mx-auto mt-2 rounded-xl px-5 py-2 font-semibold hover:bg-white/10">
          {bugunAcik ? 'Kapat' : 'Şimdi değil'}
        </button>
      </div>

      {secili && <OndekiKapak secili={secili} yer={yer} resim={resim} tekrar={acilan.includes(secili.tarih)} birak={kapagiBirak} />}
    </dialog>
  )
}

// Resmin tamamı her kapağın içine konur, kapağın yeri kadar kaydırılır; kapak kendi parçasını gösterir.
function Parca({ resim, yer, kapak, oran = 1, kaydir = [0, 0], bozuldu }) {
  return (
    <img
      src={resim}
      alt=""
      draggable={false}
      onError={bozuldu}
      className="absolute max-w-none object-cover"
      style={{ width: yer.en * oran, height: yer.boy * oran, left: -kapak.x * oran + kaydir[0], top: -kapak.y * oran + kaydir[1] }}
    />
  )
}

function OndekiKapak({ secili, yer, resim, tekrar, birak }) {
  const [acildi, setAcildi] = useState(false)
  const dugme = useRef(null)
  const EN = 256
  const BOY = 300
  const oran = Math.max(EN / secili.en, BOY / secili.boy)

  useEffect(() => {
    dugme.current.focus({ preventScroll: true })
    const azalt = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sayac = setTimeout(() => setAcildi(true), azalt ? 0 : tekrar ? 350 : 1000)
    return () => clearTimeout(sayac)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-7 overflow-hidden bg-[#051826]/90 p-4">
      <div className={`advent-kutu relative ${acildi ? 'advent-acik' : ''}`} style={{ width: EN, height: BOY }}>
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg border-8 border-[#8a2327] bg-[#fffdf7] p-4 text-center text-[#3d3128] shadow-2xl ring-4 ring-altin">
          {acildi && (
            <>
              <span aria-hidden className="text-2xl">⭐</span>
              <p className="font-serif text-xl leading-snug">{gununSozu(secili.tarih)}</p>
              <p className="text-sm text-[#75644f]">{guzelTarih(secili.tarih)}</p>
            </>
          )}
        </div>
        {acildi && !tekrar && (
          <span aria-hidden className="absolute left-1/2 top-1/2">
            {Array.from({ length: 28 }, (_, i) => {
              const aci = (i / 28) * Math.PI * 2
              const uzak = 140 + ((i * 37) % 80)
              return (
                <span
                  key={i}
                  className={`ozet-konfeti absolute ${i % 3 ? 'h-3 w-1.5' : 'h-2 w-2 rounded-full'}`}
                  style={{ background: RENKLER[i % 4], '--x': `${Math.cos(aci) * uzak}px`, '--y': `${Math.sin(aci) * uzak}px`, '--d': `${(i * 97) % 720}deg` }}
                />
              )
            })}
          </span>
        )}
        <div aria-hidden className="advent-kapak absolute inset-0">
          <div className="advent-on absolute inset-0 overflow-hidden rounded-lg border-[6px] border-altin">
            <Parca resim={resim} yer={yer} kapak={secili} oran={oran} kaydir={[(EN - secili.en * oran) / 2, (BOY - secili.boy * oran) / 2]} />
            <span className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-altin bg-[#7a1f22] text-5xl font-black">{secili.gun}</span>
          </div>
          <div className="advent-arka absolute inset-0 rounded-lg border-[6px] border-altin bg-[#5b1518]" />
        </div>
      </div>
      <button ref={dugme} type="button" onClick={birak} className={`rounded-xl bg-altin px-7 py-3 font-bold text-slate-900 shadow-lg transition-opacity hover:brightness-95 ${acildi ? '' : 'opacity-0'}`}>
        Güne başla
      </button>
    </div>
  )
}

function Cati() {
  return (
    <svg viewBox="0 0 580 178" className="-mb-px block w-full max-sm:-mt-1" style={{ maxHeight: '19vh' }} preserveAspectRatio="none" aria-hidden>
      <rect x="432" y="34" width="50" height="90" fill="#8a2327" />
      <path d="M432 60h50M432 82h50" stroke="#6b1a1d" strokeWidth="3" />
      <rect x="424" y="22" width="66" height="18" rx="9" fill="#fff" />
      <path d="M290 22L578 178H2Z" fill="#54161a" />
      <path d="M290 48L528 178H52Z" fill="#6b1a1d" />
      <circle cx="290" cy="128" r="35" fill="#f2c14e" />
      <circle cx="290" cy="128" r="29" fill="#ffe08a" />
      <path d="M290 99v58M261 128h58" stroke="#8a2327" strokeWidth="5" />
      <path d="M290 8L580 168Q568 188 551 168Q533 188 513 160Q489 172 473 146Q449 156 431 128Q407 138 390 108Q366 116 348 86Q322 94 290 56Q258 94 232 86Q214 116 190 108Q173 138 149 128Q131 156 107 146Q91 172 67 160Q47 188 29 168Q12 188 0 168Z" fill="#fff" />
      <path className="agac-isik" d="M290 0l9 19 21 2-16 14 5 21-19-11-19 11 5-21-16-14 21-2z" fill="#f2c14e" />
    </svg>
  )
}

function Zemin() {
  return (
    <svg viewBox="0 0 580 40" className="-mt-1 block w-full overflow-visible" aria-hidden>
      <path d="M36 26l20-44 20 44zM498 26l22-50 22 50z" fill="#1c8046" />
      <path d="M56 -18l8 18-8-4-8 4zM520 -24l9 21-9-5-9 5z" fill="#fff" />
      <path d="M0 14Q30 0 70 10T160 8T260 10T360 7T470 10T580 12V34Q560 40 540 40H40Q14 40 0 34Z" fill="#fff" />
    </svg>
  )
}
