// 6 karakterlik rastgele PNR kodu üretir (ör. K7M2QX). Karışabilecek 0/O ve 1/I harfleri yok.
const KARAKTERLER = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export default function pnrUret() {
  let pnr = '';
  for (let i = 0; i < 6; i++) {
    pnr += KARAKTERLER[Math.floor(Math.random() * KARAKTERLER.length)];
  }
  return pnr;
}
