// Çıkış düğmesi. Yanlışlıkla basılırsa diye önce sorar. Kullanımı: <CikisButonu className="..." />
import { useState } from 'react'
import Pencere from '../bilesenler/Pencere'
import { cikisYap } from './oturum'

export default function CikisButonu({ className = 'px-3 py-2 text-sm font-medium underline' }) {
  const [soruyor, setSoruyor] = useState(false)
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState(null)

  async function cik() {
    setBekliyor(true)
    // Çıkış başarılıysa GirisKapisi giriş ekranını açar, bu pencere de onunla kapanır.
    setHata(await cikisYap())
    setBekliyor(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setHata(null)
          setSoruyor(true)
        }}
        className={className}
      >
        Çıkış yap
      </button>

      {soruyor && (
        <Pencere baslikId="cikis-baslik" kapat={() => setSoruyor(false)}>
          <h2 id="cikis-baslik" className="text-xl font-bold">Çıkış yapılsın mı?</h2>
          <p className="mt-2">Hayallerin kayıtlı kalır, tekrar giriş yapınca kaldığın yerden devam edersin.</p>
          {hata && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{hata}</p>}
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={() => setSoruyor(false)}
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="button"
              onClick={cik}
              disabled={bekliyor}
              className="flex-1 rounded-xl bg-red-700 px-4 py-2.5 font-semibold text-white hover:bg-red-800 disabled:opacity-60"
            >
              {bekliyor ? 'Çıkılıyor…' : 'Çıkış yap'}
            </button>
          </div>
        </Pencere>
      )}
    </>
  )
}
