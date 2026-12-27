// Soru sihirbazı: önce 4 ortak soru, sonra kategoriye özel 2 soru (her ekranda bir soru),
// en sonda cevaplara göre 3 yol kartı. Seçilen yol adımlara dönüşür.
import { useEffect, useState } from 'react'
import SORULAR from '../data/sorular.json'
import { hayalGetir, yolSec } from '../lib/hayaller'
import { adimlariUret } from '../lib/adimUretici'
import { hassasMi, ozelYol } from '../lib/hayalBul'
import { YAPAY_ZEKA_YOLU } from '../lib/yapayZekaYolu'
import { gunEkle, guzelTarih, isoGun } from '../lib/tarih'
import YapayZekaKarti from '../bilesenler/YapayZekaKarti'
import { GeriButonu, Hata, KategoriEtiketi, Yukleniyor } from '../bilesenler/ortak'

export default function SoruSihirbazi({ goalId, git }) {
  const [goal, setGoal] = useState(null)
  const [cevaplar, setCevaplar] = useState({})
  const [sira, setSira] = useState(0) // kaçıncı sorudayız; sorular bitince yol seçimi
  const [hata, setHata] = useState(null)

  useEffect(() => {
    hayalGetir(goalId)
      .then((g) => {
        setGoal(g)
        setCevaplar(g?.answers ?? {})
      })
      .catch((e) => setHata(e.message))
  }, [goalId])

  if (hata) return <div className="pt-8"><Hata mesaj={hata} /></div>
  if (!goal) return <Yukleniyor />

  const hassas = hassasMi(goal.title)
  if (hassas) return <HassasKart tur={hassas} git={git} />

  const kategori = SORULAR.kategoriler[goal.category]
  // Hayalin adına, türüne ya da fiiline uyan yol en başta, kategorinin hazır 3 yolu altında.
  const yollar = [ozelYol(goal.title, goal.category), ...kategori.yollar]
  const sorular = [...SORULAR.ortak, ...kategori.sorular]
  const yolSecimi = sira >= sorular.length

  return (
    <section className="mx-auto max-w-2xl pt-8">
      <KategoriEtiketi kategori={goal.category} />
      <h1 className="mt-2 text-2xl font-bold">{goal.title}</h1>

      {/* İlerleme noktaları: sorular + yol seçimi */}
      <ol className="mt-5 flex gap-1.5" aria-label="İlerleme">
        {[...sorular, null].map((_, i) => (
          <li
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i < sira ? 'bg-red-500' : i === sira ? 'bg-white' : 'bg-white/20'}`}
          />
        ))}
      </ol>

      {yolSecimi ? (
        <YolSecimi goal={goal} cevaplar={cevaplar} sorular={sorular} yollar={yollar} geri={() => setSira(sira - 1)} git={git} />
      ) : (
        <SoruKarti
          key={sorular[sira].anahtar}
          soru={sorular[sira]}
          no={sira + 1}
          toplam={sorular.length}
          deger={cevaplar[sorular[sira].anahtar]}
          ileri={(deger) => {
            setCevaplar({ ...cevaplar, [sorular[sira].anahtar]: deger })
            setSira(sira + 1)
          }}
          geri={sira > 0 ? () => setSira(sira - 1) : null}
        />
      )}

      <GeriButonu onClick={() => git('board')} />
    </section>
  )
}

// Adımlara bölünmemesi gereken başlıklarda soru sormak yerine bunu gösteririz.
function HassasKart({ tur, git }) {
  return (
    <section className="mx-auto max-w-2xl pt-8">
      <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
        {tur === 'destek' ? (
          <>
            <h1 className="text-xl font-bold">Bunu tek başına taşımak zorunda değilsin</h1>
            <p className="mt-3">
              Yazdığın şey bizim için bir hedeften çok daha önemli. Zor bir dönemden geçiyorsan lütfen şimdi güvendiğin
              birine haber ver ve yanında kalmasını iste.
            </p>
            <p className="mt-3">
              Kendine zarar verebileceğini düşünüyorsan hemen <a href="tel:112" className="font-bold text-red-700 underline">112</a>’yi
              ara ya da en yakın acil servise git.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold">Bu başlık için yol hazırlayamıyoruz</h1>
            <p className="mt-3">Sana ve başkalarına iyi gelecek başka bir hayalle devam edelim.</p>
          </>
        )}
      </div>
      <GeriButonu onClick={() => git('board')} />
    </section>
  )
}

function SoruKarti({ soru, no, toplam, deger, ileri, geri }) {
  const [v, setV] = useState(deger ?? (soru.tip === 'sayi' && soru.en_cok ? 3 : ''))
  const [hata, setHata] = useState(null)

  function gonder(e) {
    e?.preventDefault()
    if (v === '' || v === null || v === undefined) return setHata('Devam etmek için bir cevap ver.')
    if (soru.tip === 'tarih' && v <= isoGun()) return setHata('İleri bir tarih seç.')
    ileri(soru.tip === 'sayi' ? Number(v) : v)
  }

  // Seçenekli sorularda tıklayınca seçilir, "Devam" ile geçilir.
  const hemenSec = (deger) => {
    setV(deger)
    setHata(null)
  }

  return (
    <form onSubmit={gonder} className="mt-6 rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
      <p className="text-sm font-medium text-red-700">Soru {no} / {toplam}</p>
      <h2 className="mt-1 text-xl font-bold">{soru.soru}</h2>
      {soru.ipucu && <p className="mt-1 text-sm text-slate-600">{soru.ipucu}</p>}

      <div className="mt-5">
        {soru.tip === 'metin' && (
          <textarea
            autoFocus
            rows={3}
            maxLength={300}
            value={v}
            onChange={(e) => setV(e.target.value)}
            className="w-full rounded-lg border border-slate-400 px-3 py-2 text-base"
          />
        )}

        {soru.tip === 'tarih' && (
          <div>
            <input
              type="date"
              min={gunEkle(isoGun(), 1)}
              value={v}
              onChange={(e) => setV(e.target.value)}
              className="rounded-lg border border-slate-400 px-3 py-2 text-base"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                ['1 ay', 30],
                ['3 ay', 90],
                ['6 ay', 182],
                ['2027 sonu', null],
              ].map(([ad, gun]) => {
                const t = gun ? gunEkle(isoGun(), gun) : '2027-12-31'
                return (
                  <button
                    key={ad}
                    type="button"
                    onClick={() => setV(t)}
                    className={`rounded-full border px-3 py-1 text-sm ${v === t ? 'border-red-600 bg-red-50' : 'border-slate-300'}`}
                  >
                    {ad}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {soru.tip === 'sayi' && soru.en_cok === 7 && (
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => hemenSec(n)}
                className={`h-12 w-12 rounded-xl border-2 text-lg font-bold ${
                  Number(v) === n ? 'border-red-600 bg-red-50' : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        )}

        {soru.tip === 'sayi' && soru.en_cok !== 7 && (
          <input
            autoFocus
            type="number"
            inputMode="numeric"
            min={soru.en_az}
            value={v}
            onChange={(e) => setV(e.target.value)}
            className="w-48 rounded-lg border border-slate-400 px-3 py-2 text-base"
          />
        )}

        {soru.tip === 'evethayir' && (
          <div className="grid grid-cols-2 gap-3">
            {[
              [true, 'Evet'],
              [false, 'Hayır'],
            ].map(([deger, ad]) => (
              <SecimDugmesi key={ad} secili={v === deger} onClick={() => hemenSec(deger)}>
                {ad}
              </SecimDugmesi>
            ))}
          </div>
        )}

        {soru.tip === 'secim' && (
          <div className="grid gap-3 sm:grid-cols-2">
            {soru.secenekler.map((s) => (
              <SecimDugmesi key={s.deger} secili={v === s.deger} onClick={() => hemenSec(s.deger)}>
                {s.etiket}
              </SecimDugmesi>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4"><Hata mesaj={hata} /></div>

      <div className="mt-5 flex items-center justify-between">
        {geri ? (
          <button type="button" onClick={geri} className="rounded-lg px-4 py-2 font-medium text-slate-700 hover:bg-slate-100">
            ← Geri
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700">
          {no === toplam ? 'Yolları göster →' : 'Devam →'}
        </button>
      </div>
    </form>
  )
}

function SecimDugmesi({ secili, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border-2 px-4 py-3 text-left font-medium transition ${
        secili ? 'border-red-600 bg-red-50' : 'border-slate-200 hover:border-slate-400'
      }`}
    >
      {children}
    </button>
  )
}

// Seçeneğin "uygunsa" koşullarının hepsi cevaplarla tutuyorsa öneririz.
function uygunMu(yol, cevaplar) {
  if (!yol.uygunsa) return false
  return Object.entries(yol.uygunsa).every(([k, d]) => cevaplar[k] === d)
}

function YolSecimi({ goal, cevaplar, sorular, yollar, geri, git }) {
  const [secilen, setSecilen] = useState(goal.chosen_option)
  const [yzAdimlar, setYzAdimlar] = useState(null) // kullanıcının kendi yapay zekâsından gelen adımlar
  const [acik, setAcik] = useState(null) // adımları görünen kart
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState(null)

  // Her yolun adımları cevaplara göre üretilir (süre × haftada kaç gün)
  const uretilen = Object.fromEntries(yollar.map((y) => [y.id, adimlariUret(y.plan, cevaplar)]))
  if (yzAdimlar) uretilen[YAPAY_ZEKA_YOLU] = yzAdimlar

  async function onayla() {
    setBekliyor(true)
    setHata(null)
    try {
      await yolSec(goal, cevaplar, secilen, uretilen[secilen])
      git('yol', goal.id)
    } catch (e) {
      setHata(e.message)
      setBekliyor(false)
    }
  }

  return (
    <div className="mt-6">
      <h2 className="text-xl font-bold">Sana {yollar.length} yol hazırladık</h2>
      <p className="mt-1 text-emerald-100">
        Adımlar {cevaplar.ne_zaman ? `${guzelTarih(cevaplar.ne_zaman)} tarihine kadar` : '3 ay boyunca'}, haftada{' '}
        {cevaplar.haftada_gun} gün çalışacağın şekilde küçük parçalara bölündü.
      </p>
      {goal.chosen_option && (
        <p className="mt-2 rounded-lg bg-altin/20 px-3 py-2 text-sm text-altin">
          Bu hayalin zaten bir yolu var. Yeni yol seçersen eski adımlar silinir.
        </p>
      )}

      <div className="mt-5 grid gap-4">
        {yollar.map((yol) => {
          const sec = secilen === yol.id
          return (
            <div
              key={yol.id}
              className={`rounded-2xl border-4 bg-white p-5 text-slate-900 shadow-lg transition ${
                sec ? 'border-red-600' : 'border-transparent'
              }`}
            >
              <button type="button" onClick={() => setSecilen(yol.id)} className="w-full text-left">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">{yol.baslik}</h3>
                    <p className="text-slate-600">{yol.aciklama}</p>
                  </div>
                  {(yol.etiket || uygunMu(yol, cevaplar)) && (
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">
                      {yol.etiket ?? 'Sana uygun'}
                    </span>
                  )}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setAcik(acik === yol.id ? null : yol.id)}
                className="mt-3 text-sm font-medium text-emerald-800 underline"
              >
                {acik === yol.id ? 'Adımları gizle' : `${uretilen[yol.id].length} küçük adımı gör`}
              </button>
              {acik === yol.id && (
                <ol className="mt-2 max-h-64 space-y-1 overflow-y-auto pr-2 text-sm text-slate-700">
                  {uretilen[yol.id].map((a, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="w-20 shrink-0 text-xs leading-5 text-slate-500">{guzelTarih(a.due_date).replace(/ \d{4}$/, '')}</span>
                      <span>{a.title}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )
        })}
        <YapayZekaKarti
          goal={goal}
          sorular={sorular}
          cevaplar={cevaplar}
          adimlar={yzAdimlar}
          setAdimlar={setYzAdimlar}
          secili={secilen === YAPAY_ZEKA_YOLU}
          sec={() => setSecilen(YAPAY_ZEKA_YOLU)}
        />
      </div>

      <div className="mt-4"><Hata mesaj={hata} /></div>

      <div className="mt-5 flex items-center justify-between">
        <button type="button" onClick={geri} className="rounded-lg px-4 py-2 font-medium text-emerald-100 hover:bg-white/10">
          ← Geri
        </button>
        <button
          type="button"
          disabled={!uretilen[secilen] || bekliyor}
          onClick={onayla}
          className="rounded-xl bg-red-600 px-6 py-3 font-semibold shadow-lg hover:bg-red-700 disabled:opacity-50"
        >
          {bekliyor ? 'Hazırlanıyor…' : 'Bu yolu seç →'}
        </button>
      </div>
    </div>
  )
}
