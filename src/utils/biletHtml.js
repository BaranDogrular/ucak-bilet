import { ogeFiyati } from './ekHizmetler';

// expo-print ile yazdırılan / PDF'e çevrilen bilet şablonu.
// ogeler: [{ sefer, koltuk, bagaj, yemek }], yolcu: { ad, soyad, tc, telefon, email }
export default function biletHtml(pnr, yolcu, ogeler) {
  const seferler = ogeler
    .map(
      (oge) => {
      const { sefer, koltuk, bagaj, yemek } = oge;
      return `
      <div class="sefer">
        <h3>${sefer.firma} — ${sefer.kalkis_tarihi}</h3>
        <p><b>Kalkış:</b> ${sefer.kalkis_havalimani} ${sefer.kalkis_saati}</p>
        <p><b>Varış:</b> ${sefer.varis_havalimani} ${sefer.varis_tarihi} ${sefer.varis_saati}</p>
        <p><b>Koltuk:</b> ${koltuk} &nbsp; <b>Bilet:</b> ${sefer.fiyat} TL</p>
        <p><b>Ek bagaj:</b> ${bagaj.ad}${bagaj.fiyat ? ` (${bagaj.fiyat} TL)` : ''} &nbsp; <b>Yemek:</b> ${yemek.ad}${yemek.fiyat ? ` (${yemek.fiyat} TL)` : ''}</p>
        <p><b>Fiyat:</b> ${ogeFiyati(oge)} TL</p>
      </div>`;
    })
    .join('');

  const toplam = ogeler.reduce((t, oge) => t + ogeFiyati(oge), 0);

  return `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: sans-serif; padding: 24px; }
          h1 { color: #c8102e; }
          .pnr { font-size: 22px; letter-spacing: 3px; }
          .sefer { border: 1px solid #ccc; border-radius: 8px; padding: 12px; margin-bottom: 12px; }
          p { margin: 4px 0; }
        </style>
      </head>
      <body>
        <h1>Uçak Bileti</h1>
        <p class="pnr"><b>PNR:</b> ${pnr}</p>
        <p><b>Yolcu:</b> ${yolcu.ad} ${yolcu.soyad}</p>
        <p><b>TC:</b> ${yolcu.tc} &nbsp; <b>Telefon:</b> ${yolcu.telefon}</p>
        <p><b>E-posta:</b> ${yolcu.email}</p>
        <hr />
        ${seferler}
        <h3>Toplam: ${toplam} TL</h3>
      </body>
    </html>`;
}
