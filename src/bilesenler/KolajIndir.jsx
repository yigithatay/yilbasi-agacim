// Vision board'u resim olarak indirme penceresi: boyut seç, önizle, kaydet.
import { useEffect, useState } from 'react'
import { BOYUTLAR, kolajDosyasi } from '../lib/kolaj'
import { Hata } from './ortak'
import Pencere from './Pencere'

export default function KolajIndir({ hayaller, kapat }) {
  const [boyut, setBoyut] = useState('duvar')
  const [notlar, setNotlar] = useState(true)
  const [resim, setResim] = useState(null) // { dosya, url }
  const [hata, setHata] = useState(null)
  const notVar = hayaller.some((g) => g.dream_photo && g.answers?.neden?.trim())

  useEffect(() => {
    let gecerli = true
    let url = null
    setResim(null)
    setHata(null)
    kolajDosyasi(hayaller, boyut, notlar)
      .then((dosya) => {
        if (!gecerli) return
        url = URL.createObjectURL(dosya)
        setResim({ dosya, url })
      })
      .catch(() => gecerli && setHata('Resim hazırlanamadı. Tekrar dene.'))
    return () => {
      gecerli = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [hayaller, boyut, notlar])

  // Telefonda paylaşım menüsü açılır: "Resmi Kaydet" fotoğraflara ekler, Instagram da oradadır.
  const paylasilir =
    resim && window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [resim.dosya] })

  async function paylas() {
    try {
      await navigator.share({ files: [resim.dosya] })
    } catch (e) {
      if (e.name !== 'AbortError') setHata('Paylaşım menüsü açılamadı. "Dosya olarak indir"i dene.')
    }
  }

  return (
    <Pencere baslikId="kolaj-indir" kapat={kapat}>
      <h2 id="kolaj-indir" className="text-xl font-bold">Vision board'unu indir</h2>
      <fieldset className="mt-3 grid grid-cols-2 gap-2">
        <legend className="sr-only">Boyut</legend>
        {['duvar', 'story'].map((b) => (
          <label
            key={b}
            className={`flex cursor-pointer items-center justify-center rounded-xl border-2 p-2 text-center text-sm font-medium has-focus-visible:outline-2 ${
              boyut === b ? 'border-emerald-800 bg-emerald-50' : 'border-slate-200 hover:border-slate-400'
            }`}
          >
            <input type="radio" name="boyut" checked={boyut === b} onChange={() => setBoyut(b)} className="sr-only" />
            {BOYUTLAR[b].ad}
          </label>
        ))}
      </fieldset>
      {notVar && (
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={notlar} onChange={(e) => setNotlar(e.target.checked)} className="h-4 w-4 accent-emerald-800" />
          "Neden önemli?" cevaplarım resimde görünsün
        </label>
      )}

      <div className="mt-3 flex h-[42vh] items-center justify-center">
        {resim ? (
          <img src={resim.url} alt="İndirilecek vision board" className="max-h-full rounded-lg shadow-lg" />
        ) : (
          !hata && <p className="text-sm text-slate-600">Hazırlanıyor…</p>
        )}
      </div>
      <div className="mt-3"><Hata mesaj={hata} /></div>

      <div className="mt-3 flex flex-wrap gap-2">
        {paylasilir && (
          <button type="button" onClick={paylas} className="w-full rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
            Fotoğraflara kaydet ya da paylaş
          </button>
        )}
        {resim && (
          <a
            href={resim.url}
            download={resim.dosya.name}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold ${
              paylasilir ? 'text-slate-700 hover:bg-slate-100' : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            {paylasilir ? 'Dosya olarak indir' : 'İndir'}
          </a>
        )}
        <button type="button" onClick={kapat} className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
          Kapat
        </button>
      </div>
    </Pencere>
  )
}
