// Vision board'da bir fotoğrafa dokununca açılan pencere: ilerleme ve bugünün görevleri.
import { useState } from 'react'
import { adimIsaretle, asilAdimlar, bugununGorevleri, durum, gecikti, ilerleme } from '../lib/hayaller'
import { guzelTarih } from '../lib/tarih'
import { Fotograf, Hata, IlerlemeCubugu, KategoriEtiketi } from './ortak'
import Pencere from './Pencere'

const DEVAM = {
  yeni: { metin: 'Soruları cevapla', ekran: 'sorular' },
  yolda: { metin: 'Bütün yol haritası', ekran: 'yol' },
  bitti: { metin: 'Gerçek fotoğrafını ekle', ekran: 'yilsonu' },
  gerceklesti: { metin: 'Hayal ve gerçek', ekran: 'yilsonu' },
}

export default function HayalOzeti({ goal, git, kapat, adimDegisti }) {
  const [isleniyor, setIsleniyor] = useState(null) // id'si işlenen adım
  const [hata, setHata] = useState(null)
  const d = durum(goal)
  const { biten, toplam, yuzde } = ilerleme(goal)
  const { gorevler, siradaki } = bugununGorevleri(goal)

  async function isaretle(adim) {
    const bitti = !adim.done_at
    setIsleniyor(adim.id)
    setHata(null)
    try {
      const yeni = await adimIsaretle(adim, bitti)
      adimDegisti(goal.id, yeni)
      if (bitti) {
        const g = { ...goal, steps: goal.steps.map((s) => (s.id === yeni.id ? { ...s, ...yeni } : s)) }
        const bitenSayisi = ilerleme(g).biten
        const hedefBitti = !adim.is_surprise && bitenSayisi === asilAdimlar(g).length
        window.dispatchEvent(new CustomEvent('adim-tamamlandi', { detail: { adim: yeni, goal: g, bitenSayisi, hedefBitti } }))
      }
    } catch (e) {
      setHata(e.message)
    } finally {
      setIsleniyor(null)
    }
  }

  return (
    <Pencere baslikId="hayal-ozeti" kapat={kapat}>
      <Fotograf url={goal.dream_photo_url} alt="" className="mb-4 h-40 w-full rounded-xl" />
      <KategoriEtiketi kategori={goal.category} />
      <h2 id="hayal-ozeti" className="mt-1 break-words text-xl font-bold">{goal.title}</h2>

      {d === 'yeni' ? (
        <p className="mt-3 text-slate-600">Bu hayalin yolu henüz belli değil. Birkaç soruyu cevapla, günlük görevlerin burada görünsün.</p>
      ) : (
        <>
          <div className="mb-1 mt-4 flex justify-between text-sm">
            <span>{biten} / {toplam} adım tamamlandı</span>
            <span className="font-bold">%{yuzde}</span>
          </div>
          <IlerlemeCubugu yuzde={yuzde} />

          <h3 className="mt-5 font-bold">Bugünün görevleri</h3>
          {gorevler.length > 0 ? (
            <ul className="mt-2 space-y-2">
              {gorevler.map((adim) => (
                <li key={adim.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-100 p-3">
                    <input
                      type="checkbox"
                      checked={!!adim.done_at}
                      disabled={isleniyor === adim.id}
                      onChange={() => isaretle(adim)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-800"
                    />
                    <span className="min-w-0 text-sm">
                      <span className={`font-semibold ${adim.done_at ? 'line-through opacity-60' : ''}`}>
                        {adim.is_surprise && <span aria-label="Sürpriz görev">🎁 </span>}
                        {adim.title}
                      </span>
                      {gecikti(adim) && <span className="block text-xs text-red-700">Gecikti · {guzelTarih(adim.due_date)}</span>}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-slate-600">{siradaki ? 'Bugün için görevin yok.' : 'Bütün adımları bitirdin! ⭐'}</p>
          )}
          {siradaki && (
            <p className="mt-3 text-sm text-slate-600">
              Sıradaki: <b>{siradaki.title}</b>{siradaki.due_date && ` · ${guzelTarih(siradaki.due_date)}`}
            </p>
          )}
        </>
      )}

      <div className="mt-3"><Hata mesaj={hata} /></div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => git(DEVAM[d].ekran, goal.id)}
          className="rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {DEVAM[d].metin} →
        </button>
        <button type="button" onClick={kapat} className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
          Kapat
        </button>
      </div>
    </Pencere>
  )
}
