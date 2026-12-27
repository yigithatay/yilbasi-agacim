import { lazy, Suspense } from 'react'
import { ORNEK_MOD } from '../lib/hayaller'
import { useProfil } from '../lib/profil'
import StreakSayaci from './StreakSayaci'

const CikisButonu = lazy(() => import('../giris/CikisButonu'))

export default function UstMenu({ anaSayfa, profilAc, profilde, takvimAc, yeniKapak }) {
  const { profil } = useProfil()

  return (
    <header className="sticky top-0 z-10 border-b border-white/10 bg-black/35 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-1 px-3 py-3 sm:gap-3 sm:px-4">
        <button type="button" onClick={anaSayfa} className="flex items-center gap-1.5 whitespace-nowrap text-base font-bold sm:gap-2 sm:text-lg">
          <span aria-hidden>🎄</span> Yılbaşı Ağacım
        </button>
        <div className="flex items-center gap-0.5 sm:gap-3">
          <StreakSayaci />
          <button
            type="button"
            onClick={takvimAc}
            aria-label={yeniKapak ? 'Advent takvimi, bugünün kapağı açılmadı' : 'Advent takvimi'}
            title="Advent takvimi"
            className="relative rounded-lg px-1.5 py-2 hover:bg-white/10"
          >
            <span aria-hidden>📅</span>
            {yeniKapak && <span aria-hidden className="absolute right-0 top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-emerald-950" />}
          </button>
          <button
            type="button"
            onClick={profilAc}
            aria-label="Profilim"
            className="flex max-w-40 items-center gap-1.5 rounded-lg px-1 py-2 text-sm text-emerald-100 hover:bg-white/10 sm:px-3"
          >
            <span aria-hidden>👤</span>
            <span className="hidden truncate sm:inline">{profil?.first_name ?? 'Profilim'}</span>
          </button>
          {ORNEK_MOD ? (
            <span className="rounded-full bg-altin/20 px-3 py-1 whitespace-nowrap text-xs text-altin">Örnek<span className="hidden sm:inline"> veri modu</span></span>
          ) : (
            <Suspense fallback={null}>
              <CikisButonu className="whitespace-nowrap rounded-lg px-1 py-2 text-sm sm:px-3 text-emerald-100 hover:bg-white/10" />
            </Suspense>
          )}
        </div>
      </div>
      {/* Profil özelliğinden önce kayıt olanların profili boş, onlara hatırlatıyoruz. */}
      {profil === null && !profilde && (
        <button type="button" onClick={profilAc} className="block w-full bg-altin px-4 py-2 text-sm font-semibold text-slate-900">
          Profilin eksik. İsim, soyisim, yaş ve işini ekle →
        </button>
      )}
    </header>
  )
}
