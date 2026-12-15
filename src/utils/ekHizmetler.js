// İsteğe bağlı ek hizmetler. Her seçeneğin ilki "Yok" (ücretsiz).
export const BAGAJ_SECENEKLERI = [
  { ad: 'Yok', fiyat: 0 },
  { ad: '+15 kg', fiyat: 350 },
  { ad: '+20 kg', fiyat: 450 },
];

export const YEMEK_SECENEKLERI = [
  { ad: 'Yok', fiyat: 0 },
  { ad: 'Sandviç menü', fiyat: 180 },
  { ad: 'Sıcak yemek', fiyat: 280 },
];

// Sepet öğesinin toplam fiyatı: bilet + bagaj + yemek. oge: { sefer, koltuk, bagaj, yemek }
export function ogeFiyati(oge) {
  return oge.sefer.fiyat + oge.bagaj.fiyat + oge.yemek.fiyat;
}

// "+20 kg bagaj · Sıcak yemek" gibi kısa metin; ek hizmet yoksa boş metin.
// bagajAd / yemekAd: seçeneğin adı ('Yok', '+15 kg', 'Sandviç menü' ...)
export function ekHizmetMetni(bagajAd, yemekAd) {
  const parcalar = [];
  if (bagajAd !== 'Yok') parcalar.push(`${bagajAd} bagaj`);
  if (yemekAd !== 'Yok') parcalar.push(yemekAd);
  return parcalar.join(' · ');
}
