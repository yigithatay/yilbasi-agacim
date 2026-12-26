// Üst menüdeki 🔥 sayacı, tıklanınca açılan takvim ve "serin koptu" uyarısı.
import { useEffect, useState } from 'react'
import { durum as hayalDurumu, hayalleriGetir } from '../lib/hayaller'
import { bugunuIsaretle } from '../lib/seri'
import { isoGun, useBugun } from '../lib/tarih'
import Pencere from './Pencere'
import SonenAtes from './SonenAtes'

export default function StreakSayaci() {
  const bugun = useBugun()
  const [durum, setDurum] = useState(null) // { gunler, seri }
  const [kopus, setKopus] = useState(null) // { eskiSeri, kacanGun }
  const [neden, setNeden] = useState(null) // { title, metin }: seri kopunca hatırlatılan cevap
  const [yandi, setYandi] = useState(false) // "Yeniden başla"ya basıldı, ateş tutuşuyor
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

  // Seri koptuysa kullanıcının kendi "Neden önemli?" cevabını göster. Bulunamazsa pencere onsuz da açılır.
  useEffect(() => {
    if (!kopus) return
    let gecerli = true
    hayalleriGetir()
      .then((hayaller) => {
        const g = hayaller.find((h) => hayalDurumu(h) === 'yolda' && h.answers?.neden?.trim())
        if (gecerli) setNeden(g ? { title: g.title, metin: g.answers.neden } : null)
      })
      .catch(() => {})
    return () => {
      gecerli = false
    }
  }, [kopus])

  // Ateşin yeniden yandığı görülsün, sonra pencere kapansın
  useEffect(() => {
    if (!yandi) return
    const sayac = setTimeout(() => {
      setKopus(null)
      setYandi(false)
    }, 1300)
    return () => clearTimeout(sayac)
  }, [yandi])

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
            <SonenAtes yaniyor={yandi} className="mx-auto h-32" />
            <h2 id="kopus-baslik" className="mt-3 text-xl font-bold">{yandi ? 'Ateşin yeniden yandı!' : 'Serinin ateşi söndü'}</h2>
            <p className="mt-2">
              {kopus.kacanGun} gün uğramadın, {kopus.eskiSeri} günlük serin sona erdi.
            </p>
            {neden && (
              <figure className="mt-4 rounded-xl bg-[#f6f0e4] px-4 py-3 text-[#3d3128]">
                <figcaption className="break-words text-sm">“{neden.title}” için demiştin ki:</figcaption>
                <blockquote className="mt-1 break-words font-serif text-lg italic">{neden.metin}</blockquote>
              </figure>
            )}
            <p className="mt-4">Hayallerin yerinde duruyor. Bugün yeni serinin ilk günü.</p>
            <button
              type="button"
              onClick={() => setYandi(true)}
              disabled={yandi}
              className="mt-5 w-full rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
            >
              🔥 Yeniden yak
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
