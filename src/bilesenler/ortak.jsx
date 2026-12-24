// Ekranlarda tekrar eden küçük parçalar.
import { KATEGORILER } from '../data/ornekVeri'

export const KATEGORI_SIMGE = { spor: '🏃', egitim: '📚', para: '💰', seyahat: '✈️' }

export function KategoriEtiketi({ kategori }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-900">
      <span aria-hidden>{KATEGORI_SIMGE[kategori]}</span> {KATEGORILER[kategori]}
    </span>
  )
}

export function Fotograf({ url, alt, className = '' }) {
  if (!url) {
    return (
      <div className={`flex items-center justify-center bg-emerald-800 text-4xl ${className}`} aria-hidden>
        ✨
      </div>
    )
  }
  return <img src={url} alt={alt} className={`object-cover ${className}`} />
}

export function IlerlemeCubugu({ yuzde }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-black/10" role="progressbar" aria-valuenow={yuzde} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-red-600 transition-all duration-500" style={{ width: `${yuzde}%` }} />
    </div>
  )
}

export function Hata({ mesaj }) {
  if (!mesaj) return null
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
      {mesaj}
    </p>
  )
}

export function Yukleniyor() {
  return <p className="py-16 text-center text-emerald-100">Yükleniyor…</p>
}

export function GeriButonu({ onClick, children = '← Hayallerim' }) {
  return (
    <button type="button" onClick={onClick} className="mt-6 text-sm font-medium text-emerald-200 hover:text-white">
      {children}
    </button>
  )
}
