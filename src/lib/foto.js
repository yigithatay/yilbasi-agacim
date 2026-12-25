// Fotoğrafı yüklemeden önce tarayıcıda yeniden çizip JPG yapar. Faydaları:
// 1) Fotoğrafın içindeki gizli bilgiler (çekildiği konum, cihaz, tarih) silinir.
// 2) Büyük telefon fotoğrafı küçülür: deponun 5 MB sınırına takılmaz, hızlı yüklenir.
// 3) Adı .jpg olan ama aslında resim olmayan dosya burada elenir.
const EN_UZUN_KENAR = 1600 // piksel

export async function fotografHazirla(dosya) {
  const gecici = URL.createObjectURL(dosya)
  try {
    const resim = new Image()
    resim.src = gecici
    try {
      await resim.decode()
    } catch {
      throw new Error('Bu fotoğraf açılamadı. Başka bir fotoğraf dene.')
    }

    const oran = Math.min(1, EN_UZUN_KENAR / Math.max(resim.naturalWidth, resim.naturalHeight))
    const tuval = document.createElement('canvas')
    tuval.width = Math.max(1, Math.round(resim.naturalWidth * oran))
    tuval.height = Math.max(1, Math.round(resim.naturalHeight * oran))
    const kalem = tuval.getContext('2d')
    kalem.fillStyle = '#fff' // JPG saydamlık bilmez, saydam yerler siyah çıkmasın
    kalem.fillRect(0, 0, tuval.width, tuval.height)
    kalem.drawImage(resim, 0, 0, tuval.width, tuval.height)

    const jpg = await new Promise((bitti) => tuval.toBlob(bitti, 'image/jpeg', 0.85))
    if (!jpg) throw new Error('Bu fotoğraf işlenemedi. Başka bir fotoğraf dene.')
    return jpg
  } finally {
    URL.revokeObjectURL(gecici)
  }
}
