// Kayıt ve giriş ekranı. Renk ve yazı tipi için yalnızca className'leri değiştirmek yeterli.
import { useState } from 'react'
import ProfilAlanlari from '../bilesenler/ProfilAlanlari'
import { BOS_PROFIL } from '../lib/profil'
import { girisYap, kayitOl } from './oturum'
import { SIFRE_KURALLARI, sifreUygun } from './sifre'

export default function GirisEkrani() {
  const [yeniHesap, setYeniHesap] = useState(false)
  const [email, setEmail] = useState('')
  const [sifre, setSifre] = useState('')
  const [profil, setProfil] = useState(BOS_PROFIL)
  const [mesaj, setMesaj] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)

  async function gonder(e) {
    e.preventDefault() // tarayıcının sayfayı yenilemesini engeller
    if (yeniHesap && !sifreUygun(sifre)) return setMesaj('Şifren listedeki kuralların hepsine uymalı.')
    setBekliyor(true)
    setMesaj(null)
    const sonuc = yeniHesap ? await kayitOl(email, sifre, profil) : await girisYap(email, sifre)
    // Başarılıysa yönlendirmeye gerek yok: GirisKapisi oturumu görüp uygulamayı açar.
    setMesaj(sonuc)
    setBekliyor(false)
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-emerald-950 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
        <h1 className="text-2xl font-bold">Yılbaşı Ağacım</h1>
        <p className="mt-1 text-slate-600">
          {yeniHesap ? 'Hesabını aç, ilk hayalini ekle.' : 'Ağacına kaldığın yerden devam et.'}
        </p>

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
              className="mt-1 w-full rounded-lg border border-slate-400 px-3 py-2 text-base"
            />
          </label>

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
              className="mt-1 w-full rounded-lg border border-slate-400 px-3 py-2 text-base"
            />
          </label>
          {yeniHesap && <SifreKurallari sifre={sifre} />}

          {mesaj && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
              {mesaj}
            </p>
          )}

          <button
            type="submit"
            disabled={bekliyor}
            className="w-full rounded-lg bg-red-700 px-4 py-2.5 font-semibold text-white hover:bg-red-800 disabled:opacity-60"
          >
            {bekliyor ? 'Bekle…' : yeniHesap ? 'Hesap aç' : 'Giriş yap'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setYeniHesap(!yeniHesap)
            setMesaj(null)
          }}
          className="mt-4 w-full py-2 text-sm font-medium text-emerald-800 underline"
        >
          {yeniHesap ? 'Hesabın var mı? Giriş yap' : 'Hesabın yok mu? Hesap aç'}
        </button>
      </div>
    </main>
  )
}

// Şifre yazıldıkça karşılanan kurallar işaretlenir.
function SifreKurallari({ sifre }) {
  return (
    <ul id="sifre-kurallari" className="-mt-2 space-y-0.5 text-sm">
      {SIFRE_KURALLARI.map(({ ad, uyar }) => {
        const tamam = uyar(sifre)
        return (
          <li key={ad} className={tamam ? 'font-medium text-emerald-800' : 'text-slate-600'}>
            <span aria-hidden className="inline-block w-5">{tamam ? '✓' : '○'}</span>
            {ad}
            {tamam && <span className="sr-only">, tamam</span>}
          </li>
        )
      })}
    </ul>
  )
}
