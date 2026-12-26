// Uygulamanın teması tarihe göre değişir (demo modunda atlanan tarih de sayılır).
//   1 Aralık – 6 Ocak : yılbaşı   (kar, ışık zinciri, karlı çamlar)
//   Ocak – Şubat      : kış       (kar, gece mavisi)
//   Mart – Mayıs      : ilkbahar  (uçuşan çiçekler, tepeler)
//   Haziran – Ağustos : yaz       (güneş, dalgalar)
//   Eylül – Kasım     : sonbahar  (düşen yapraklar)
// Jüriye göstermek için adrese ?tema=yaz gibi eklenebilir.

export const TEMALAR = {
  yilbasi: {
    ad: 'Yılbaşı',
    arkaPlan: 'linear-gradient(180deg, #06231a 0%, #0b3d2e 45%, #0f2a44 100%)',
    parcacik: 'kar',
    manzara: 'karliCam',
    sozler: [
      'Yeni yıl, yeni bir sayfa: ilk cümleyi bugün yaz.',
      'Tamamlanan her hayal, ağacına takılan bir süs.',
      'Büyük hayaller küçük adımları sever.',
      'Bu yıl kendine verdiğin sözü tut.',
      'Yıldızı yakmak için tek bir hayal yeter.',
    ],
  },
  kis: {
    ad: 'Kış',
    arkaPlan: 'linear-gradient(180deg, #0b1b33 0%, #13294b 55%, #1d3b5c 100%)',
    parcacik: 'kar',
    manzara: 'karliCam',
    sozler: [
      'Soğuk günler, sıcak planların zamanıdır.',
      'Kar tanesi gibi: küçük ama birikince güçlü.',
      'Bugün yapılan küçük iş, baharda filizlenir.',
      'Yavaş da olsa, durmadan ilerle.',
    ],
  },
  ilkbahar: {
    ad: 'İlkbahar',
    arkaPlan: 'linear-gradient(180deg, #0d3b3a 0%, #1f5a4c 55%, #4a3358 100%)',
    parcacik: 'cicek',
    manzara: 'tepeler',
    sozler: [
      'Her şey yeniden filizleniyor, sen de başla.',
      'Bir tohum ek, sabırla sula.',
      'Bugün küçük bir adım, yarın koca bir dal.',
      'Hayallerin de mevsimi var: şimdi zamanı.',
    ],
  },
  yaz: {
    ad: 'Yaz',
    arkaPlan: 'linear-gradient(180deg, #0a3557 0%, #0e5a73 55%, #1b7f80 100%)',
    parcacik: 'isik',
    manzara: 'dalgalar',
    sozler: [
      'Uzun günler, büyük hayaller için.',
      'Güneş her gün doğuyor, sen de her gün bir adım at.',
      'Dalga dalga ilerle, kıyıya varacaksın.',
      'Tatil hayaline bir adım daha.',
    ],
  },
  sonbahar: {
    ad: 'Sonbahar',
    arkaPlan: 'linear-gradient(180deg, #2a160c 0%, #4a2414 55%, #5b1f2b 100%)',
    parcacik: 'yaprak',
    manzara: 'sonbaharAgac',
    sozler: [
      'Yapraklar düşerken yeni hedefler doğar.',
      'Hasat zamanı: emeğinin karşılığını gör.',
      'Değişim güzeldir, ağaçlara bak.',
      'Bir yaprak, bir adım. Yavaş ama emin.',
    ],
  },
}

export function temaAdi(bugunIso) {
  const zorla = new URLSearchParams(window.location.search).get('tema')
  if (zorla && TEMALAR[zorla]) return zorla
  const [, ay, gun] = bugunIso.split('-').map(Number)
  if (ay === 12 || (ay === 1 && gun <= 6)) return 'yilbasi'
  if (ay <= 2) return 'kis'
  if (ay <= 5) return 'ilkbahar'
  if (ay <= 8) return 'yaz'
  if (ay <= 11) return 'sonbahar'
  return 'kis'
}
