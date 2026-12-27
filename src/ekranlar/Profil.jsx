// Profil sayfası: bilgileri gösterir, "Düzenle" ile değiştirir.
import { Suspense, lazy, useState } from 'react'
import ProfilAlanlari from '../bilesenler/ProfilAlanlari'
import { GeriButonu, Hata, Yukleniyor } from '../bilesenler/ortak'
import { ORNEK_MOD } from '../lib/hayaller'
import AydinlatmaDugmesi from '../giris/Aydinlatma'
import { BOS_PROFIL, profilKaydet, useProfil } from '../lib/profil'

// lazy: örnek modda supabase.js yüklenmesin diye (bkz. main.jsx)
const IkiFaktorAyari = lazy(() => import('../giris/IkiFaktorAyari'))

export default function Profil({ git }) {
  const { profil, hata } = useProfil()
  const [duzenle, setDuzenle] = useState(false)

  if (hata) return <div className="pt-8"><Hata mesaj={hata} /><GeriButonu onClick={() => git('board')} /></div>
  if (profil === undefined) return <Yukleniyor />

  return (
    <section className="mx-auto max-w-md">
      <GeriButonu onClick={() => git('board')} />
      <h1 className="mt-4 text-3xl font-bold">Profilim</h1>
      <div className="mt-6 rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
        {duzenle || !profil ? (
          <Form profil={profil} bitti={() => setDuzenle(false)} />
        ) : (
          <>
            <dl className="space-y-4">
              <Satir ad="İsim" deger={profil.first_name} />
              <Satir ad="Soyisim" deger={profil.last_name} />
              <Satir ad="Yaş" deger={profil.age} />
              <Satir ad="İş" deger={profil.job} />
            </dl>
            <button
              type="button"
              onClick={() => setDuzenle(true)}
              className="mt-6 w-full rounded-lg bg-emerald-900 px-4 py-2.5 font-semibold text-white hover:bg-emerald-800"
            >
              Düzenle
            </button>
          </>
        )}
      </div>
      {!ORNEK_MOD && (
        <Suspense fallback={null}>
          <IkiFaktorAyari />
        </Suspense>
      )}
      <p className="mt-6 text-center">
        <AydinlatmaDugmesi className="rounded-lg bg-emerald-950/80 px-4 py-2 text-sm font-medium text-white underline" />
      </p>
    </section>
  )
}

function Satir({ ad, deger }) {
  return (
    <div>
      <dt className="text-sm text-slate-600">{ad}</dt>
      <dd className="break-words text-lg font-semibold">{deger}</dd>
    </div>
  )
}

function Form({ profil, bitti }) {
  const [deger, setDeger] = useState(profil ?? BOS_PROFIL)
  const [hata, setHata] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)

  async function gonder(e) {
    e.preventDefault()
    setBekliyor(true)
    setHata(null)
    try {
      await profilKaydet(deger)
      bitti()
    } catch (err) {
      setHata(err.message)
      setBekliyor(false)
    }
  }

  return (
    <form onSubmit={gonder} className="space-y-4">
      <ProfilAlanlari deger={deger} degistir={setDeger} />
      <Hata mesaj={hata} />
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={bekliyor}
          className="flex-1 rounded-lg bg-red-700 px-4 py-2.5 font-semibold text-white hover:bg-red-800 disabled:opacity-60"
        >
          {bekliyor ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
        {profil && (
          <button type="button" onClick={bitti} className="rounded-lg px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-100">
            Vazgeç
          </button>
        )}
      </div>
    </form>
  )
}
