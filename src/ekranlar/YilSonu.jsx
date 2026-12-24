// Yıl sonu: hedefin gerçek fotoğrafı yüklenir, hayal fotoğrafıyla yan yana gösterilir.
import { useEffect, useState } from 'react'
import { fotografKontrol, gercekFotografSil, gercekFotografYukle, hayalGetir, ilerleme } from '../lib/hayaller'
import { guzelTarih } from '../lib/tarih'
import { Fotograf, GeriButonu, Hata, KategoriEtiketi, Yukleniyor } from '../bilesenler/ortak'

export default function YilSonu({ goalId, git }) {
  const [goal, setGoal] = useState(null)
  const [hata, setHata] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)

  const yenile = () => hayalGetir(goalId).then(setGoal).catch((e) => setHata(e.message))
  useEffect(() => {
    yenile()
  }, [goalId])

  if (hata && !goal) return <div className="pt-8"><Hata mesaj={hata} /></div>
  if (!goal) return <Yukleniyor />

  const { biten, toplam } = ilerleme(goal)
  const sonAdim = goal.steps.filter((s) => s.done_at).map((s) => s.done_at).sort().at(-1)

  async function yukle(e) {
    const dosya = e.target.files?.[0]
    e.target.value = ''
    if (!dosya) return
    const sorun = fotografKontrol(dosya)
    if (sorun) return setHata(sorun)
    setBekliyor(true)
    setHata(null)
    try {
      await gercekFotografYukle(goal, dosya)
      await yenile()
    } catch (err) {
      setHata(err.message)
    } finally {
      setBekliyor(false)
    }
  }

  async function sil() {
    if (!confirm('Gerçek fotoğraf silinsin mi?')) return
    setBekliyor(true)
    try {
      await gercekFotografSil(goal)
      await yenile()
    } catch (err) {
      setHata(err.message)
    } finally {
      setBekliyor(false)
    }
  }

  const gerceklesti = !!goal.real_photo_url

  return (
    <section className="mx-auto max-w-3xl pt-8 text-center">
      <KategoriEtiketi kategori={goal.category} />
      <h1 className="mt-2 text-3xl font-bold">{goal.title}</h1>
      <p className="mt-1 text-emerald-100">
        {gerceklesti ? 'Hayal ettin, gerçekleştirdin. ⭐' : 'Gerçekleşmiş hâlinin fotoğrafını ekle.'}
      </p>
      {toplam > 0 && biten < toplam && (
        <p className="mx-auto mt-3 w-fit rounded-lg bg-white/10 px-3 py-1.5 text-sm text-emerald-100">
          Henüz {toplam - biten} adımın var, yine de fotoğraf ekleyebilirsin.
        </p>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <figure className="rotate-[-2deg] rounded-sm bg-white p-3 pb-4 text-slate-900 shadow-2xl">
          <Fotograf url={goal.dream_photo_url} alt="Hayal" className="aspect-[4/3] w-full" />
          <figcaption className="mt-3 font-semibold">Hayal</figcaption>
          <p className="text-xs text-slate-500">{guzelTarih(goal.created_at)}</p>
        </figure>

        <figure className="rotate-[2deg] rounded-sm bg-white p-3 pb-4 text-slate-900 shadow-2xl">
          {gerceklesti ? (
            <Fotograf url={goal.real_photo_url} alt="Gerçek" className="aspect-[4/3] w-full" />
          ) : (
            <label className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center border-2 border-dashed border-slate-300 text-slate-500 hover:border-red-500 hover:text-red-600">
              <span className="text-4xl">📷</span>
              <span className="mt-2 font-medium">{bekliyor ? 'Yükleniyor…' : 'Fotoğraf seç'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={yukle} disabled={bekliyor} className="sr-only" />
            </label>
          )}
          <figcaption className="mt-3 font-semibold">Gerçek</figcaption>
          <p className="text-xs text-slate-500">{sonAdim ? guzelTarih(sonAdim) : ' '}</p>
        </figure>
      </div>

      <div className="mx-auto mt-6 max-w-md"><Hata mesaj={hata} /></div>

      {gerceklesti && (
        <div className="mt-6 flex justify-center gap-3">
          <label className="cursor-pointer rounded-lg bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20">
            Fotoğrafı değiştir
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={yukle} disabled={bekliyor} className="sr-only" />
          </label>
          <button type="button" onClick={sil} disabled={bekliyor} className="rounded-lg px-4 py-2 text-sm font-medium text-red-200 hover:bg-white/10">
            Fotoğrafı sil
          </button>
        </div>
      )}

      <div className="flex justify-center gap-6">
        <GeriButonu onClick={() => git('board')} />
        {toplam > 0 && <GeriButonu onClick={() => git('yol', goal.id)}>Yol haritası</GeriButonu>}
      </div>
    </section>
  )
}
