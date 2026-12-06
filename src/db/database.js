// Veritabanı: tablolar, örnek veriler ve sorgu fonksiyonları.
// App.js içindeki <SQLiteProvider onInit={veritabaniHazirla}> uygulama açılırken bunu çalıştırır.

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

// Firma başına kalkış saati (dakika cinsinden) ve fiyat farkı
const FIRMA_KALKIS = { THY: 8 * 60, PEGASUS: 13 * 60 + 30, ANADOLUJET: 19 * 60 };
const FIRMA_FIYAT_FARKI = { THY: 400, PEGASUS: 0, ANADOLUJET: 150 };

const SEFER_GUN_SAYISI = 30; // bugünden itibaren kaç günlük sefer üretilecek
const UCUS_SURESI_DK = 70;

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

export async function veritabaniHazirla(db) {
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
      UNIQUE (sefer_id, koltuk)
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

            // Her güzergâh için kalkış saatini biraz kaydır, hepsi aynı olmasın
            const kalkis = new Date(bugun);
            kalkis.setDate(bugun.getDate() + gun);
            kalkis.setMinutes(FIRMA_KALKIS[firma] + (n * 4 + v) * 10);
            const varis = new Date(kalkis.getTime() + UCUS_SURESI_DK * 60 * 1000);

            const fiyat = 1200 + FIRMA_FIYAT_FARKI[firma] + ((gun * 37 + n * 50 + v * 20) % 300);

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
    `SELECT s.*, h.ad AS firma
     FROM ucak_seferleri s
     JOIN havayolu_firmalari h ON h.id = s.havayolu_id
     WHERE s.nereden_il_id = ? AND s.nereye_il_id = ? AND s.kalkis_tarihi = ?
       AND (? IS NULL OR h.ad = ?)
     ORDER BY ${SIRALAMALAR[siralama]}`,
    neredenIlId,
    nereyeIlId,
    tarih,
    firma,
    firma
  );
}

// Seferde daha önce satılmış (dolu) koltuk kodları, ör. ['3A', '12C']
export async function doluKoltuklariGetir(db, seferId) {
  const satirlar = await db.getAllAsync('SELECT koltuk FROM rezervasyonlar WHERE sefer_id = ?', seferId);
  return satirlar.map((satir) => satir.koltuk);
}

// Sepetteki her sefer için ayrı rezervasyon satırı yazar (aynı yolcu, aynı PNR)
export async function rezervasyonlariKaydet(db, pnr, yolcu, ogeler) {
  await db.withTransactionAsync(async () => {
    for (const { sefer, koltuk } of ogeler) {
      await db.runAsync(
        `INSERT INTO rezervasyonlar (pnr, sefer_id, koltuk, ad, soyad, tc, telefon, email)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        pnr,
        sefer.id,
        koltuk,
        yolcu.ad.trim(),
        yolcu.soyad.trim(),
        yolcu.tc,
        yolcu.telefon,
        yolcu.email.trim()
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
