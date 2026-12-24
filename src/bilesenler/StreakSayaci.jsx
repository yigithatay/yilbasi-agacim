// Üst menüdeki 🔥 sayacı, tıklanınca açılan takvim ve "serin koptu" uyarısı.
import { useEffect, useState } from 'react'
import { bugunuIsaretle } from '../lib/seri'
import { isoGun, useBugun } from '../lib/tarih'
import Pencere from './Pencere'

export default function StreakSayaci() {
  const bugun = useBugun()
  const [durum, setDurum] = useState(null) // { gunler, seri }
  const [kopus, setKopus] = useState(null) // { eskiSeri, kacanGun }
  const [takvimAcik, setTakvimAcik] = useState(false)

  // Uygulama açılınca ve gün değişince bugünü işaretle.
  useEffect(() => {
    let gecerli = true
    bugunuIsaretle(bugun)
      .then((sonuc) => {
        if (!gecerli) return
        setDurum(sonuc)
        setKopus(sonuc.kopus)
      })
      .catch((e) => {
        console.error('Seri yüklenemedi', e)
        if (gecerli) setDurum(null)
      })
    return () => {
      gecerli = false
    }
  }, [bugun])

  if (!durum) return null // yüklenmediyse yanlış sayı göstermektense hiç gösterme

  return (
    <>
      <button
        type="button"
        onClick={() => setTakvimAcik(true)}
        aria-label={`Gün serin: ${durum.seri} gün. Takvimi aç`}
        className="shrink-0 whitespace-nowrap rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold hover:bg-white/20"
      >
        <span aria-hidden>🔥</span> {durum.seri}<span className="hidden sm:inline"> gün</span>
      </button>

      {kopus && (
        <Pencere baslikId="kopus-baslik" kapat={() => setKopus(null)}>
          <div className="text-center">
            <p className="text-5xl" aria-hidden>💔</p>
            <h2 id="kopus-baslik" className="mt-3 text-xl font-bold">Serin koptu</h2>
            <p className="mt-2">
              {kopus.kacanGun} gün uğramadın, {kopus.eskiSeri} günlük serin sona erdi.
            </p>
            <p className="mt-1">Hayallerin yerinde duruyor. Bugün yeni serinin ilk günü.</p>
            <button
              type="button"
              onClick={() => setKopus(null)}
              className="mt-5 w-full rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
            >
              Yeniden başla
            </button>
          </div>
        </Pencere>
      )}

      {takvimAcik && !kopus && (
        <Takvim bugun={bugun} gunler={durum.gunler} seri={durum.seri} kapat={() => setTakvimAcik(false)} />
      )}
    </>
  )
}

const HAFTA = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz']

function Takvim({ bugun, gunler, seri, kapat }) {
  const [ay, setAy] = useState(0) // 0: bu ay, -1: geçen ay
  const [yil, bugunAy] = bugun.split('-').map(Number)
  const ilk = new Date(yil, bugunAy - 1 + ay, 1)
  const gunSayisi = new Date(ilk.getFullYear(), ilk.getMonth() + 1, 0).getDate()
  const bosluk = (ilk.getDay() + 6) % 7 // hafta pazartesi başlasın

  return (
    <Pencere baslikId="takvim-baslik" kapat={kapat}>
      <h2 id="takvim-baslik" className="text-xl font-bold">🔥 {seri} günlük seri</h2>
      <p className="mt-1 text-sm text-slate-600">Her gün uğra, serin büyüsün.</p>

      <div className="mt-4 flex items-center justify-between">
        <button type="button" onClick={() => setAy(ay - 1)} aria-label="Önceki ay" className="rounded-lg px-3 py-1 text-lg hover:bg-slate-100">‹</button>
        <span className="font-semibold">{ilk.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}</span>
        <button type="button" onClick={() => setAy(ay + 1)} disabled={ay === 0} aria-label="Sonraki ay" className="rounded-lg px-3 py-1 text-lg hover:bg-slate-100 disabled:opacity-30">›</button>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-sm">
        {HAFTA.map((h) => <span key={h} className="text-xs text-slate-500">{h}</span>)}
        {Array.from({ length: gunSayisi }, (_, i) => {
          const gun = isoGun(new Date(ilk.getFullYear(), ilk.getMonth(), i + 1))
          const girildi = gunler.has(gun)
          return (
            <span
              key={gun}
              style={i === 0 ? { gridColumnStart: bosluk + 1 } : undefined}
              aria-label={`${i + 1}${girildi ? ', girildi' : ''}`}
              className={`flex aspect-square items-center justify-center rounded-full ${
                girildi ? 'bg-emerald-900 font-bold text-white' : 'text-slate-600'
              } ${gun === bugun ? 'ring-2 ring-altin ring-offset-1' : ''}`}
            >
              {i + 1}
            </span>
          )
        })}
      </div>

      <button type="button" onClick={kapat} className="mt-5 w-full rounded-xl bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800">
        Kapat
      </button>
    </Pencere>
  )
}
