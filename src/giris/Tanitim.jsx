// Siteyi ilk açanın gördüğü ekran: uygulama ne işe yarar? Buradan hesap açmaya ya da girişe geçilir.
import YilbasiAgaci from '../bilesenler/YilbasiAgaci'
import AydinlatmaDugmesi from './Aydinlatma'

// Yalnız ağacı süslü göstermek için; gerçek kayıt değil
const SUSLU = Array.from({ length: 9 }, (_, i) => ({ id: `t${i}`, title: '', steps: [{ id: `t${i}`, done_at: '2026-12-01' }], chosen_option: 'a' }))

const ADIMLAR = [
  ['💭', 'Hayalini ekle', 'Fotoğrafını koy, birkaç soruyu cevapla.'],
  ['🗺️', 'Küçük adımlarla ilerle', 'Sana uygun yolu seç, tarihli adımları tamamla.'],
  ['🎄', 'Ağacını süsle', 'Biten her hayal ağacına yeni bir süs takar.'],
  ['💌', 'Yıl sonunda aç', 'Özetin ve kendine yazdığın mektuplar seni beklesin.'],
]

export default function Tanitim({ gec }) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-8 text-white sm:py-12">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <div className="text-center md:text-left">
          <p className="font-semibold text-altin">🎄 Yılbaşı Ağacım</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">Bu yılın hayalleri ağacında süs olsun</h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-emerald-100 md:mx-0">
            Hayalini yaz, küçük adımlara bölelim. Yıl sonunda hayalinle gerçeği yan yana gör.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
            <button type="button" onClick={() => gec('kayit')} className="rounded-xl bg-red-600 px-7 py-3.5 text-lg font-bold shadow-lg hover:bg-red-700">Hayalimi ekle</button>
            <button type="button" onClick={() => gec('giris')} className="rounded-xl border-2 border-white/40 bg-emerald-950/60 px-7 py-3 text-lg font-semibold hover:bg-emerald-900">Giriş yap</button>
          </div>
        </div>
        <div inert className="mx-auto w-52 sm:w-72"><YilbasiAgaci hayaller={SUSLU} sade /></div>
      </div>
      <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ADIMLAR.map(([simge, baslik, metin]) => (
          <li key={baslik} className="rounded-2xl bg-[#1d4439] p-5 shadow-lg">
            <span className="text-3xl" aria-hidden>{simge}</span>
            <h2 className="mt-2 text-lg font-bold">{baslik}</h2>
            <p className="mt-1 text-sm text-emerald-100">{metin}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-center">
        <AydinlatmaDugmesi className="rounded-lg bg-emerald-950/80 px-4 py-2 text-sm font-medium text-white underline" />
      </p>
    </main>
  )
}
