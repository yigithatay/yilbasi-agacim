// Demo modu: jüriye seriyi ve yıl sonunu bekletmeden göstermek için tarihi ileri alır.
// Atlanan günler veritabanına giriş olarak yazılmaz; "Bugüne dön" ya da sayfayı yenilemek geri alır.
import { useEffect, useState } from 'react'
import { demoGunleriEkle, demoGunleriSil } from '../lib/seri'
import { demoGunSayisi, gunEkle, gunFarki, gunKaydir, gunSifirla, guzelTarih, useBugun } from '../lib/tarih'

// Bir sonraki 31 Aralık. Aralık ayındaysak gelecek yılınki, çünkü hayaller yeni yıl için.
function yilSonu(bugun) {
  const [yil, ay] = bugun.split('-').map(Number)
  return `${ay === 12 ? yil + 1 : yil}-12-31`
}

function buguneDon() {
  demoGunleriSil()
  gunSifirla()
}

export default function DemoModu() {
  const bugun = useBugun()
  const [acik, setAcik] = useState(false)
  const demoda = demoGunSayisi() > 0
  const hedef = yilSonu(bugun)

  // Çıkış yapılınca demo da biter, sonraki kişi gerçek günden başlar.
  useEffect(() => buguneDon, [])

  function yilSonunaAtla() {
    // Aradaki her gün uğranmış sayılır; yoksa yıl sonu "serin koptu" uyarısıyla açılırdı.
    const fark = gunFarki(bugun, hedef)
    demoGunleriEkle(Array.from({ length: fark - 1 }, (_, i) => gunEkle(bugun, i + 1)))
    gunKaydir(fark)
  }

  if (!acik) {
    return (
      <button
        type="button"
        onClick={() => setAcik(true)}
        className={`fixed bottom-4 left-4 z-20 rounded-full px-4 py-2 text-sm font-semibold shadow-lg ${
          demoda ? 'bg-altin text-slate-900' : 'bg-slate-900 text-white ring-2 ring-altin hover:bg-slate-800'
        }`}
      >
        ⏩ Demo{demoda && `: ${guzelTarih(bugun)}`}
      </button>
    )
  }

  const dugme = 'w-full rounded-lg bg-emerald-900 px-3 py-2 text-left text-sm font-semibold text-white hover:bg-emerald-800'
  return (
    <aside aria-label="Demo modu" className="fixed bottom-4 left-4 z-20 w-64 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">⏩ Demo modu</h2>
        <button type="button" onClick={() => setAcik(false)} aria-label="Demo panelini kapat" className="rounded-lg px-2 py-1 hover:bg-slate-100">✕</button>
      </div>
      <p className="mt-1 text-sm">
        Uygulamanın tarihi: <strong>{guzelTarih(bugun)}</strong>
      </p>
      <div className="mt-3 space-y-2">
        <button type="button" onClick={() => gunKaydir(1)} className={dugme}>Ertesi gün (seri büyür)</button>
        <button type="button" onClick={() => gunKaydir(2)} className={dugme}>2 gün atla (seri kopar)</button>
        <button type="button" onClick={yilSonunaAtla} disabled={demoda && bugun.endsWith('-12-31')} className={`${dugme} disabled:opacity-40`}>Yıl sonuna atla ({hedef.slice(0, 4)})</button>
        {demoda && (
          <button type="button" onClick={buguneDon} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">
            Bugüne dön
          </button>
        )}
      </div>
    </aside>
  )
}
