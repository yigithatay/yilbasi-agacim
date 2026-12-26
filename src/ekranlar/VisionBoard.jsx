// Ana ekran: vision board kolajı, ağaç, hayal kartları ve yeni hayal ekleme.
import { useEffect, useRef, useState } from 'react'
import { KATEGORILER } from '../data/ornekVeri'
import { durum, fotografKontrol, hayalEkle, hayalleriGetir, hayalSil, ilerleme } from '../lib/hayaller'
import { Fotograf, Hata, IlerlemeCubugu, KATEGORI_SIMGE, KategoriEtiketi, Yukleniyor } from '../bilesenler/ortak'
import { ozetVar, ozetYili, ozetZamani } from '../lib/ozet'
import { acilabilir, mektupAcilisi, mektuplariGetir } from '../lib/mektup'
import { guzelTarih, useBugun } from '../lib/tarih'
import AhsapKutu, { KalemKagit } from '../bilesenler/AhsapKutu'
import HayalKolaji from '../bilesenler/HayalKolaji'
import YilbasiAgaci from '../bilesenler/YilbasiAgaci'
import { Zarf } from '../bilesenler/Zarf'

export default function VisionBoard({ git, mektupAtildi }) {
  const bugun = useBugun()
  const [hayaller, setHayaller] = useState(null)
  const [hata, setHata] = useState(null)
  const [formAcik, setFormAcik] = useState(false)

  async function yukle() {
    try {
      setHayaller(await hayalleriGetir())
    } catch (e) {
      setHata(e.message)
    }
  }
  useEffect(() => {
    yukle()
  }, [])

  // Kolajdan bir adım işaretlenince kartlar ve ağaç da güncellensin
  function adimDegisti(goalId, adim) {
    setHayaller((h) =>
      h.map((g) =>
        g.id === goalId ? { ...g, steps: g.steps.map((s) => (s.id === adim.id ? { ...s, ...adim } : s)) } : g,
      ),
    )
  }

  if (hata) return <div className="pt-8"><Hata mesaj={hata} /></div>
  if (!hayaller) return <Yukleniyor />

  return (
    <section className="pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Hayallerim</h1>
          <p className="mt-1 text-emerald-100">
            {hayaller.length === 0
              ? 'Bu yıl gerçekleştirmek istediğin ilk hayali ekle.'
              : 'Tamamladığın her hayal ağacına bir süs takar.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormAcik(true)}
          className="rounded-xl bg-red-600 px-5 py-3 font-semibold shadow-lg hover:bg-red-700"
        >
          + Yeni hayal
        </button>
      </div>

      {formAcik && (
        <YeniHayalFormu
          kapat={() => setFormAcik(false)}
          eklendi={(goal) => {
            setFormAcik(false)
            git('sorular', goal.id) // eklenir eklenmez sorulara geç
          }}
        />
      )}

      {ozetZamani(bugun) && ozetVar(hayaller) && (
        <button
          type="button"
          onClick={() => git('ozet')}
          className="mt-6 flex w-full items-center gap-4 rounded-2xl bg-gradient-to-r from-red-700 to-emerald-800 p-4 text-left shadow-xl hover:brightness-110"
        >
          <span className="text-4xl" aria-hidden>🎁</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">{ozetYili(bugun)} özetin hazır</span>
            <span className="block text-sm text-white/85">Adımların, serin ve gerçek olan hayallerin.</span>
          </span>
          <span className="text-xl font-bold" aria-hidden>→</span>
        </button>
      )}

      {hayaller.length > 0 && <HayalKolaji hayaller={hayaller} git={git} adimDegisti={adimDegisti} />}

      <YilbasiAgaci hayaller={hayaller} />

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {hayaller.map((g) => (
          <HayalKarti key={g.id} goal={g} git={git} silindi={() => setHayaller((h) => h.filter((x) => x.id !== g.id))} />
        ))}
        {hayaller.length === 0 && !formAcik && (
          <button
            type="button"
            onClick={() => setFormAcik(true)}
            className="flex min-h-56 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/30 text-emerald-100 hover:border-white/60"
          >
            <span className="text-4xl">🎁</span>
            <span className="mt-2 font-medium">İlk hayalini ekle</span>
          </button>
        )}
      </div>

      <MektupKutusu bugun={bugun} atildi={mektupAtildi} ac={() => git('mektuplar')} yaz={() => git('mektupyaz')} />
    </section>
  )
}

// Sayfanın en altındaki mühürlü ahşap kutu ve yanındaki kalem kâğıt. Kutu, açılacak mektup olana kadar
// (yıl sonu) açılmaz; yeni mektup kalemden yazılır.
// Mektuplar okunamazsa ana ekran bozulmasın: kutu sayısız ve mühürlü görünür.
function MektupKutusu({ bugun, atildi, ac, yaz }) {
  const yer = useRef(null)
  const [liste, setListe] = useState([])
  const [aciliyor, setAciliyor] = useState(false)
  const [deneme, setDeneme] = useState(0) // mühürlüyken kaç kez dokunuldu

  useEffect(() => {
    mektuplariGetir().then(setListe).catch(() => {})
    if (atildi) yer.current.scrollIntoView({ block: 'center' }) // yeni mektubun kutuya düştüğü görülsün
  }, [atildi])

  // Kapak kalkarken kısa bir an bekle, sonra mektuplara geç
  useEffect(() => {
    if (!aciliyor) return
    const azalt = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sayac = setTimeout(ac, azalt ? 0 : 850)
    return () => clearTimeout(sayac)
  }, [aciliyor]) // eslint-disable-line react-hooks/exhaustive-deps

  const hazir = liste.filter((m) => acilabilir(m, bugun)).length
  const acilis = guzelTarih(liste.map((m) => m.opens_on).sort()[0] ?? mektupAcilisi(bugun))
  const yazi = hazir
    ? `${hazir} mektubun açılmayı bekliyor`
    : deneme
      ? `🔒 Kutu mühürlü. ${acilis} günü açılacak.`
      : liste.length
        ? `${liste.length} mektup yıl sonunu bekliyor`
        : 'Yıl sonundaki kendine mektup yaz'

  return (
    <div ref={yer} className="mx-auto mt-16 w-full max-w-sm">
      <div className="flex items-end justify-center gap-3">
        <button
          type="button"
          onClick={() => (hazir ? setAciliyor(true) : setDeneme(deneme + 1))}
          aria-label={hazir ? 'Mektup kutusunu aç' : 'Mektup kutusu, mühürlü'}
          className="ahsap-kutu relative w-52 shrink"
        >
          {atildi && <Zarf className="kutuya-dus absolute left-1/2 top-0 w-20" />}
          <div key={deneme} className={deneme ? 'kutu-kilitli' : atildi ? 'kutu-yerlesti' : ''}>
            <AhsapKutu sayi={liste.length} hazir={hazir > 0} aciliyor={aciliyor} className="w-full" />
          </div>
        </button>
        <button type="button" onClick={yaz} className="kalem-kagit w-24 shrink-0 text-center text-sm font-semibold">
          <KalemKagit className="w-full" />
          <span className="mt-1 block">Mektup yaz</span>
        </button>
      </div>
      <p role="status" className={`mt-3 text-center text-sm font-semibold ${hazir ? 'text-altin' : 'text-emerald-100'}`}>{yazi}</p>
    </div>
  )
}

function HayalKarti({ goal, git, silindi }) {
  const [soruyor, setSoruyor] = useState(false) // "Silinsin mi?" kutusu açık mı
  const [siliniyor, setSiliniyor] = useState(false)
  const [hata, setHata] = useState(null)
  const d = durum(goal)

  async function sil() {
    setSiliniyor(true)
    setHata(null)
    try {
      await hayalSil(goal)
      window.dispatchEvent(new CustomEvent('hayal-silindi', { detail: { goal } }))
      silindi()
    } catch (e) {
      setHata(e.message)
      setSiliniyor(false)
    }
  }
  const { biten, toplam, yuzde } = ilerleme(goal)

  const eylem = {
    yeni: { metin: 'Soruları cevapla', ekran: 'sorular' },
    yolda: { metin: 'Yol haritasına git', ekran: 'yol' },
    bitti: { metin: 'Gerçek fotoğrafını ekle', ekran: 'yilsonu' },
    gerceklesti: { metin: 'Hayal ve gerçek', ekran: 'yilsonu' },
  }[d]

  return (
    <article className="kar-ust relative flex flex-col overflow-hidden rounded-2xl bg-white text-slate-900 shadow-xl">
      {soruyor && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white p-6 text-center">
          <p className="text-3xl" aria-hidden>🗑️</p>
          <p className="font-bold">“{goal.title}” silinsin mi?</p>
          <p className="text-sm text-slate-600">Adımları ve fotoğrafları da silinir. Bu geri alınamaz.</p>
          <Hata mesaj={hata} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={sil}
              disabled={siliniyor}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {siliniyor ? 'Siliniyor…' : 'Evet, sil'}
            </button>
            <button
              type="button"
              onClick={() => setSoruyor(false)}
              disabled={siliniyor}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Vazgeç
            </button>
          </div>
        </div>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => setSoruyor(true)}
          aria-label={`${goal.title} hayalini sil`}
          title="Hayali sil"
          className="absolute right-3 top-3 z-[1] flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-sm text-white hover:bg-red-600"
        >
          ✕
        </button>
        {d === 'gerceklesti' ? (
          <div className="grid h-44 grid-cols-2">
            <Fotograf url={goal.dream_photo_url} alt="Hayal" className="h-full w-full" />
            <Fotograf url={goal.real_photo_url} alt="Gerçek" className="h-full w-full" />
          </div>
        ) : (
          <Fotograf url={goal.dream_photo_url} alt={goal.title} className="h-44 w-full" />
        )}
        {(d === 'bitti' || d === 'gerceklesti') && (
          <span className="absolute left-3 top-3 rounded-full bg-altin px-2.5 py-1 text-xs font-bold text-slate-900">
            ⭐ {d === 'gerceklesti' ? 'Gerçekleşti' : 'Adımlar bitti'}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <KategoriEtiketi kategori={goal.category} />
        <h2 className="text-lg font-bold leading-snug">{goal.title}</h2>
        {d !== 'yeni' && (
          <div>
            <div className="mb-1 flex justify-between text-xs text-slate-600">
              <span>{biten} / {toplam} adım</span>
              <span>%{yuzde}</span>
            </div>
            <IlerlemeCubugu yuzde={yuzde} />
          </div>
        )}
        <button
          type="button"
          onClick={() => git(eylem.ekran, goal.id)}
          className={`mt-auto rounded-lg px-4 py-2.5 text-sm font-semibold ${
            d === 'yeni' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-emerald-900 text-white hover:bg-emerald-800'
          }`}
        >
          {eylem.metin} →
        </button>
      </div>
    </article>
  )
}

function YeniHayalFormu({ kapat, eklendi }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [fotograf, setFotograf] = useState(null)
  const [onizleme, setOnizleme] = useState(null)
  const [hata, setHata] = useState(null)
  const [bekliyor, setBekliyor] = useState(false)

  function fotoSec(e) {
    const dosya = e.target.files?.[0] ?? null
    const sorun = fotografKontrol(dosya)
    setHata(sorun)
    if (sorun) {
      e.target.value = ''
      return
    }
    setFotograf(dosya)
    setOnizleme(dosya ? URL.createObjectURL(dosya) : null)
  }

  async function gonder(e) {
    e.preventDefault()
    if (!category) return setHata('Bir kategori seç.')
    setBekliyor(true)
    setHata(null)
    try {
      eklendi(await hayalEkle({ title: title.trim(), category, fotograf }))
    } catch (err) {
      setHata(err.message)
      setBekliyor(false)
    }
  }

  return (
    <form onSubmit={gonder} className="mt-6 rounded-2xl bg-white p-5 text-slate-900 shadow-xl">
      <h2 className="text-xl font-bold">Yeni hayal</h2>

      <label className="mt-4 block">
        <span className="text-sm font-medium">Hayalin ne?</span>
        <input
          required
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Örn. Japonya'ya gitmek"
          className="mt-1 w-full rounded-lg border border-slate-400 px-3 py-2 text-base"
        />
      </label>

      <fieldset className="mt-4">
        <legend className="text-sm font-medium">Kategori</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(KATEGORILER).map(([anahtar, ad]) => (
            <label
              key={anahtar}
              className={`cursor-pointer rounded-xl border-2 p-3 text-center text-sm font-medium transition ${
                category === anahtar ? 'border-red-600 bg-red-50' : 'border-slate-200 hover:border-slate-400'
              }`}
            >
              <input
                type="radio"
                name="kategori"
                value={anahtar}
                checked={category === anahtar}
                onChange={() => setCategory(anahtar)}
                className="sr-only"
              />
              <span className="block text-2xl" aria-hidden>{KATEGORI_SIMGE[anahtar]}</span>
              {ad}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-4 block">
        <span className="text-sm font-medium">Hayal fotoğrafı (isteğe bağlı)</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={fotoSec}
          className="mt-1 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-900 file:px-3 file:py-2 file:text-white"
        />
        <span className="mt-1 block text-xs text-slate-500">JPG, PNG veya WebP · en çok 25 MB</span>
      </label>
      {onizleme && <img src={onizleme} alt="Seçilen fotoğraf" className="mt-3 h-32 rounded-lg object-cover" />}

      <div className="mt-4"><Hata mesaj={hata} /></div>

      <div className="mt-4 flex gap-3">
        <button
          type="submit"
          disabled={bekliyor}
          className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {bekliyor ? 'Ekleniyor…' : 'Ekle ve sorulara geç'}
        </button>
        <button type="button" onClick={kapat} className="rounded-lg px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-100">
          Vazgeç
        </button>
      </div>
    </form>
  )
}
