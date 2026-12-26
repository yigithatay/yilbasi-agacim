// Yılın Özeti: tam ekran, dokundukça ya da kaydırdıkça ilerleyen kartlar. Her kartın kendi küçük sahnesi var.
// Animasyonların hepsi index.css'te ("Yılın Özeti"); hareketi azaltan cihazlarda durur.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { KATEGORILER } from '../data/ornekVeri'
import { hayalleriGetir } from '../lib/hayaller'
import { ozetHesapla, ozetResmi, ozetYili, sureYaz } from '../lib/ozet'
import { useProfil } from '../lib/profil'
import { acilabilir, mektuplariGetir } from '../lib/mektup'
import { bugunuIsaretle } from '../lib/seri'
import { guzelTarih, useBugun } from '../lib/tarih'
import { Fotograf, Hata, KATEGORI_SIMGE } from '../bilesenler/ortak'
import AhsapKutu from '../bilesenler/AhsapKutu'
import YilbasiAgaci from '../bilesenler/YilbasiAgaci'
import { MektupAc, Zarf } from '../bilesenler/Zarf'

export default function YilOzeti({ git }) {
  const bugun = useBugun()
  const { profil } = useProfil()
  const [veri, setVeri] = useState(null) // { hayaller, ozet, mektupSayisi, mektuplar }
  const [hata, setHata] = useState(null)
  const [sira, setSira] = useState(0)
  const kapat = () => git('board')

  useEffect(() => {
    let gecerli = true
    Promise.all([hayalleriGetir(), bugunuIsaretle(bugun), mektuplariGetir().catch(() => [])]) // mektupsuz da özet açılır
      .then(([hayaller, { gunler }, mektuplar]) =>
        gecerli && setVeri({
          hayaller,
          ozet: ozetHesapla(hayaller, gunler),
          mektupSayisi: mektuplar.length,
          mektuplar: mektuplar.filter((m) => acilabilir(m, bugun) && m.opens_on.startsWith(String(ozetYili(bugun)))),
        }),
      )
      .catch((e) => {
        console.error(e)
        if (gecerli) setHata('Özetin hazırlanamadı. Tekrar dene.')
      })
    return () => {
      gecerli = false
    }
  }, [bugun])

  const kartlar = veri ? kartlariKur({ ...veri, isim: profil?.first_name, yil: ozetYili(bugun) }) : []
  const son = sira >= kartlar.length - 1
  const ileri = () => setSira((s) => Math.min(s + 1, kartlar.length - 1))
  const geri = () => setSira((s) => Math.max(s - 1, 0))

  // Klavye: oklar ilerletir, Esc kapatır. Açıkken arkadaki sayfa kaymasın.
  useEffect(() => {
    const tus = (e) => {
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'ArrowRight') ileri()
      if (e.key === 'ArrowLeft') geri()
      if (e.key === 'Escape') kapat()
    }
    window.addEventListener('keydown', tus)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', tus)
      document.body.style.overflow = ''
    }
  })

  // Parmakla sola kaydırınca ileri, sağa kaydırınca geri
  const basla = useRef(null)
  function birak(e) {
    const fark = basla.current === null ? 0 : e.clientX - basla.current
    basla.current = null
    if (fark < -50) ileri()
    if (fark > 50) geri()
  }

  const kart = kartlar[sira]
  return (
    <section
      aria-label="Yılın Özeti"
      className="fixed inset-0 z-50 flex touch-pan-y justify-center overflow-hidden bg-[#06231a] text-white"
      onPointerDown={(e) => (basla.current = e.clientX)}
      onPointerUp={birak}
      onPointerCancel={() => (basla.current = null)}
    >
      {kart && (
        <div key={`zemin${sira}`} aria-hidden className="ozet-zemin absolute inset-0" style={{ background: kart.zemin }}>
          <span className="ozet-isik absolute -left-24 top-10 h-80 w-80 rounded-full blur-3xl" style={{ background: kart.isik[0] }} />
          <span className="ozet-isik absolute -right-24 bottom-10 h-96 w-96 rounded-full blur-3xl" style={{ background: kart.isik[1], animationDelay: '-4s' }} />
        </div>
      )}
      <Kar />
      <div className="relative flex h-full w-full max-w-md flex-col px-5 pb-6 pt-4">
        <div className="flex gap-1.5" aria-hidden>
          {kartlar.map((_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
              {i <= sira && <span className={`block h-full rounded-full bg-white ${i === sira ? 'ozet-dol' : ''}`} />}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-sm font-semibold">
          <span>🎄 Yılın Özeti</span>
          <button type="button" onClick={kapat} aria-label="Özeti kapat" className="rounded-full bg-black/20 px-3 py-1.5 hover:bg-black/40">✕</button>
        </div>

        <div className="-mx-2 flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-2 py-4 text-center" aria-live="polite">
          {hata && <Hata mesaj={hata} />}
          {!veri && !hata && <p className="my-auto">Yılın hazırlanıyor…</p>}
          {kart && <div key={sira} className="ozet-sahne my-auto">{kart.icerik}</div>}
        </div>

        {kart && (
          <div className="flex gap-3">
            {sira > 0 && (
              <button type="button" onClick={geri} aria-label="Önceki kart" className="rounded-xl bg-black/20 px-5 py-3 font-semibold hover:bg-black/40">←</button>
            )}
            <button type="button" onClick={son ? kapat : ileri} className="flex-1 rounded-xl bg-white px-5 py-3 font-bold text-slate-900 shadow-lg transition hover:bg-emerald-50 active:scale-95">
              {sira === 0 ? 'Başla' : son ? 'Yeni hayallere geç 🎄' : 'Devam'}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

function kartlariKur({ hayaller, ozet, mektupSayisi, mektuplar, isim, yil }) {
  const enCok = ozet.kategoriler[0]
  return [
    {
      zemin: 'linear-gradient(160deg, #7f1d1d, #b91c1c 55%, #14532d)',
      isik: ['#fbbf2455', '#22c55e44'],
      icerik: (
        <>
          <HediyeKutusu />
          <h1 className="mt-6 text-4xl font-extrabold leading-tight">{isim ? `${isim}, ` : ''}{yil} böyle geçti</h1>
          <p className="mt-4 text-lg text-white/85">{guzelTarih(ozet.ilkGun)} gününden bugüne neler yaptığına bakalım.</p>
        </>
      ),
    },
    {
      zemin: 'linear-gradient(160deg, #064e3b, #047857 60%, #0f2a44)',
      isik: ['#34d39955', '#38bdf844'],
      icerik: (
        <>
          <AdimYolu />
          <p className="mt-2 text-lg text-white/85">Hayallerin için</p>
          <Sayi deger={ozet.adim} />
          <p className="text-2xl font-bold">adım attın</p>
          {ozet.dakika > 0 && <p className="mt-6 text-white/85">Hayallerine tam <b className="text-altin">{sureYaz(ozet.dakika)}</b> ayırdın.</p>}
          {ozet.surpriz > 0 && <p className="mt-3 text-white/85">🎁 {ozet.surpriz} sürpriz görevi de tamamladın.</p>}
        </>
      ),
    },
    enCok && {
      zemin: 'linear-gradient(160deg, #1e1b4b, #4c1d95 60%, #831843)',
      isik: ['#a78bfa66', '#f472b655'],
      icerik: (
        <>
          <p className="text-lg text-white/85">En çok emek verdiğin alan</p>
          <Yorunge ortada={enCok[0]} />
          <h2 className="mt-3 text-3xl font-extrabold">{KATEGORILER[enCok[0]]}</h2>
          <ul className="mt-8 space-y-3 text-left">
            {ozet.kategoriler.map(([ad, sayi], i) => (
              <li key={ad}>
                <div className="flex justify-between text-sm font-semibold"><span>{KATEGORILER[ad]}</span><span>{sayi} adım</span></div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/15">
                  <div className="ozet-cubuk h-full rounded-full bg-gradient-to-r from-amber-300 to-altin" style={{ width: `${(sayi / enCok[1]) * 100}%`, animationDelay: `${0.6 + i * 0.18}s` }} />
                </div>
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      zemin: 'linear-gradient(160deg, #7c2d12, #c2410c 55%, #7f1d1d)',
      isik: ['#fde04755', '#fb718555'],
      icerik: (
        <>
          <Alev />
          <p className="mt-4 text-lg text-white/85">En uzun serin</p>
          <Sayi deger={ozet.enUzunSeri} />
          <p className="text-2xl font-bold">gün üst üste</p>
          <SeriNoktalari gun={ozet.enUzunSeri} />
          <p className="mt-6 text-white/85">Toplam {ozet.toplamGun} gün buraya uğradın.</p>
          {mektupSayisi > 0 && mektuplar.length === 0 && <p className="mt-2 text-white/85">💌 Kendine <b className="text-altin">{mektupSayisi} mektup</b> yazdın.</p>}
        </>
      ),
    },
    ozet.neden && {
      zemin: 'linear-gradient(160deg, #0f2a44, #1e40af 60%, #0b3d2e)',
      isik: ['#60a5fa55', '#fde68a33'],
      icerik: (
        <>
          <p className="text-lg text-white/85">“{ozet.neden.title}” için yola çıkarken demiştin ki:</p>
          <blockquote className="relative mx-auto mt-8 rotate-[-2deg] break-words rounded-sm bg-[#f6f0e4] px-6 py-9 font-serif text-2xl italic leading-snug text-[#3d3128] shadow-2xl">
            <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 bg-altin/70 shadow" />
            <Kelimeler metin={ozet.neden.answers.neden} />
          </blockquote>
          <p className="mt-6 text-white/85">Hâlâ aynı şeyi hissediyorsan, doğru yoldasın.</p>
        </>
      ),
    },
    mektuplar.length > 0 && {
      zemin: 'linear-gradient(160deg, #3b0764, #9f1239 55%, #0f2a44)',
      isik: ['#fda4af55', '#fde68a44'],
      icerik: <MektupSayfasi mektuplar={mektuplar} />,
    },
    ozet.gerceklesen.length > 0 && {
      zemin: 'linear-gradient(160deg, #78350f, #b45309 50%, #14532d)',
      isik: ['#fde04766', '#86efac44'],
      icerik: <HayalGercek hayaller={ozet.gerceklesen} />,
    },
    {
      zemin: 'linear-gradient(180deg, #06231a, #0b3d2e 45%, #0f2a44)',
      isik: ['#fde04733', '#34d39944'],
      icerik: <SonKart hayaller={hayaller} ozet={ozet} yil={yil} isim={isim} />,
    },
  ].filter(Boolean)
}

// Sıfırdan yukarı sayan büyük sayı
function Sayi({ deger }) {
  const [gorunen, setGorunen] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setGorunen(deger)
    const basla = performance.now()
    let kare
    const say = (an) => {
      const oran = Math.min(1, (an - basla) / 900)
      setGorunen(Math.round(deger * (1 - (1 - oran) ** 3)))
      if (oran < 1) kare = requestAnimationFrame(say)
    }
    kare = requestAnimationFrame(say)
    return () => cancelAnimationFrame(kare)
  }, [deger])
  return (
    <p className="ozet-sayi relative mx-auto w-fit text-8xl font-black text-altin drop-shadow-lg">
      <Konfeti adet={22} gecikme={0.95} />
      <span aria-hidden>{gorunen}</span>
      <span className="sr-only">{deger}</span>
    </p>
  )
}

// Önce "şu kadar hayalin gerçek oldu" ve dağıtılan kartlar, sonra kartlar tek tek.
function HayalGercek({ hayaller }) {
  const [i, setI] = useState(null) // null: bütün kartlar
  const baslik = useRef(null)
  const adet = hayaller.length

  // Kart değişince küçük ekranda da başlıktan başlasın
  useEffect(() => {
    baslik.current?.scrollIntoView({ block: 'nearest' })
  }, [i])

  if (i === null) {
    return (
      <>
        <Sayi deger={adet} />
        <h2 className="text-3xl font-extrabold">hayalin gerçek oldu!</h2>
        <button type="button" onClick={() => setI(0)} className="mt-5 rounded-xl bg-altin px-6 py-3 font-bold text-slate-900 shadow-lg hover:brightness-95">
          {adet === 1 ? 'Kartı aç' : 'Tek tek bak'}
        </button>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-2 gap-y-4">
          {hayaller.map((h, sira) => (
            <li key={h.id} className="hayal-dagit w-24" style={{ '--aci': `${((sira * 5) % 11) - 5}deg`, animationDelay: `${0.9 + Math.min(sira * 0.18, 2)}s` }}>
              <button type="button" onClick={() => setI(sira)} className="block w-full rounded-sm bg-white p-1.5 pb-2 text-slate-900 shadow-2xl transition hover:scale-105">
                <Fotograf url={h.real_photo_url ?? h.dream_photo_url} alt="" className="aspect-square w-full" />
                <span className="mt-1.5 line-clamp-2 block break-words text-xs font-bold leading-tight">{h.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </>
    )
  }

  const h = hayaller[i]
  const ok = 'flex h-11 w-11 items-center justify-center rounded-full bg-black/25 text-xl font-bold hover:bg-black/40 disabled:opacity-30'
  const damga = <span aria-hidden className="ozet-damga absolute -left-8 top-5 rounded-lg border-4 border-red-600 bg-white/90 px-3 py-1 text-lg font-black uppercase text-red-600">Oldu!</span>
  return (
    <>
      <h2 key={h.id} ref={baslik} className="scroll-mt-4 break-words text-3xl font-extrabold">{h.title}</h2>
      {h.real_photo_url ? (
        <div key={`${h.id}f`} className="relative mx-auto mt-6 w-full max-w-xs pb-6">
          <figure className="ozet-foto-sol w-3/4 rotate-[-5deg] rounded-sm bg-white p-2 pb-3 text-slate-900 shadow-2xl">
            <Fotograf url={h.dream_photo_url} alt="Hayal" className="aspect-square w-full" />
            <figcaption className="mt-2 text-sm font-semibold">Hayal</figcaption>
          </figure>
          <figure className="ozet-foto-sag relative -mt-28 ml-auto w-3/4 rotate-[4deg] rounded-sm bg-white p-2 pb-3 text-slate-900 shadow-2xl">
            <Fotograf url={h.real_photo_url} alt="Gerçek" className="aspect-square w-full" />
            <figcaption className="mt-2 text-sm font-semibold">Gerçek ⭐</figcaption>
            <span aria-hidden className="ozet-flas absolute inset-0 bg-white" />
            {damga}
          </figure>
        </div>
      ) : (
        <div key={`${h.id}f`} className="mx-auto mt-8 w-3/4 max-w-64 pb-6">
          <figure className="ozet-foto-sag relative rotate-[3deg] rounded-sm bg-white p-2 pb-3 text-slate-900 shadow-2xl">
            <Fotograf url={h.dream_photo_url} alt="Hayal" className="aspect-square w-full" />
            <figcaption className="mt-2 text-sm font-semibold">Bütün adımlar tamam ⭐</figcaption>
            <span aria-hidden className="ozet-flas absolute inset-0 bg-white" />
            {damga}
          </figure>
        </div>
      )}
      <div className="flex items-center justify-center gap-4">
        <button type="button" onClick={() => setI(i - 1)} disabled={i === 0} aria-label="Önceki hayal" className={ok}>‹</button>
        <button type="button" onClick={() => setI(null)} className="rounded-full bg-black/25 px-4 py-2 text-sm font-semibold hover:bg-black/40">
          {i + 1} / {adet} · Bütün kartlar
        </button>
        <button type="button" onClick={() => setI(i + 1)} disabled={i === adet - 1} aria-label="Sonraki hayal" className={ok}>›</button>
      </div>
    </>
  )
}

// Mektupların kendi sayfası: mühür kırılır, kutu açılır, zarflar uçuşarak dışarı çıkar. Zarfa dokununca o mektup açılır.
function MektupSayfasi({ mektuplar }) {
  const [asama, setAsama] = useState('muhurlu') // muhurlu → titriyor → aciliyor → acik
  const [okunan, setOkunan] = useState(null)
  const [okunmus, setOkunmus] = useState(() => new Set())
  const kutu = useRef(null)
  const zarflar = useRef(null)

  useEffect(() => {
    const sonraki = { titriyor: ['aciliyor', 550], aciliyor: ['acik', 450] }[asama]
    if (!sonraki) return
    const sayac = setTimeout(() => setAsama(sonraki[0]), sonraki[1])
    return () => clearTimeout(sayac)
  }, [asama])

  // Zarflar kutunun ağzından fırlar, havada döner ve yerine süzülür
  useLayoutEffect(() => {
    if (asama !== 'acik' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const k = kutu.current.getBoundingClientRect()
    const ucuslar = [...zarflar.current.children].map((z, i) => {
      const r = z.getBoundingClientRect()
      const x = k.left + k.width / 2 - (r.left + r.width / 2)
      const y = k.top + k.height * 0.45 - (r.top + r.height / 2)
      const yon = i % 2 ? 1 : -1
      return z.animate(
        [
          { transform: `translate(${x}px, ${y}px) scale(0.3)`, opacity: 0 },
          { transform: `translate(${x + yon * 25}px, ${y - 70}px) scale(0.6) rotate(${yon * 25}deg)`, opacity: 1, offset: 0.2 },
          { transform: `translate(${x * 0.4 + yon * 70}px, ${y - 130}px) scale(1.15) rotate(${yon * -40}deg)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${yon * -18}px, -30px) rotate(${yon * 14}deg)`, offset: 0.8 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 1900, delay: Math.min(i * 170, 1500), easing: 'ease-in-out', fill: 'backwards' },
      )
    })
    return () => ucuslar.forEach((u) => u.cancel())
  }, [asama])

  if (okunan) {
    return (
      <>
        <h2 className="break-words text-3xl font-extrabold">{okunan.title ?? 'Sana bir mektup var'}</h2>
        <p className="mt-2 text-white/85">{guzelTarih(okunan.written_on)} günü kendine yazmıştın.</p>
        <div className="mt-6">
          <MektupAc
            mektup={okunan}
            acikBasla={okunmus.has(okunan.id)}
            acildi={() => setOkunmus((o) => new Set(o).add(okunan.id))}
          />
        </div>
        {mektuplar.length > 1 && (
          <button type="button" onClick={() => setOkunan(null)} className="mt-5 rounded-full bg-black/25 px-4 py-2 text-sm font-semibold hover:bg-black/40">
            ← Diğer mektuplar
          </button>
        )}
      </>
    )
  }

  const acik = asama === 'acik'
  return (
    <>
      <h2 className="text-3xl font-extrabold">{acik ? 'Mektupların geldi!' : 'Mektup kutunun zamanı geldi'}</h2>
      <p className="mt-2 text-white/85">
        {acik ? 'Okumak istediğine dokun.' : `Kendine yazdığın ${mektuplar.length} mektup bugünü bekledi.`}
      </p>
      <div ref={kutu} className="mx-auto mt-16 w-52">
        {/* Titreme iç kutuda: dıştakinin sahneye giriş animasyonu yeniden başlamasın */}
        <div className={asama === 'titriyor' ? 'kutu-kilitli' : ''}>
          <AhsapKutu sayi={acik ? 0 : mektuplar.length} aciliyor={asama === 'aciliyor' || acik} className="w-full" />
        </div>
      </div>
      <div className="relative mt-6 min-h-24">
        {!acik && (
          <button
            type="button"
            onClick={() => setAsama('titriyor')}
            disabled={asama !== 'muhurlu'}
            className="absolute left-1/2 top-2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl bg-altin px-6 py-3 font-bold text-slate-900 shadow-lg transition hover:brightness-95 disabled:opacity-0"
          >
            🔓 Kutunun mührünü kır
          </button>
        )}
        {/* Yer baştan ayrılır ki kutu açılınca sayfa zıplamasın */}
        <ul ref={zarflar} className={`flex flex-wrap justify-center gap-3 ${acik ? '' : 'invisible'}`}>
          {mektuplar.map((m, i) => (
            <li key={m.id} className="w-24">
              <button type="button" onClick={() => setOkunan(m)} className="mektup-suzul block w-full" style={{ animationDelay: `${-i * 0.7}s` }}>
                <Zarf className={`w-full drop-shadow-lg ${okunmus.has(m.id) ? 'opacity-60' : ''}`} />
                <span className="mt-1 line-clamp-2 block break-words text-xs font-semibold">{m.title ?? guzelTarih(m.written_on)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

function SonKart({ hayaller, ozet, yil, isim }) {
  const cizim = useRef(null) // resme girecek, fotoğrafsız ağaç
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState(null)

  async function paylas() {
    setBekliyor(true)
    setHata(null)
    try {
      const dosya = await ozetResmi({ svg: cizim.current.querySelector('svg'), yil, isim, ozet })
      if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [dosya] })) {
        await navigator.share({ files: [dosya] })
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(dosya)
        a.download = dosya.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 10000)
      }
    } catch (e) {
      if (e.name !== 'AbortError') {
        console.error(e)
        setHata('Resim hazırlanamadı. Tekrar dene.')
      }
    } finally {
      setBekliyor(false)
    }
  }

  return (
    <>
      <h2 className="text-3xl font-extrabold">İşte {yil} ağacın</h2>
      <div className="relative mx-auto mt-4 w-[min(13rem,26vh)]">
        <HavaiFisekler />
        <div className="ozet-agac relative"><YilbasiAgaci hayaller={hayaller} sade /></div>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2">
        {[
          [ozet.tamamlanan, 'hayal tamam'],
          [ozet.adim, 'adım'],
          [ozet.enUzunSeri, 'günlük seri'],
        ].map(([sayi, ad]) => (
          <div key={ad} className="flex flex-col-reverse justify-end rounded-xl bg-white/10 px-2 py-3">
            <dt className="text-xs text-emerald-100">{ad}</dt>
            <dd className="text-2xl font-extrabold text-altin">{sayi}</dd>
          </div>
        ))}
      </dl>
      <button type="button" onClick={paylas} disabled={bekliyor} className="mt-4 rounded-xl bg-altin px-5 py-3 ozet-parla relative overflow-hidden font-bold text-slate-900 shadow-lg hover:brightness-95 disabled:opacity-60">
        {bekliyor ? 'Hazırlanıyor…' : 'Özetimi paylaş'}
      </button>
      <p className="mt-2 text-xs text-emerald-100">Resimde hayallerinin adı ve fotoğrafı görünmez.</p>
      <div className="mt-2"><Hata mesaj={hata} /></div>
      <div ref={cizim} aria-hidden inert className="pointer-events-none fixed left-[-9999px] top-0 w-60">
        <YilbasiAgaci hayaller={hayaller} sade fotografsiz />
      </div>
    </>
  )
}

// ---- Sahneler -------------------------------------------------------------------

const RENKLER = ['#f2c14e', '#ef4444', '#34d399', '#60a5fa', '#f472b6', '#ffffff']

// Ortadan dört yana saçılan kâğıtlar. Yerleri hesapla bulunur ki her açılışta aynı ve dengeli olsun.
function Konfeti({ adet = 30, gecikme = 0, yaricap = 150 }) {
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      {Array.from({ length: adet }, (_, i) => {
        const aci = (i / adet) * Math.PI * 2 + (i % 3) * 0.2
        const uzak = yaricap * (0.55 + ((i * 7) % 10) / 20)
        return (
          <span
            key={i}
            className={`ozet-konfeti absolute ${i % 3 ? 'h-3 w-1.5' : 'h-2 w-2 rounded-full'}`}
            style={{
              background: RENKLER[i % RENKLER.length],
              '--x': `${Math.cos(aci) * uzak}px`,
              '--y': `${Math.sin(aci) * uzak - 40}px`,
              '--d': `${(i * 97) % 720}deg`,
              animationDelay: `${gecikme + (i % 5) * 0.03}s`,
            }}
          />
        )
      })}
    </span>
  )
}

function HediyeKutusu() {
  return (
    <div className="relative mx-auto h-44 w-44" aria-hidden>
      <Konfeti adet={40} gecikme={0.75} yaricap={190} />
      <svg viewBox="0 0 180 180" className="relative h-full w-full overflow-visible">
        <defs>
          <linearGradient id="ozet-huzme" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#fde68a" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ozet-kutu" x1="0" x2="1">
            <stop offset="0" stopColor="#22a35a" />
            <stop offset="1" stopColor="#0e6b39" />
          </linearGradient>
        </defs>
        <path className="ozet-huzme" d="M44 84L4 -60H176L136 84Z" fill="url(#ozet-huzme)" />
        <ellipse cx="90" cy="170" rx="72" ry="8" fill="#000" opacity="0.25" />
        <rect x="32" y="82" width="116" height="86" rx="8" fill="url(#ozet-kutu)" />
        <rect x="80" y="82" width="20" height="86" fill="#f2c14e" />
        <g className="ozet-kapak">
          <rect x="22" y="58" width="136" height="30" rx="7" fill="#2bb566" />
          <rect x="80" y="58" width="20" height="30" fill="#ffd97a" />
          <path d="M90 58C60 20 34 30 46 48C52 57 74 58 90 58C106 58 128 57 134 48C146 30 120 20 90 58Z" fill="#f2c14e" />
          <circle cx="90" cy="55" r="9" fill="#ffd97a" />
        </g>
      </svg>
    </div>
  )
}

// Kendini çizen yol ve üzerinde beliren ayak izleri
const IZLER = [[22, 92, 60], [66, 62, 75], [112, 78, 105], [156, 56, 60], [200, 34, 70]]
function AdimYolu() {
  return (
    <svg viewBox="0 0 260 120" className="mx-auto w-64 overflow-visible" aria-hidden>
      <path className="ozet-yol" d="M6 108C40 60 70 60 104 80S170 74 190 48S226 22 236 18" pathLength="1" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round" />
      {IZLER.map(([x, y, aci], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${aci})`}>
          <g className="ozet-iz" style={{ animationDelay: `${0.35 + i * 0.16}s` }} fill="#f2c14e">
            <ellipse cx="-6" cy="-2" rx="4.5" ry="7.5" /><circle cx="-6" cy="9" r="3.2" />
            <ellipse cx="6" cy="-9" rx="4.5" ry="7.5" /><circle cx="6" cy="2" r="3.2" />
          </g>
        </g>
      ))}
      <text className="ozet-iz" x="236" y="16" fontSize="26" textAnchor="middle" style={{ animationDelay: '1.2s' }}>⭐</text>
    </svg>
  )
}

function Yorunge({ ortada }) {
  const digerleri = Object.keys(KATEGORI_SIMGE).filter((k) => k !== ortada)
  return (
    <div className="relative mx-auto mt-6 h-44 w-44" aria-hidden>
      <span className="absolute inset-0 rounded-full border-2 border-dashed border-white/25" />
      <span className="ozet-nabiz absolute inset-8 rounded-full bg-altin/30" />
      <span className="absolute inset-0 flex items-center justify-center text-7xl"><span className="ozet-zipla">{KATEGORI_SIMGE[ortada]}</span></span>
      <span className="ozet-don absolute inset-0">
        {digerleri.map((k, i) => {
          const aci = (i / digerleri.length) * Math.PI * 2
          return (
            <span key={k} className="absolute -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-xl" style={{ left: `${50 + Math.cos(aci) * 50}%`, top: `${50 + Math.sin(aci) * 50}%` }}>
              <span className="ozet-geri-don">{KATEGORI_SIMGE[k]}</span>
            </span>
          )
        })}
      </span>
    </div>
  )
}

function Alev() {
  return (
    <svg viewBox="0 0 120 140" className="mx-auto h-36 overflow-visible" aria-hidden>
      <ellipse cx="60" cy="96" rx="62" ry="58" fill="#fde047" opacity="0.35" className="ozet-nabiz" style={{ filter: 'blur(14px)' }} />
      <path className="ozet-alev" d="M60 4C68 34 104 52 100 92C98 118 80 134 60 134S22 118 20 92C18 70 34 62 38 42C48 48 50 56 50 62C58 48 62 28 60 4Z" fill="#f97316" />
      <path className="ozet-alev" style={{ animationDelay: '-0.5s' }} d="M61 44C66 64 88 76 85 100C83 118 73 128 60 128S36 118 35 100C34 86 46 80 48 68C55 72 56 78 56 82C61 72 63 58 61 44Z" fill="#fbbf24" />
      <path className="ozet-alev" style={{ animationDelay: '-0.9s' }} d="M60 82C63 94 74 98 72 110C71 120 66 125 60 125S49 120 48 110C47 102 58 96 60 82Z" fill="#fff7d6" />
    </svg>
  )
}

// Serinin son günleri sırayla yanar (en çok 7 nokta)
function SeriNoktalari({ gun }) {
  return (
    <div className="mt-6 flex justify-center gap-2" aria-hidden>
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} className="flex h-9 w-9 items-center justify-center rounded-full bg-black/20 text-lg">
          {i < Math.min(gun, 7) && <span className="ozet-iz" style={{ animationDelay: `${0.7 + i * 0.13}s` }}>🔥</span>}
        </span>
      ))}
    </div>
  )
}

// Cümle kelime kelime yazılır; uzun cümlede hızlanır, toplam 2,5 saniyeyi geçmez.
function Kelimeler({ metin }) {
  const liste = metin.trim().split(/\s+/)
  const ara = Math.min(0.16, 2.5 / liste.length)
  return liste.map((k, i) => (
    <span key={i}><span className="ozet-kelime inline-block max-w-full" style={{ animationDelay: `${0.6 + i * ara}s` }}>{k}</span>{' '}</span>
  ))
}

const FISEKLER = [
  { x: -8, y: 12, renk: '#f2c14e', gecikme: 1.1 },
  { x: 108, y: 4, renk: '#f472b6', gecikme: 1.7 },
  { x: 2, y: 58, renk: '#60a5fa', gecikme: 2.4 },
  { x: 104, y: 50, renk: '#34d399', gecikme: 2.9 },
]
function HavaiFisekler() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {FISEKLER.map((f, i) => (
        <span key={i} className="absolute" style={{ left: `${f.x}%`, top: `${f.y}%` }}>
          {Array.from({ length: 14 }, (_, j) => (
            <span key={j} className="absolute" style={{ transform: `rotate(${(j / 14) * 360}deg)` }}>
              <span className="ozet-fisek block h-1.5 w-1.5 rounded-full" style={{ background: f.renk, boxShadow: `0 0 8px ${f.renk}`, animationDelay: `${f.gecikme}s` }} />
            </span>
          ))}
        </span>
      ))}
    </span>
  )
}

const KARLAR = Array.from({ length: 26 }, (_, i) => ({
  sol: (i * 37) % 100,
  boy: 3 + (i % 4) * 2,
  sure: 9 + (i % 7) * 2,
  gecikme: -((i * 1.7) % 16),
}))
function Kar() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {KARLAR.map((k, i) => (
        <span
          key={i}
          className="p-dus absolute rounded-full bg-white/60"
          style={{ left: `${k.sol}%`, width: k.boy, height: k.boy, animationDuration: `${k.sure}s`, animationDelay: `${k.gecikme}s` }}
        />
      ))}
    </div>
  )
}
