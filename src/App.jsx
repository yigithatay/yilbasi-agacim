// Ekranlar arası geçiş. Basit tutmak için router yerine tek bir "ekran" durumu var.
import { useState } from 'react'
import VisionBoard from './ekranlar/VisionBoard'
import SoruSihirbazi from './ekranlar/SoruSihirbazi'
import YolHaritasi from './ekranlar/YolHaritasi'
import YilSonu from './ekranlar/YilSonu'
import Profil from './ekranlar/Profil'
import UstMenu from './bilesenler/UstMenu'
import DemoModu from './bilesenler/DemoModu'
import { useBugun } from './lib/tarih'

export default function App() {
  useBugun() // gün değişince ekranlar yeniden çizilsin (ör. "Gecikti" etiketi)
  // { ad: 'board' } | { ad: 'sorular', goalId } | { ad: 'yol', goalId } | { ad: 'yilsonu', goalId } | { ad: 'profil' }
  const [ekran, setEkran] = useState({ ad: 'board' })
  const git = (ad, goalId) => {
    setEkran({ ad, goalId })
    window.scrollTo(0, 0)
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-emerald-950 to-emerald-900 text-white">
      <UstMenu anaSayfa={() => git('board')} profilAc={() => git('profil')} profilde={ekran.ad === 'profil'} />
      <main className="mx-auto max-w-5xl px-4 pb-16">
        {ekran.ad === 'board' && <VisionBoard git={git} />}
        {ekran.ad === 'sorular' && <SoruSihirbazi goalId={ekran.goalId} git={git} />}
        {ekran.ad === 'yol' && <YolHaritasi goalId={ekran.goalId} git={git} />}
        {ekran.ad === 'profil' && <Profil git={git} />}
        {ekran.ad === 'yilsonu' && <YilSonu goalId={ekran.goalId} git={git} />}
      </main>
      <DemoModu />
    </div>
  )
}
