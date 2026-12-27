// Yol haritası: adımlar sırayla, her biri "Tamamladım" düğmesiyle.
//
// Ağaç (C) ve sürpriz kutusu için: bir adım tamamlanınca pencereye
// 'adim-tamamlandi' olayı gönderilir. Dinlemek için:
//   window.addEventListener('adim-tamamlandi', (e) => console.log(e.detail))
// e.detail = { adim, goal, bitenSayisi, hedefBitti }
import { useEffect, useState } from 'react'
import SORULAR from '../data/sorular.json'
import { adimGuncelle, adimIsaretle, asilAdimlar, gecikti, hayalGetir, ilerleme, kutuDurumu } from '../lib/hayaller'
import AdimDuzenle from '../bilesenler/AdimDuzenle'
import SurprizKutusu from '../bilesenler/SurprizKutusu'
import { ozelYolBaslik } from '../lib/hayalBul'
import { YAPAY_ZEKA_BASLIK, YAPAY_ZEKA_YOLU } from '../lib/yapayZekaYolu'
import { gunEkle, guzelTarih, isoGun } from '../lib/tarih'
import { Fotograf, GeriButonu, Hata, IlerlemeCubugu, KategoriEtiketi, Yukleniyor } from '../bilesenler/ortak'

export default function YolHaritasi({ goalId, git }) {
  const [goal, setGoal] = useState(null)
  const [hata, setHata] = useState(null)
  const [isleniyor, setIsleniyor] = useState(null) // id'si işlenen adım
  const [kutlama, setKutlama] = useState(null)
  const [duzenlenen, setDuzenlenen] = useState(null) // düzenleme formu açık adımın id'si

  useEffect(() => {
    hayalGetir(goalId).then(setGoal).catch((e) => setHata(e.message))
  }, [goalId])

  if (hata && !goal) return <div className="pt-8"><Hata mesaj={hata} /></div>
  if (!goal) return <Yukleniyor />

  const yolAdi =
    SORULAR.kategoriler[goal.category]?.yollar.find((y) => y.id === goal.chosen_option)?.baslik ??
    (goal.chosen_option === YAPAY_ZEKA_YOLU ? YAPAY_ZEKA_BASLIK : null) ??
    ozelYolBaslik(goal.chosen_option)
  const { biten, toplam, yuzde } = ilerleme(goal)
  const asil = asilAdimlar(goal)
  const surprizler = goal.steps.filter((s) => s.is_surprise)
  const siradaki = asil.find((s) => !s.done_at)
  const hepsiBitti = toplam > 0 && biten === toplam

  const adimYerine = (yeni) => setGoal((g) => ({ ...g, steps: g.steps.map((s) => (s.id === yeni.id ? { ...s, ...yeni } : s)) }))

  // Geciken adımı bugünden bir hafta sonraya alır
  async function ertele(adim) {
    setIsleniyor(adim.id)
    setHata(null)
    try {
      adimYerine(await adimGuncelle(adim, { due_date: gunEkle(isoGun(), 7) }))
    } catch (e) {
      setHata(e.message)
    } finally {
      setIsleniyor(null)
    }
  }

  async function isaretle(adim, bitti) {
    setIsleniyor(adim.id)
    setHata(null)
    try {
      const yeni = await adimIsaretle(adim, bitti)
      const steps = goal.steps.map((s) => (s.id === adim.id ? { ...s, ...yeni } : s))
      const g = { ...goal, steps }
      setGoal(g)
      if (bitti) {
        const asilYeni = asilAdimlar(g)
        const bitenSayisi = asilYeni.filter((s) => s.done_at).length
        const hedefBitti = !adim.is_surprise && bitenSayisi === asilYeni.length
        // Hayal tamamlanınca bu yazının yerine ağaçlı kutlama açılır (SusKutlama)
        if (!hedefBitti) setKutlama(
          adim.is_surprise
            ? 'Sürpriz görev tamam! 🎁'
            : kutuDurumu(g).hazir
              ? 'Hediye kutun açılmaya hazır! 🎁'
              : 'Adım tamam! Yeni süsüne bir adım daha yaklaştın 🎄',
        )
        setTimeout(() => setKutlama(null), 2500)
        window.dispatchEvent(new CustomEvent('adim-tamamlandi', { detail: { adim: yeni, goal: g, bitenSayisi, hedefBitti } }))
      }
    } catch (e) {
      setHata(e.message)
    } finally {
      setIsleniyor(null)
    }
  }

  return (
    <section className="mx-auto max-w-2xl pt-8">
      <div className="flex gap-4">
        <Fotograf url={goal.dream_photo_url} alt={goal.title} className="h-24 w-24 shrink-0 rounded-2xl" />
        <div className="min-w-0">
          <KategoriEtiketi kategori={goal.category} />
          <h1 className="mt-1 text-2xl font-bold">{goal.title}</h1>
          {yolAdi && <p className="text-emerald-100">Yol: {yolAdi}</p>}
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-white/10 p-4">
        <div className="mb-2 flex justify-between text-sm">
          <span>{biten} / {toplam} adım tamamlandı</span>
          <span className="font-bold">%{yuzde}</span>
        </div>
        <div className="rounded-full bg-white/90 p-0.5"><IlerlemeCubugu yuzde={yuzde} /></div>
        {goal.answers?.neden && (
          <p className="mt-3 text-sm italic text-emerald-100">“{goal.answers.neden}”</p>
        )}
      </div>

      {kutlama && (
        <div role="status" className="fixed inset-x-0 bottom-6 z-20 mx-auto w-fit rounded-full bg-altin px-5 py-2 font-bold text-slate-900 shadow-xl">
          {kutlama}
        </div>
      )}

      <div className="mt-3"><Hata mesaj={hata} /></div>

      <SurprizKutusu goal={goal} eklendi={(adim) => setGoal((g) => ({ ...g, steps: [...g.steps, adim] }))} />

      {surprizler.length > 0 && (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-altin/50 p-4">
          <h2 className="mb-3 font-bold text-altin">🎁 Sürpriz görevlerin</h2>
          <ul className="space-y-2">
            {surprizler.map((adim) => {
              const bitti = !!adim.done_at
              return (
                <li
                  key={adim.id}
                  className={`flex items-center gap-3 rounded-xl p-3 ${bitti ? 'bg-white/10 text-emerald-100' : 'bg-white text-slate-900'}`}
                >
                  <p className={`min-w-0 flex-1 text-sm font-semibold ${bitti ? 'line-through' : ''}`}>{adim.title}</p>
                  <button
                    type="button"
                    disabled={isleniyor === adim.id}
                    onClick={() => isaretle(adim, !bitti)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-60 ${
                      bitti ? 'text-emerald-100 hover:bg-white/10' : 'bg-altin text-slate-900 hover:brightness-95'
                    }`}
                  >
                    {bitti ? '✓ Bitti · geri al' : 'Tamamladım'}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <ol className="relative mt-6 space-y-3 border-l-2 border-white/20 pl-6">
        {asil.map((adim) => {
          const bitti = !!adim.done_at
          const sirada = siradaki?.id === adim.id
          const gec = gecikti(adim)
          return (
            <li key={adim.id} className="relative">
              <span
                className={`absolute -left-[33px] top-4 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-emerald-950 ${
                  bitti ? 'bg-red-500' : sirada ? 'bg-white' : 'bg-white/30'
                }`}
                aria-hidden
              />
              {duzenlenen === adim.id ? (
                <AdimDuzenle
                  adim={adim}
                  kapat={() => setDuzenlenen(null)}
                  kaydedildi={(yeni) => {
                    adimYerine(yeni)
                    setDuzenlenen(null)
                  }}
                />
              ) : (
              <div
                className={`flex items-center gap-3 rounded-xl p-4 ${
                  bitti ? 'bg-white/10 text-emerald-100' : 'bg-white text-slate-900 shadow-lg'
                } ${sirada ? 'ring-2 ring-altin' : ''}`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium opacity-70">
                    {adim.step_order}. adım · {guzelTarih(adim.due_date)}
                    {gec && <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-red-800">Gecikti</span>}
                  </p>
                  <p className={`font-semibold ${bitti ? 'line-through decoration-2' : ''}`}>
                    {adim.is_surprise && <span aria-label="Sürpriz görev">🎁 </span>}
                    {adim.title}
                  </p>
                  {!bitti && (
                    <p className="-mb-1 -ml-2 mt-1 text-xs font-semibold text-emerald-900">
                      <button type="button" onClick={() => setDuzenlenen(adim.id)} aria-label={`${adim.step_order}. adımı düzenle`} className="rounded-lg px-2 py-1.5 hover:bg-slate-100">✏️ Düzenle</button>
                      {gec && (
                        <button type="button" disabled={isleniyor === adim.id} onClick={() => ertele(adim)} className="rounded-lg px-2 py-1.5 hover:bg-slate-100 disabled:opacity-60">📅 Haftaya ertele</button>
                      )}
                    </p>
                  )}
                </div>
                {bitti ? (
                  <button
                    type="button"
                    disabled={isleniyor === adim.id}
                    onClick={() => isaretle(adim, false)}
                    className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-emerald-100 hover:bg-white/10"
                    title="Geri al"
                  >
                    ✓ Bitti · geri al
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isleniyor === adim.id}
                    onClick={() => isaretle(adim, true)}
                    className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60 ${
                      sirada ? 'bg-red-600 text-white hover:bg-red-700' : 'border border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {isleniyor === adim.id ? '…' : 'Tamamladım'}
                  </button>
                )}
              </div>
              )}
            </li>
          )
        })}
      </ol>

      {hepsiBitti && (
        <div className="mt-8 rounded-2xl bg-altin p-6 text-center text-slate-900 shadow-xl">
          <p className="text-3xl">⭐</p>
          <h2 className="mt-1 text-xl font-bold">Bütün adımları bitirdin!</h2>
          <p className="mt-1">Gerçekleşmiş hâlinin fotoğrafını ekle, hayalinle yan yana dursun.</p>
          <button
            type="button"
            onClick={() => git('yilsonu', goal.id)}
            className="mt-4 rounded-xl bg-emerald-950 px-6 py-3 font-semibold text-white hover:bg-emerald-900"
          >
            Yıl sonu fotoğrafını ekle →
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        <GeriButonu onClick={() => git('board')} />
        <GeriButonu onClick={() => git('sorular', goal.id)}>Yolu değiştir</GeriButonu>
      </div>
    </section>
  )
}
