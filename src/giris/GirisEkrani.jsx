// Giriş, kayıt ve "Şifremi unuttum" ekranı. Renk ve yazı tipi için yalnızca className'leri değiştirmek yeterli.
import { useEffect, useState } from 'react'
import ProfilAlanlari from '../bilesenler/ProfilAlanlari'
import { BOS_PROFIL } from '../lib/profil'
import { baglantiHatasi, girisYap, kayitOl, sifirlamaIste } from './oturum'
import MevsimTemasi from '../bilesenler/MevsimTemasi'
import { temaAdi } from '../lib/mevsim'
import { useBugun } from '../lib/tarih'
import AydinlatmaDugmesi from './Aydinlatma'
import Tanitim from './Tanitim'
import { Kart, Mesaj, SifreKurallari } from './ortak'
import { sifreUygun } from './sifre'
import { ANA_DUGME, GIRDI, LINK_DUGME } from './stil'

const METIN = {
  giris: { aciklama: 'Ağacına kaldığın yerden devam et.', dugme: 'Giriş yap' },
  kayit: { aciklama: 'Hesabını aç, ilk hayalini ekle.', dugme: 'Hesap aç' },
  unuttum: { aciklama: 'E-postanı yaz, sana şifreni yenileyeceğin bir bağlantı gönderelim.', dugme: 'Bağlantı gönder' },
}

// Mevsim manzarası giriş ekranlarının da arkasında dursun
export default function GirisEkrani() {
  const bugun = useBugun()
  return (
    <div className="relative isolate min-h-dvh">
      <MevsimTemasi tema={temaAdi(bugun)} bugun={bugun} />
      <GirisAkisi />
    </div>
  )
}

function GirisAkisi() {
  // Bozuk bir e-posta bağlantısıyla gelen, hatayı görsün diye doğrudan girişe düşer
  const [mod, setMod] = useState(baglantiHatasi ? 'giris' : 'tanitim') // 'tanitim' | 'giris' | 'kayit' | 'unuttum'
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
    window.scrollTo(0, 0)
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

  if (mod === 'tanitim') return <Tanitim gec={gec} />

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
        {yeniHesap && <AydinlatmaDugmesi className="text-sm font-medium text-emerald-800 underline" />}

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
        <button type="button" onClick={() => gec('tanitim')} className={LINK_DUGME}>
          ← Tanıtım sayfasına dön
        </button>
      </div>
    </Kart>
  )
}
