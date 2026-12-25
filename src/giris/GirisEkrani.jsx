// Giriş, kayıt ve "Şifremi unuttum" ekranı. Renk ve yazı tipi için yalnızca className'leri değiştirmek yeterli.
import { useEffect, useState } from 'react'
import ProfilAlanlari from '../bilesenler/ProfilAlanlari'
import { BOS_PROFIL } from '../lib/profil'
import { baglantiHatasi, girisYap, kayitOl, sifirlamaIste } from './oturum'
import { Kart, Mesaj, SifreKurallari } from './ortak'
import { sifreUygun } from './sifre'
import { ANA_DUGME, GIRDI, LINK_DUGME } from './stil'

const METIN = {
  giris: { aciklama: 'Ağacına kaldığın yerden devam et.', dugme: 'Giriş yap' },
  kayit: { aciklama: 'Hesabını aç, ilk hayalini ekle.', dugme: 'Hesap aç' },
  unuttum: { aciklama: 'E-postanı yaz, sana şifreni yenileyeceğin bir bağlantı gönderelim.', dugme: 'Bağlantı gönder' },
}

export default function GirisEkrani() {
  const [mod, setMod] = useState('giris') // 'giris' | 'kayit' | 'unuttum'
  const [email, setEmail] = useState('')
  const [sifre, setSifre] = useState('')
  const [profil, setProfil] = useState(BOS_PROFIL)
  const [mesaj, setMesaj] = useState(baglantiHatasi)
  const [gonderildi, setGonderildi] = useState(false)
  const [bekliyor, setBekliyor] = useState(false)
  const yeniHesap = mod === 'kayit'

  // Bozuk bağlantının hatası adreste kalmasın, sayfa yenilenince tekrar görünmesin.
  useEffect(() => {
    if (baglantiHatasi) window.history.replaceState(null, '', window.location.pathname)
  }, [])

  function gec(yeniMod) {
    setMod(yeniMod)
    setMesaj(null)
    setGonderildi(false)
  }

  async function gonder(e) {
    e.preventDefault() // tarayıcının sayfayı yenilemesini engeller
    if (yeniHesap && !sifreUygun(sifre)) return setMesaj('Şifren listedeki kuralların hepsine uymalı.')
    setBekliyor(true)
    setMesaj(null)
    let hata
    if (mod === 'kayit') hata = await kayitOl(email, sifre, profil)
    else if (mod === 'giris') hata = await girisYap(email, sifre)
    else {
      hata = await sifirlamaIste(email)
      setGonderildi(!hata)
    }
    // Giriş başarılıysa yönlendirmeye gerek yok: GirisKapisi oturumu görüp uygulamayı açar.
    setMesaj(hata)
    setBekliyor(false)
  }

  if (gonderildi) {
    return (
      <Kart
        baslik="E-postana bak"
        aciklama={`${email} adresiyle bir hesap varsa, şifreni yenileyeceğin bağlantıyı gönderdik. Gelmediyse spam klasörüne de bak.`}
      >
        <button type="button" onClick={() => gec('giris')} className={`mt-4 ${LINK_DUGME}`}>
          Giriş ekranına dön
        </button>
      </Kart>
    )
  }

  return (
    <Kart baslik={mod === 'unuttum' ? 'Şifremi unuttum' : 'Yılbaşı Ağacım'} aciklama={METIN[mod].aciklama}>
      <form onSubmit={gonder} className="mt-6 space-y-4">
        {yeniHesap && <ProfilAlanlari deger={profil} degistir={setProfil} />}

        <label className="block">
          <span className="text-sm font-medium">E-posta</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={GIRDI}
          />
        </label>

        {mod !== 'unuttum' && (
          <label className="block">
            <span className="text-sm font-medium">Şifre</span>
            <input
              type="password"
              name="password"
              autoComplete={yeniHesap ? 'new-password' : 'current-password'}
              required
              aria-describedby={yeniHesap ? 'sifre-kurallari' : undefined}
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              className={GIRDI}
            />
          </label>
        )}
        {yeniHesap && <SifreKurallari sifre={sifre} />}

        <Mesaj>{mesaj}</Mesaj>

        <button type="submit" disabled={bekliyor} className={ANA_DUGME}>
          {bekliyor ? 'Bekle…' : METIN[mod].dugme}
        </button>
      </form>

      <div className="mt-4">
        {mod === 'giris' && (
          <button type="button" onClick={() => gec('unuttum')} className={LINK_DUGME}>
            Şifremi unuttum
          </button>
        )}
        <button type="button" onClick={() => gec(mod === 'giris' ? 'kayit' : 'giris')} className={LINK_DUGME}>
          {{ giris: 'Hesabın yok mu? Hesap aç', kayit: 'Hesabın var mı? Giriş yap', unuttum: 'Giriş ekranına dön' }[mod]}
        </button>
      </div>
    </Kart>
  )
}
