// Yol haritasında bir adımın yazısını ve tarihini değiştirme formu.
import { useState } from 'react'
import { adimGuncelle } from '../lib/hayaller'
import { isoGun } from '../lib/tarih'
import { Hata } from './ortak'

export default function AdimDuzenle({ adim, kaydedildi, kapat }) {
  const [title, setTitle] = useState(adim.title)
  const [tarih, setTarih] = useState(adim.due_date ?? '')
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState(null)

  async function gonder(e) {
    e.preventDefault()
    if (!title.trim()) return setHata('Adım boş olamaz.')
    // Eski tarih olduğu gibi kalabilir ama yeni seçilen tarih geçmişte olamaz
    if (tarih && tarih !== adim.due_date && tarih < isoGun()) return setHata('Bugün ya da ileri bir tarih seç.')
    setBekliyor(true)
    setHata(null)
    try {
      kaydedildi(await adimGuncelle(adim, { title: title.trim(), due_date: tarih || null }))
    } catch (err) {
      setHata(err.message)
      setBekliyor(false)
    }
  }

  const alan = 'mt-1 w-full rounded-lg border border-slate-400 px-3 py-2 text-base'
  return (
    <form onSubmit={gonder} className="rounded-xl bg-white p-4 text-slate-900 shadow-lg ring-2 ring-altin">
      <label className="block">
        <span className="text-sm font-medium">{adim.step_order}. adım</span>
        <textarea autoFocus rows={2} maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} className={alan} />
      </label>
      <label className="mt-2 block">
        <span className="text-sm font-medium">Tarih</span>
        <input type="date" value={tarih} onChange={(e) => setTarih(e.target.value)} className={alan} />
      </label>
      <div className="mt-3 empty:hidden"><Hata mesaj={hata} /></div>
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" disabled={bekliyor} onClick={kapat} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Vazgeç</button>
        <button type="submit" disabled={bekliyor} className="rounded-lg bg-emerald-900 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
          {bekliyor ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </div>
    </form>
  )
}
