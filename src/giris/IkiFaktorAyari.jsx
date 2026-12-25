// Profil sayfasındaki "İki faktörlü doğrulama" kutusu: açma, kurulum ve kapatma.
import { useEffect, useState } from 'react'
import Pencere from '../bilesenler/Pencere'
import { ikiFaktorAcikMi, ikiFaktorKapat, koduDogrula, kurulumBaslat } from './ikiFaktor'
import { KodAlani, Mesaj } from './ortak'
import { ANA_DUGME } from './stil'

const IKINCI_DUGME = 'rounded-lg border border-slate-300 px-4 py-2.5 font-semibold hover:bg-slate-50 disabled:opacity-60'

export default function IkiFaktorAyari() {
  const [acik, setAcik] = useState(undefined) // undefined: henüz bilmiyoruz
  const [kurulum, setKurulum] = useState(null)
  const [kod, setKod] = useState('')
  const [soruyor, setSoruyor] = useState(false)
  const [mesaj, setMesaj] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)

  useEffect(() => {
    let gecerli = true
    ikiFaktorAcikMi().then((s) => {
      if (!gecerli) return
      setAcik(s.acik)
      setMesaj(s.hata ?? null)
    })
    return () => {
      gecerli = false
    }
  }, [])

  async function calistir(islem) {
    setBekliyor(true)
    setMesaj(null)
    await islem()
    setBekliyor(false)
  }

  const baslat = () =>
    calistir(async () => {
      const { hata, ...yeni } = await kurulumBaslat()
      if (hata) return setMesaj(hata)
      setKod('')
      setKurulum(yeni)
    })

  function onayla(e) {
    e.preventDefault()
    calistir(async () => {
      const hata = await koduDogrula(kod, kurulum.id)
      if (hata) {
        setKod('')
        return setMesaj(hata)
      }
      setKurulum(null)
      setAcik(true)
    })
  }

  const kapat = () =>
    calistir(async () => {
      const hata = await ikiFaktorKapat()
      setSoruyor(false)
      if (hata) return setMesaj(hata)
      setAcik(false)
    })

  return (
    <section className="mt-6 rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
      <h2 className="text-xl font-bold">İki faktörlü doğrulama</h2>
      <p className="mt-1 text-sm text-slate-600">
        {acik
          ? 'Açık. Girişte şifrenden sonra telefonundaki kod da sorulur.'
          : 'Şifren çalınsa bile, telefonundaki kod olmadan hesabına girilemez.'}
      </p>

      {kurulum ? (
        <form onSubmit={onayla} className="mt-4 space-y-4">
          <p className="text-sm">
            <strong>1.</strong> Google Authenticator gibi bir doğrulama uygulamasıyla bu kodu tara.
          </p>
          <img src={kurulum.qr} alt="Doğrulama uygulaması için kare kod" className="mx-auto h-52 w-52" />
          <div className="text-sm">
            <p>
              Telefondaysan <a href={kurulum.baglanti} className="font-medium text-emerald-800 underline">uygulamada aç</a> ya
              da bu anahtarı uygulamaya elle yaz:
            </p>
            <code className="mt-1 block break-all rounded-lg bg-slate-100 px-3 py-2">{kurulum.anahtar}</code>
          </div>
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Anahtarı güvenli bir yere kaydet. Telefonunu kaybedersen hesabına yalnızca bu anahtarla girebilirsin.
          </p>
          <p className="text-sm">
            <strong>2.</strong> Uygulamada görünen kodu yaz.
          </p>
          <KodAlani kod={kod} setKod={setKod} />
          <Mesaj>{mesaj}</Mesaj>
          <div className="flex gap-3">
            <button type="submit" disabled={bekliyor} className={ANA_DUGME}>
              {bekliyor ? 'Kontrol ediliyor…' : 'Aç'}
            </button>
            <button
              type="button"
              onClick={() => {
                setKurulum(null)
                setMesaj(null)
              }}
              className={IKINCI_DUGME}
            >
              Vazgeç
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 space-y-3">
          <Mesaj>{mesaj}</Mesaj>
          {acik === false && (
            <button type="button" onClick={baslat} disabled={bekliyor} className={`w-full ${IKINCI_DUGME}`}>
              {bekliyor ? 'Hazırlanıyor…' : 'İki faktörü aç'}
            </button>
          )}
          {acik && (
            <button type="button" onClick={() => setSoruyor(true)} className={`w-full ${IKINCI_DUGME}`}>
              İki faktörü kapat
            </button>
          )}
        </div>
      )}

      {soruyor && (
        <Pencere baslikId="iki-faktor-baslik" kapat={() => setSoruyor(false)}>
          <h2 id="iki-faktor-baslik" className="text-xl font-bold">İki faktör kapatılsın mı?</h2>
          <p className="mt-2">Hesabına yalnızca şifreyle girilebilir hâle gelir.</p>
          <div className="mt-5 flex gap-3">
            <button type="button" onClick={() => setSoruyor(false)} className={`flex-1 ${IKINCI_DUGME}`}>
              Vazgeç
            </button>
            <button type="button" onClick={kapat} disabled={bekliyor} className={`flex-1 ${ANA_DUGME}`}>
              {bekliyor ? 'Kapatılıyor…' : 'Kapat'}
            </button>
          </div>
        </Pencere>
      )}
    </section>
  )
}
