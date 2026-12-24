import { lazy, Suspense } from 'react'
import { ORNEK_MOD } from '../lib/hayaller'
import StreakSayaci from './StreakSayaci'

const CikisButonu = lazy(() => import('../giris/CikisButonu'))

export default function UstMenu({ anaSayfa }) {
  return (
    <header className="sticky top-0 z-10 border-b border-white/10 bg-emerald-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <button type="button" onClick={anaSayfa} className="flex items-center gap-2 whitespace-nowrap text-lg font-bold">
          <span aria-hidden>🎄</span> Yılbaşı Ağacım
        </button>
        <div className="flex items-center gap-3">
          <StreakSayaci />
          {ORNEK_MOD ? (
            <span className="rounded-full bg-altin/20 px-3 py-1 text-xs text-altin">Örnek veri modu</span>
          ) : (
            <Suspense fallback={null}>
              <CikisButonu className="whitespace-nowrap rounded-lg px-1 py-2 text-sm sm:px-3 text-emerald-100 hover:bg-white/10" />
            </Suspense>
          )}
        </div>
      </div>
    </header>
  )
}
