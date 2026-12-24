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

export default function GirisKapisi({ children }) {
  // undefined: henüz bilmiyoruz, null: giriş yok, dolu: giriş var
  const [kullanici, setKullanici] = useState(undefined)

  useEffect(() => oturumuDinle(setKullanici), [])

  if (kullanici === undefined) {
    return <p className="p-8 text-center text-slate-600">Yükleniyor…</p>
  }
  if (kullanici === null) return <GirisEkrani />

  // key: başka bir hesapla girilince ekranlar sıfırdan kurulur,
  // önceki kişinin verisi ekranda kalmaz.
  return <div key={kullanici.id} className="contents">{children}</div>
}
