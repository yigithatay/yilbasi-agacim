// Çıkış düğmesi. Üst menüye konabilir: <CikisButonu className="..." />
import { cikisYap } from './oturum'

export default function CikisButonu({ className = 'px-3 py-2 text-sm font-medium underline' }) {
  async function cik() {
    const hata = await cikisYap()
    if (hata) alert(hata)
  }

  return (
    <button type="button" onClick={cik} className={className}>
      Çıkış yap
    </button>
  )
}
