// Giriş, yeni şifre ve doğrulama ekranlarının ortak parçaları.
import { SIFRE_KURALLARI } from './sifre'

export function Kart({ baslik, aciklama, children }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-emerald-950 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
        <h1 className="text-2xl font-bold">{baslik}</h1>
        {aciklama && <p className="mt-1 text-slate-600">{aciklama}</p>}
        {children}
      </div>
    </main>
  )
}

export function Mesaj({ children }) {
  if (!children) return null
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
      {children}
    </p>
  )
}

// Doğrulama uygulamasındaki 6 haneli kod.
export function KodAlani({ kod, setKod }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">6 haneli kod</span>
      <input
        name="kod"
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        title="6 rakam"
        maxLength={6}
        value={kod}
        onChange={(e) => setKod(e.target.value.replace(/\D/g, ''))}
        className="mt-1 w-full rounded-lg border border-slate-400 px-3 py-2 text-center text-xl tracking-[0.4em]"
      />
    </label>
  )
}

// Şifre yazıldıkça karşılanan kurallar işaretlenir.
export function SifreKurallari({ sifre }) {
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
