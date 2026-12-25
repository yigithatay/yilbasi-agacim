// Uygulamanın kapısı: giriş yapılmadıysa giriş ekranını, yapıldıysa
// içine konan ekranları (children) gösterir.
//
// Kullanımı, main.jsx içinde:  <GirisKapisi><App /></GirisKapisi>
//
// Bu kapı yalnızca görüntüyü ayarlar. Veriyi asıl koruyan şey, veritabanındaki
// Row Level Security kurallarıdır: tarayıcıdaki kodu herkes değiştirebilir.
import { useEffect, useState } from 'react'
import { oturumuDinle } from './oturum'
import GirisEkrani from './GirisEkrani'
import KodEkrani from './KodEkrani'
import YeniSifreEkrani from './YeniSifreEkrani'

export default function GirisKapisi({ children }) {
  const [durum, setDurum] = useState(null) // null: henüz bilmiyoruz

  useEffect(() => oturumuDinle(setDurum), [])

  if (!durum) {
    return <p className="p-8 text-center text-slate-600">Yükleniyor…</p>
  }

  const { kullanici, kodGerekli, sifreYenileniyor } = durum
  if (!kullanici) return <GirisEkrani />
  // Önce kod: iki faktör açıkken Supabase kod girilmeden şifre değiştirtmez.
  if (kodGerekli) return <KodEkrani />
  if (sifreYenileniyor) return <YeniSifreEkrani />

  // key: başka bir hesapla girilince ekranlar sıfırdan kurulur,
  // önceki kişinin verisi ekranda kalmaz.
  return <div key={kullanici.id} className="contents">{children}</div>
}
