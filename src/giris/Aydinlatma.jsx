// Aydınlatma metni: hangi bilgileri neden aldığımızı anlatır. Giriş, kayıt ve profil ekranından açılır.
import { useState } from 'react'
import Pencere from '../bilesenler/Pencere'

// Silme ve soru istekleri için proje e-postası. Boşken metindeki iletişim satırı görünmez.
const ILETISIM = ''

const BOLUMLER = [
  ['Hangi bilgileri alıyoruz?', 'İsmin, soyismin, yaşın, işin ve e-posta adresin. Uygulamayı kullandıkça hayallerin, sorulara verdiğin cevaplar, adımların, yüklediğin fotoğraflar, kendine yazdığın mektuplar ve uygulamaya uğradığın günler de kaydedilir.'],
  ['Neden alıyoruz?', 'Yalnızca uygulama çalışsın diye: hesabını açmak, sana uygun yolu hazırlamak, ağacını ve yıl özetini göstermek için. Uygulamada reklam ya da seni izleyen bir araç yok.'],
  ['Nerede duruyor?', 'Veriler Supabase adlı hizmette, site ise Vercel’de duruyor. Bu hizmetlerin sunucuları yurt dışında olabilir.'],
  ['Kim görebilir?', 'Uygulamada herkes yalnızca kendi bilgilerini görür. Fotoğrafların herkese açık değildir ve içindeki konum bilgisi yüklenmeden önce silinir. Veritabanını yöneten proje ekibi kayıtlara teknik olarak erişebilir.'],
  ['Haklarım neler?', 'Bilgilerini profilinden değiştirebilir, bir hayali silince fotoğraflarını da silebilirsin. 6698 sayılı KVKK’nın 11. maddesine göre verilerini öğrenmeyi, düzeltilmesini ve silinmesini isteyebilirsin.'],
]

export default function AydinlatmaDugmesi({ className }) {
  const [acik, setAcik] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setAcik(true)} className={className}>Bilgilerimi nasıl kullanıyorsunuz?</button>
      {acik && (
        <Pencere baslikId="aydinlatma-baslik" kapat={() => setAcik(false)}>
          <div className="text-left">
            {/* İlk odak buraya gelir, yoksa pencere en alttaki düğmeye kaymış açılır */}
            <button type="button" onClick={() => setAcik(false)} aria-label="Kapat" className="float-right -mr-2 -mt-2 rounded-lg px-3 py-1.5 text-lg hover:bg-slate-100">✕</button>
            <h2 id="aydinlatma-baslik" className="text-xl font-bold">Aydınlatma metni</h2>
            <p className="mt-2 text-sm">Yılbaşı Ağacım, bir yarışma için hazırlanmış öğrenci projesidir.</p>
            {BOLUMLER.map(([baslik, metin]) => (
              <section key={baslik} className="mt-4 text-sm">
                <h3 className="font-bold">{baslik}</h3>
                <p className="mt-1 text-slate-700">{metin}</p>
              </section>
            ))}
            {ILETISIM && <p className="mt-4 break-words text-sm">Bize ulaş: <a href={`mailto:${ILETISIM}`} className="font-semibold underline">{ILETISIM}</a></p>}
            <button type="button" onClick={() => setAcik(false)} className="mt-6 w-full rounded-xl bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800">Anladım</button>
          </div>
        </Pencere>
      )}
    </>
  )
}
