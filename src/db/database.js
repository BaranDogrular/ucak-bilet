// Veritabanı: tablolar, örnek veriler ve sorgu fonksiyonları.
// App.js içindeki <SQLiteProvider onInit={veritabaniHazirla}> uygulama açılırken bunu çalıştırır.
import { sahteDoluKoltuklar, TOPLAM_KOLTUK } from '../utils/sahteDoluluk';

const ILLER = ['İSTANBUL', 'ANKARA', 'İZMİR', 'ANTALYA'];
const FIRMALAR = ['THY', 'PEGASUS', 'ANADOLUJET'];

// İl adına göre havalimanı. İstanbul'da THY İstanbul Havalimanı'nı, diğerleri Sabiha Gökçen'i kullanır.
function havalimaniBul(il, firma) {
  if (il === 'İSTANBUL') {
    return firma === 'THY' ? 'İstanbul Havalimanı (IST)' : 'Sabiha Gökçen (SAW)';
  }
  if (il === 'ANKARA') return 'Esenboğa (ESB)';
  if (il === 'İZMİR') return 'Adnan Menderes (ADB)';
  return 'Antalya Havalimanı (AYT)';
}

// Firmaların günlük kalkış saatleri (THY 4, Pegasus 3, AnadoluJet 2 sefer).
// Güzergâha göre en fazla 30 dk kaydırılır, hepsi 06:00–23:30 arasında kalır.
const FIRMA_SAATLERI = {
  THY: ['06:15', '10:30', '15:45', '19:30'],
  PEGASUS: ['06:00', '13:10', '23:00'],
  ANADOLUJET: ['08:20', '18:40'],
};
const FIRMA_FIYAT_FARKI = { THY: 400, PEGASUS: 0, ANADOLUJET: 150 };
const FIRMA_UCUS_SURESI_DK = { THY: 65, PEGASUS: 72, ANADOLUJET: 68 };

// Veritabanı sürümü (PRAGMA user_version). Tablo yapısı veya örnek veri değişince BİR ARTIR:
// telefondaki sürüm eskiyse tablolar silinip örnek verilerle yeniden oluşturulur.
const VERITABANI_SURUMU = 3;

const SEFER_GUN_SAYISI = 30; // bugünden itibaren kaç günlük sefer üretilecek

// Kalkış saatine göre fiyat farkı: sabah erken ve gece geç ucuz, akşam pahalı
function saatFiyatFarki(saat) {
  if (saat < 8) return -300;
  if (saat < 12) return 0;
  if (saat < 17) return 150;
  if (saat < 22) return 500;
  return -250;
}

// Tarihi YYYY-MM-DD, saati HH:MM metnine çevirir (telefonun yerel saatine göre)
function ikiHane(sayi) {
  return String(sayi).padStart(2, '0');
}
export function tarihMetni(tarih) {
  return `${tarih.getFullYear()}-${ikiHane(tarih.getMonth() + 1)}-${ikiHane(tarih.getDate())}`;
}
function saatMetni(tarih) {
  return `${ikiHane(tarih.getHours())}:${ikiHane(tarih.getMinutes())}`;
}
// Şu an, 'YYYY-MM-DD HH:MM' olarak: kalkışı geçmiş seferleri elemek için
function simdiMetni() {
  const simdi = new Date();
  return `${tarihMetni(simdi)} ${saatMetni(simdi)}`;
}

// Tüm tabloları siler (yabancı anahtar sırasına göre). AUTOINCREMENT sayaçları da sıfırlanır.
async function tablolariSil(db) {
  await db.execAsync(`
    DROP TABLE IF EXISTS son_aramalar;
    DROP TABLE IF EXISTS rezervasyonlar;
    DROP TABLE IF EXISTS ucak_seferleri;
    DROP TABLE IF EXISTS havayolu_firmalari;
    DROP TABLE IF EXISTS iller;
  `);
}

// Biletlerim ekranındaki "Veritabanını sıfırla": her şeyi silip örnek verileri yeniden yükler
export async function veritabaniniSifirla(db) {
  await tablolariSil(db);
  await veritabaniHazirla(db);
}

