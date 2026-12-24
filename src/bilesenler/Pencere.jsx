// Ekranın ortasında açılan pencere (pop-up). Tarayıcının kendi <dialog> öğesi:
// Esc ile kapanır, arkadaki sayfaya tıklanmasını engeller.
import { useEffect, useRef } from 'react'

export default function Pencere({ baslikId, kapat, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    d.showModal()
    return () => d.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={baslikId}
      onCancel={(e) => {
        e.preventDefault() // kapanmayı React'e bırak
        kapat()
      }}
      onClick={(e) => e.target === ref.current && kapat()} // pencerenin dışına tıklama
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white text-slate-900 shadow-2xl backdrop:bg-black/60"
    >
      <div className="p-6">{children}</div>
    </dialog>
  )
}
