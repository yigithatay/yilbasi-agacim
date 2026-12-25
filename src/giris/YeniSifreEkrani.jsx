// Sıfırlama e-postasındaki bağlantıya tıklayan kişi buraya gelir ve yeni şifresini belirler.
import { useState } from 'react'
import { sifreDegistir, sifreYenilemeBitti } from './oturum'
import { Kart, Mesaj, SifreKurallari } from './ortak'
import { sifreUygun } from './sifre'
import { ANA_DUGME, GIRDI } from './stil'

export default function YeniSifreEkrani() {
  const [sifre, setSifre] = useState('')
  const [mesaj, setMesaj] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)
  const [tamam, setTamam] = useState(false)

  async function gonder(e) {
    e.preventDefault()
    if (!sifreUygun(sifre)) return setMesaj('Şifren listedeki kuralların hepsine uymalı.')
    setBekliyor(true)
    const hata = await sifreDegistir(sifre)
    setMesaj(hata)
    setTamam(!hata)
    setBekliyor(false)
  }

  if (tamam) {
    return (
      <Kart baslik="Şifren değişti" aciklama="Bundan sonra yeni şifrenle giriş yapacaksın.">
        <button type="button" onClick={sifreYenilemeBitti} className={`mt-6 ${ANA_DUGME}`}>
          Ağacıma git
        </button>
      </Kart>
    )
  }

  return (
    <Kart baslik="Yeni şifreni belirle">
      <form onSubmit={gonder} className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Yeni şifre</span>
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            required
            aria-describedby="sifre-kurallari"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            className={GIRDI}
          />
        </label>
        <SifreKurallari sifre={sifre} />
        <Mesaj>{mesaj}</Mesaj>
        <button type="submit" disabled={bekliyor} className={ANA_DUGME}>
          {bekliyor ? 'Kaydediliyor…' : 'Şifremi değiştir'}
        </button>
      </form>
    </Kart>
  )
}