export async function veritabaniHazirla(db) {
  // Telefondaki veritabanı koddakinden eskiyse baştan kur
  const { user_version } = await db.getFirstAsync('PRAGMA user_version');
  if (user_version < VERITABANI_SURUMU) {
    await tablolariSil(db);
    await db.execAsync(`PRAGMA user_version = ${VERITABANI_SURUMU}`); // PRAGMA'ya parametre verilemez; sabit sayı
  }

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS iller (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ad TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS havayolu_firmalari (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ad TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS ucak_seferleri (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      havayolu_id INTEGER NOT NULL REFERENCES havayolu_firmalari(id),
      nereden_il_id INTEGER NOT NULL REFERENCES iller(id),
      nereye_il_id INTEGER NOT NULL REFERENCES iller(id),
      kalkis_havalimani TEXT NOT NULL,
      varis_havalimani TEXT NOT NULL,
      kalkis_tarihi TEXT NOT NULL,
      kalkis_saati TEXT NOT NULL,
      varis_tarihi TEXT NOT NULL,
      varis_saati TEXT NOT NULL,
      fiyat REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rezervasyonlar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pnr TEXT NOT NULL,
      sefer_id INTEGER NOT NULL REFERENCES ucak_seferleri(id),
      koltuk TEXT NOT NULL,
      ad TEXT NOT NULL,
      soyad TEXT NOT NULL,
      tc TEXT NOT NULL,
      telefon TEXT NOT NULL,
      email TEXT NOT NULL,
      bagaj TEXT NOT NULL,
      yemek TEXT NOT NULL,
      UNIQUE (sefer_id, koltuk)
    );

    CREATE TABLE IF NOT EXISTS son_aramalar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nereden_il_id INTEGER NOT NULL REFERENCES iller(id),
      nereye_il_id INTEGER NOT NULL REFERENCES iller(id),
      tarih TEXT NOT NULL
    );
  `);

  // Örnek veriler sadece ilk açılışta eklenir
  const kayit = await db.getFirstAsync('SELECT COUNT(*) AS sayi FROM iller');
  if (kayit.sayi > 0) return;

  await db.withTransactionAsync(async () => {
    for (const il of ILLER) {
      await db.runAsync('INSERT INTO iller (ad) VALUES (?)', il);
    }
    for (const firma of FIRMALAR) {
      await db.runAsync('INSERT INTO havayolu_firmalari (ad) VALUES (?)', firma);
    }

    // id'ler ekleme sırasına göre 1'den başlar
    const bugun = new Date();
    bugun.setHours(0, 0, 0, 0);

    for (let gun = 0; gun < SEFER_GUN_SAYISI; gun++) {
      for (let n = 0; n < ILLER.length; n++) {
        for (let v = 0; v < ILLER.length; v++) {
          if (n === v) continue;
          for (let f = 0; f < FIRMALAR.length; f++) {
            const firma = FIRMALAR[f];

            for (const saatYazi of FIRMA_SAATLERI[firma]) {
              const [saat, dakika] = saatYazi.split(':').map(Number);

              // Her güzergâh için kalkış saatini biraz kaydır, hepsi aynı olmasın
              const kalkis = new Date(bugun);
              kalkis.setDate(bugun.getDate() + gun);
              kalkis.setMinutes(saat * 60 + dakika + ((n * 4 + v) % 4) * 10);
              const varis = new Date(kalkis.getTime() + FIRMA_UCUS_SURESI_DK[firma] * 60 * 1000);

              const fiyat =
                1200 +
                FIRMA_FIYAT_FARKI[firma] +
                saatFiyatFarki(kalkis.getHours()) +
                ((gun * 37 + n * 50 + v * 20 + saat * 13) % 300);

              await db.runAsync(
                `INSERT INTO ucak_seferleri
                  (havayolu_id, nereden_il_id, nereye_il_id, kalkis_havalimani, varis_havalimani,
                   kalkis_tarihi, kalkis_saati, varis_tarihi, varis_saati, fiyat)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                f + 1,
                n + 1,
                v + 1,
                havalimaniBul(ILLER[n], firma),
                havalimaniBul(ILLER[v], firma),
                tarihMetni(kalkis),
                saatMetni(kalkis),
                tarihMetni(varis),
                saatMetni(varis),
                fiyat
              );
            }
          }
        }
      }
    }
  });
}

export function illeriGetir(db) {
  return db.getAllAsync('SELECT id, ad FROM iller ORDER BY id');
}

// Sıralama seçenekleri. ORDER BY'a parametre verilemediği için sadece bu sabit metinler kullanılır.
export const SIRALAMALAR = {
  ucuz: 's.fiyat, s.kalkis_saati',
  erken: 's.kalkis_saati',
  kisa: `julianday(s.varis_tarihi || ' ' || s.varis_saati) - julianday(s.kalkis_tarihi || ' ' || s.kalkis_saati), s.kalkis_saati`,
};

// Seçilen güzergâh ve tarihteki seferler (firma adıyla birlikte).
// firma: 'THY' gibi firma adı ya da tümü için null
export function seferleriAra(db, neredenIlId, nereyeIlId, tarih, siralama = 'erken', firma = null) {
  return db.getAllAsync(
    `SELECT s.*, h.ad AS firma,
            (SELECT COUNT(*) FROM rezervasyonlar r WHERE r.sefer_id = s.id) AS satilan
     FROM ucak_seferleri s
     JOIN havayolu_firmalari h ON h.id = s.havayolu_id
     WHERE s.nereden_il_id = ? AND s.nereye_il_id = ? AND s.kalkis_tarihi = ?
       AND s.kalkis_tarihi || ' ' || s.kalkis_saati > ?
       AND (? IS NULL OR h.ad = ?)
     ORDER BY ${SIRALAMALAR[siralama]}`,
    neredenIlId,
    nereyeIlId,
    tarih,
    simdiMetni(),
    firma,
    firma
  );
}

