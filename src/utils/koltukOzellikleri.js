export const HARFLER = ['A', 'B', 'C', 'D', 'E', 'F'];
export const SIRA_SAYISI = 20;

// Koltuk kodundan (ör. '12C') koltuğun özelliklerini çıkarır
export function koltukOzellikleri(kod) {
  const sira = parseInt(kod, 10);
  const harf = kod.slice(-1);

  let konum = 'orta';
  if (harf === 'A' || harf === 'F') konum = 'pencere';
  if (harf === 'C' || harf === 'D') konum = 'koridor';

  return {
    sira,
    harf,
    konum,
    solTaraf: ['A', 'B', 'C'].includes(harf),
    acilCikis: sira === 9 || sira === 10,
    kanatUstu: sira >= 8 && sira <= 12,
    tuvaleteYakin: sira >= 19,
  };
}
