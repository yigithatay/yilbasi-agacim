import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { ORNEK_MOD } from './lib/hayaller'

// Örnek veri modunda giriş yok; gerçek modda GirisKapisi giriş ekranını gösterir.
// lazy: örnek modda supabase.js hiç yüklenmez (anahtar yoksa hata vermesin diye).
const GirisKapisi = lazy(() => import('./giris/GirisKapisi'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {ORNEK_MOD ? (
      <App />
    ) : (
      <Suspense fallback={<p className="p-8 text-center text-white">Yükleniyor…</p>}>
        <GirisKapisi>
          <App />
        </GirisKapisi>
      </Suspense>
    )}
  </StrictMode>,
)
