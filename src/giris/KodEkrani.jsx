// İki faktörü açmış kişiye, şifreden sonra telefonundaki kodu sorar.
import { useState } from 'react'
import { cikisYap } from './oturum'
import { koduDogrula } from './ikiFaktor'
import { Kart, KodAlani, Mesaj } from './ortak'
import { ANA_DUGME, LINK_DUGME } from './stil'

export default function KodEkrani() {
  const [kod, setKod] = useState('')
  const [mesaj, setMesaj] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)

  async function gonder(e) {
    e.preventDefault()
    setBekliyor(true)
    // Kod doğruysa oturum yükselir, GirisKapisi bunu görüp sıradaki ekranı açar.
    const hata = await koduDogrula(kod)
    setMesaj(hata)
    if (hata) setKod('')
    setBekliyor(false)
  }

  return (
    <Kart baslik="Doğrulama kodu" aciklama="Telefonundaki doğrulama uygulamasında Yılbaşı Ağacım için görünen kodu yaz.">
      <form onSubmit={gonder} className="mt-6 space-y-4">
        <KodAlani kod={kod} setKod={setKod} />
        <Mesaj>{mesaj}</Mesaj>
        <button type="submit" disabled={bekliyor} className={ANA_DUGME}>
          {bekliyor ? 'Kontrol ediliyor…' : 'Devam et'}
        </button>
      </form>
      <button type="button" onClick={async () => setMesaj(await cikisYap())} className={`mt-4 ${LINK_DUGME}`}>
        Vazgeç, giriş ekranına dön
      </button>
    </Kart>
  )
}
