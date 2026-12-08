// Başka yolcuların aldığı (sahte) dolu koltuklar.
// Veritabanına yazılmaz; sefer id'sinden hesaplandığı için her açılışta aynı koltuklar çıkar.
import { HARFLER, SIRA_SAYISI } from './koltukOzellikleri';

export const TOPLAM_KOLTUK = SIRA_SAYISI * HARFLER.length;

// Aynı tohumla hep aynı sırayı veren basit rastgele sayı üreteci (0–1 arası)
function rastgeleUretec(tohum) {
  let t = tohum * 2654435761;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Doluluk oranı: çoğu sefer %40-70, akşam daha dolu, bazıları %90+ (birkaçı tamamen dolu)
function dolulukOrani(sefer, rastgele) {
  const saat = Number(sefer.kalkis_saati.slice(0, 2));
  const zar = rastgele();
  if (zar < 0.03) return 1;
  if (zar < 0.12) return 0.9 + rastgele() * 0.1;
  const aksam = saat >= 17 && saat < 22 ? 0.15 : 0;
  return 0.4 + rastgele() * 0.3 + aksam;
}

export function sahteDoluKoltuklar(sefer) {
  const rastgele = rastgeleUretec(sefer.id);
  const adet = Math.round(TOPLAM_KOLTUK * dolulukOrani(sefer, rastgele));

  // Tüm koltukları karıştır (Fisher-Yates), ilk "adet" tanesini al
  const koltuklar = [];
  for (let sira = 1; sira <= SIRA_SAYISI; sira++) {
    for (const harf of HARFLER) koltuklar.push(`${sira}${harf}`);
  }
  for (let i = koltuklar.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [koltuklar[i], koltuklar[j]] = [koltuklar[j], koltuklar[i]];
  }
  return koltuklar.slice(0, adet);
}
