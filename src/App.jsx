// Ekranlar arası geçiş. Basit tutmak için router yerine tek bir "ekran" durumu var.
import { useState } from 'react'
import VisionBoard from './ekranlar/VisionBoard'
import SoruSihirbazi from './ekranlar/SoruSihirbazi'
import YolHaritasi from './ekranlar/YolHaritasi'
import YilSonu from './ekranlar/YilSonu'
import YilOzeti from './ekranlar/YilOzeti'
import Mektuplar, { MektupYaz } from './ekranlar/Mektuplar'
import Profil from './ekranlar/Profil'
import UstMenu from './bilesenler/UstMenu'
import AdventTakvimi from './bilesenler/AdventTakvimi'
import SusKutlama from './bilesenler/SusKutlama'
import DemoModu from './bilesenler/DemoModu'
import { useBugun } from './lib/tarih'
import { useTakvim } from './lib/takvim'
import { temaAdi } from './lib/mevsim'
import MevsimTemasi, { IsikCercevesi, MotivasyonSozu, YeniYilSayaci } from './bilesenler/MevsimTemasi'

export default function App() {
  const bugun = useBugun() // gün değişince ekranlar yeniden çizilsin (ör. "Gecikti" etiketi)
  const tema = temaAdi(bugun) // tarihe göre mevsim teması (demo modunda da değişir)
  // { ad: 'board' } | { ad: 'sorular', goalId } | { ad: 'yol', goalId } | { ad: 'yilsonu', goalId } | { ad: 'profil' } | { ad: 'ozet' } | { ad: 'mektuplar' } | { ad: 'mektupyaz' }
  const [ekran, setEkran] = useState({ ad: 'board' })
  const takvim = useTakvim(bugun)
  const git = (ad, goalId) => {
    setEkran({ ad, goalId })
    window.scrollTo(0, 0)
  }

  return (
    <div data-tema={tema} className="relative isolate min-h-dvh text-white">
      <MevsimTemasi tema={tema} bugun={bugun} />
      <UstMenu anaSayfa={() => git('board')} profilAc={() => git('profil')} profilde={ekran.ad === 'profil'} takvimAc={takvim.goster} yeniKapak={takvim.yeniKapak} />
      {tema === 'yilbasi' && <YeniYilSayaci bugun={bugun} />}
      <MotivasyonSozu tema={tema} />
      {/* Kenar boşlukları tıklamayı geçirir ki arkadaki süslere basılabilsin; ekranların kendisi normal tıklanır */}
      <main className="pointer-events-none mx-auto max-w-5xl px-4 pb-48 *:pointer-events-auto">
        {ekran.ad === 'board' && <VisionBoard git={git} mektupAtildi={ekran.goalId === 'mektup-atildi'} />}
        {ekran.ad === 'sorular' && <SoruSihirbazi goalId={ekran.goalId} git={git} />}
        {ekran.ad === 'yol' && <YolHaritasi goalId={ekran.goalId} git={git} />}
        {ekran.ad === 'profil' && <Profil git={git} />}
        {ekran.ad === 'mektuplar' && <Mektuplar git={git} />}
        {ekran.ad === 'mektupyaz' && <MektupYaz git={git} />}
        {ekran.ad === 'ozet' && <YilOzeti git={git} />}
        {ekran.ad === 'yilsonu' && <YilSonu goalId={ekran.goalId} git={git} />}
      </main>
      <DemoModu />
      <SusKutlama git={git} />
      {takvim.acik && (
        <AdventTakvimi bugun={bugun} hayal={takvim.hayal} acilan={takvim.acilan} kapakAc={takvim.kapakAc} kapat={takvim.kapat} />
      )}
      {tema === 'yilbasi' && <IsikCercevesi />}
    </div>
  )
}
