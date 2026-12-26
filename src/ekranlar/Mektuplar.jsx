// Mektup kutusu: yıl boyunca istediği kadar mektup yazar, mühürler; hepsi yıl sonunda açılır.
import { useEffect, useRef, useState } from 'react'
import { BASLIK_EN_COK, MEKTUP_EN_COK, acilabilir, mektupAcilisi, mektupMuhurle, mektupSil, mektuplariGetir } from '../lib/mektup'
import { guzelTarih, useBugun } from '../lib/tarih'
import { GeriButonu, Hata, Yukleniyor } from '../bilesenler/ortak'
import { MektupAc, Zarf } from '../bilesenler/Zarf'

// Ana ekrandaki kalemden açılır: yaz, mühürle, kutuya at.
export function MektupYaz({ git }) {
  const bugun = useBugun()
  const [muhurlenen, setMuhurlenen] = useState(null)
  const kutuyaDon = () => git('board', 'mektup-atildi')

  // Mühür animasyonu bitince kutuya dön
  useEffect(() => {
    if (!muhurlenen) return
    const sayac = setTimeout(kutuyaDon, 2900)
    return () => clearTimeout(sayac)
  }, [muhurlenen]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="pt-8">
      <h1 className="text-center text-3xl font-bold">Kendine mektup yaz</h1>
      <MektupFormu bugun={bugun} kapat={() => git('board')} muhurlendi={setMuhurlenen} />
      {muhurlenen && (
        <Sahne etiket="Mektup mühürleniyor" kapat={kutuyaDon}>
          <div className="mx-auto w-full max-w-[17rem] pt-28 text-center" role="status">
            <Zarf durum="muhurleniyor" className="w-full drop-shadow-2xl" />
            <p className="muhur-yazi mt-8 text-2xl font-extrabold">Mühürlendi!</p>
            <p className="muhur-yazi mt-1 text-white/85">{guzelTarih(muhurlenen.opens_on)} günü görüşürüz.</p>
          </div>
        </Sahne>
      )}
    </section>
  )
}

// Yıl sonunda açılan kutunun içi: bütün mektuplar.
export default function Mektuplar({ git }) {
  const bugun = useBugun()
  const [liste, setListe] = useState(null)
  const [hata, setHata] = useState(null)
  const [okunan, setOkunan] = useState(null)
  const [okunmus, setOkunmus] = useState(() => new Set()) // mührü bu ziyarette kırılanlar

  useEffect(() => {
    mektuplariGetir().then(setListe).catch((e) => setHata(e.message))
  }, [])

  if (hata) return <div className="pt-8"><Hata mesaj={hata} /><GeriButonu onClick={() => git('board')} /></div>
  if (!liste) return <Yukleniyor />

  const acilacak = liste.filter((m) => acilabilir(m, bugun) && !okunmus.has(m.id)).length

  return (
    <section className="pt-8">
      <h1 className="text-3xl font-bold">Mektup kutum</h1>
      <p className="mt-1 text-emerald-100">
        {acilacak > 0 ? `${acilacak} mektubun açılmayı bekliyor.` : 'Zamanı gelen bütün mektuplarını okudun.'}
      </p>

      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {liste.map((m) => (
          <ZarfKarti
            key={m.id}
            mektup={m}
            acilir={acilabilir(m, bugun)}
            okundu={okunmus.has(m.id)}
            ac={() => setOkunan(m)}
            silindi={() => setListe((l) => l.filter((x) => x.id !== m.id))}
          />
        ))}
      </ul>

      <GeriButonu onClick={() => git('board')} />

      {okunan && (
        <Sahne etiket="Mektup" kapat={() => setOkunan(null)}>
          <h2 className="mb-6 break-words text-center text-2xl font-extrabold">{okunan.title ?? 'Sana bir mektup var'}</h2>
          <MektupAc
            mektup={okunan}
            acikBasla={okunmus.has(okunan.id)}
            acildi={() => setOkunmus((o) => new Set(o).add(okunan.id))}
          />
        </Sahne>
      )}
    </section>
  )
}