// Güzergâhta iki tarih arasındaki her gün için en düşük fiyat, ör. [{ kalkis_tarihi: '2026-12-10', en_dusuk: 1250 }]
export function gunlukEnDusukFiyatlar(db, neredenIlId, nereyeIlId, baslangic, bitis) {
  return db.getAllAsync(
    `SELECT kalkis_tarihi, MIN(fiyat) AS en_dusuk
     FROM ucak_seferleri
     WHERE nereden_il_id = ? AND nereye_il_id = ? AND kalkis_tarihi BETWEEN ? AND ?
       AND kalkis_tarihi || ' ' || kalkis_saati > ?
     GROUP BY kalkis_tarihi`,
    neredenIlId,
    nereyeIlId,
    baslangic,
    bitis,
    simdiMetni()
  );
}

// Seferdeki dolu koltuk kodları, ör. ['3A', '12C']: başka yolcular (sahte) + kendi rezervasyonlarımız
export async function doluKoltuklariGetir(db, sefer) {
  const satirlar = await db.getAllAsync('SELECT koltuk FROM rezervasyonlar WHERE sefer_id = ?', sefer.id);
  return [...new Set([...sahteDoluKoltuklar(sefer), ...satirlar.map((satir) => satir.koltuk)])];
}

// Sonuçlar ekranı için kalan boş koltuk sayısı (seferleriAra'daki "satilan" ile)
export function kalanKoltuk(sefer) {
  return Math.max(0, TOPLAM_KOLTUK - sahteDoluKoltuklar(sefer).length - sefer.satilan);
}

// Sepetteki her sefer için ayrı rezervasyon satırı yazar (aynı yolcu, aynı PNR)
export async function rezervasyonlariKaydet(db, pnr, yolcu, ogeler) {
  await db.withTransactionAsync(async () => {
    for (const { sefer, koltuk, bagaj, yemek } of ogeler) {
      await db.runAsync(
        `INSERT INTO rezervasyonlar (pnr, sefer_id, koltuk, ad, soyad, tc, telefon, email, bagaj, yemek)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        pnr,
        sefer.id,
        koltuk,
        yolcu.ad.trim(),
        yolcu.soyad.trim(),
        yolcu.tc,
        yolcu.telefon,
        yolcu.email.trim(),
        bagaj.ad,
        yemek.ad
      );
    }
  });
}

// Kayıtlı tüm rezervasyonlar, sefer bilgileriyle birlikte (en yeni üstte)
export function rezervasyonlariGetir(db) {
  return db.getAllAsync(
    `SELECT r.*, h.ad AS firma, n.ad AS nereden, v.ad AS nereye,
            s.kalkis_tarihi, s.kalkis_saati, s.varis_saati, s.fiyat
     FROM rezervasyonlar r
     JOIN ucak_seferleri s ON s.id = r.sefer_id
     JOIN havayolu_firmalari h ON h.id = s.havayolu_id
     JOIN iller n ON n.id = s.nereden_il_id
     JOIN iller v ON v.id = s.nereye_il_id
     ORDER BY r.id DESC`
  );
}

// Bileti iptal eder: rezervasyon silinince koltuk o seferde tekrar boşa çıkar
export function rezervasyonuSil(db, id) {
  return db.runAsync('DELETE FROM rezervasyonlar WHERE id = ?', id);
}

// Aramayı kaydeder; aynı arama varsa öne alınır, en yeni 3 arama tutulur
export async function aramayiKaydet(db, neredenIlId, nereyeIlId, tarih) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'DELETE FROM son_aramalar WHERE nereden_il_id = ? AND nereye_il_id = ? AND tarih = ?',
      neredenIlId,
      nereyeIlId,
      tarih
    );
    await db.runAsync(
      'INSERT INTO son_aramalar (nereden_il_id, nereye_il_id, tarih) VALUES (?, ?, ?)',
      neredenIlId,
      nereyeIlId,
      tarih
    );
    await db.runAsync(
      'DELETE FROM son_aramalar WHERE id NOT IN (SELECT id FROM son_aramalar ORDER BY id DESC LIMIT 3)'
    );
  });
}

// Son 3 arama, il adlarıyla birlikte (en yeni üstte)
export function sonAramalariGetir(db) {
  return db.getAllAsync(
    `SELECT a.*, n.ad AS nereden, v.ad AS nereye
     FROM son_aramalar a
     JOIN iller n ON n.id = a.nereden_il_id
     JOIN iller v ON v.id = a.nereye_il_id
     ORDER BY a.id DESC`
  );
}