function ZarfKarti({ mektup, acilir, okundu, ac, silindi }) {
  const [soruyor, setSoruyor] = useState(false)
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState(null)

  async function sil() {
    setBekliyor(true)
    setHata(null)
    try {
      await mektupSil(mektup.id)
      silindi()
    } catch (e) {
      setHata(e.message)
      setBekliyor(false)
    }
  }

  const ad = mektup.title ?? `${guzelTarih(mektup.written_on)} mektubu`
  if (soruyor) {
    return (
      <li className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-white p-3 text-center text-sm text-slate-900 shadow-xl">
        <p className="font-bold">Mektup silinsin mi?</p>
        <p className="text-xs text-slate-600">Bu geri alınamaz.</p>
        <Hata mesaj={hata} />
        <div className="flex flex-wrap justify-center gap-1">
          <button type="button" onClick={sil} disabled={bekliyor} className="rounded-lg bg-red-600 px-3 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-60">Evet, sil</button>
          <button type="button" onClick={() => setSoruyor(false)} disabled={bekliyor} className="rounded-lg px-3 py-2 font-medium hover:bg-slate-100">Vazgeç</button>
        </div>
      </li>
    )
  }
  return (
    <li className={`relative flex flex-col rounded-2xl p-4 text-center ${acilir && !okundu ? 'bg-altin/25 ring-2 ring-altin' : 'bg-white/10'}`}>
      <button type="button" onClick={() => setSoruyor(true)} aria-label={`${ad}: sil`} title="Mektubu sil" className="absolute right-1.5 top-1.5 z-[1] flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-sm hover:bg-red-600">✕</button>
      <Zarf className="mt-5 w-full drop-shadow-lg" />
      <p className="mt-3 line-clamp-2 break-words font-semibold leading-snug">{ad}</p>
      {mektup.title && <p className="mt-0.5 text-xs text-emerald-100">{guzelTarih(mektup.written_on)}</p>}
      <div className="mt-auto pt-3">
        {acilir ? (
          <button type="button" onClick={ac} className="w-full rounded-lg bg-altin px-3 py-2 text-sm font-bold text-slate-900 hover:brightness-95">{okundu ? 'Tekrar oku' : 'Aç'}</button>
        ) : (
          <p className="text-xs text-emerald-100">🔒 {guzelTarih(mektup.opens_on)}</p>
        )}
      </div>
    </li>
  )
}

function MektupFormu({ bugun, kapat, muhurlendi }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState(null)

  async function gonder(e) {
    e.preventDefault()
    if (!body.trim()) return setHata('Mühürlemeden önce birkaç kelime yaz.')
    setBekliyor(true)
    setHata(null)
    try {
      muhurlendi(await mektupMuhurle({ title, body }))
    } catch (err) {
      setHata(err.message)
      setBekliyor(false)
    }
  }

  const alan = 'mt-1 w-full rounded-lg border border-[#8a7763] bg-white/70 px-3 py-2 text-base placeholder:text-[#75644f]'
  return (
    <form onSubmit={gonder} className="mx-auto mt-6 max-w-2xl rounded-2xl bg-[#f6f0e4] p-5 text-[#3d3128] shadow-xl">
      <label className="block">
        <span className="text-sm font-semibold">Mektubun ya da notun</span>
        <textarea autoFocus rows={8} maxLength={MEKTUP_EN_COK} value={body} onChange={(e) => { setBody(e.target.value); setHata(null) }} placeholder="Sevgili ben," className={`${alan} font-serif`} />
      </label>
      <p className="text-right text-xs">{body.length} / {MEKTUP_EN_COK}</p>
      <label className="mt-2 block">
        <span className="text-sm font-semibold">Zarfın üstüne ne yazalım? (isteğe bağlı)</span>
        <input maxLength={BASLIK_EN_COK} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Örn. Pes etmek istersen" className={alan} />
      </label>
      <p className="mt-3 text-sm">Hayallerin {mektupAcilisi(bugun).slice(0, 4)} yılı için, bu yüzden mektubun o yılın sonunda, {guzelTarih(mektupAcilisi(bugun))} günü açılır. O güne kadar okuyamaz ve değiştiremezsin.</p>
      <div className="mt-3 empty:hidden"><Hata mesaj={hata} /></div>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" disabled={bekliyor} onClick={kapat} className="rounded-lg px-4 py-2.5 font-medium hover:bg-black/5">Vazgeç</button>
        <button type="submit" disabled={bekliyor} className="rounded-lg bg-red-700 px-5 py-2.5 font-semibold text-white hover:bg-red-800 disabled:opacity-60">{bekliyor ? 'Mühürleniyor…' : 'Mühürle'}</button>
      </div>
    </form>
  )
}

// Tam ekran koyu sahne. Tarayıcının kendi <dialog> öğesi: Esc ile kapanır, odak içeride kalır.
function Sahne({ etiket, kapat, children }) {
  const kutu = useRef(null)
  useEffect(() => {
    kutu.current.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog ref={kutu} aria-label={etiket} onClose={kapat} className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overflow-x-hidden bg-[linear-gradient(160deg,#3b0764,#9f1239_55%,#0f2a44)] text-white">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-5 py-4">
        <button type="button" onClick={kapat} aria-label="Kapat" className="self-end rounded-full bg-black/25 px-3 py-1.5 hover:bg-black/40">✕</button>
        <div className="my-auto py-6">{children}</div>
      </div>
    </dialog>
  )
}
