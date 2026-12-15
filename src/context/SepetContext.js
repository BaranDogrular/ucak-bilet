import { createContext, useContext, useState } from 'react';
import { ogeFiyati } from '../utils/ekHizmetler';

const SepetContext = createContext();

// Sepetteki her öğe: { sefer, koltuk, bagaj, yemek } (bagaj/yemek: { ad, fiyat }). Her sefer için tek koltuk tutulur.
export function SepetProvider({ children }) {
  const [sepet, setSepet] = useState([]);

  function sepeteEkle(sefer, koltuk, bagaj, yemek) {
    // Aynı sefer zaten sepetteyse koltuğu güncellenir
    setSepet((onceki) => [...onceki.filter((oge) => oge.sefer.id !== sefer.id), { sefer, koltuk, bagaj, yemek }]);
  }

  function sepettenCikar(seferId) {
    setSepet((onceki) => onceki.filter((oge) => oge.sefer.id !== seferId));
  }

  function sepetiBosalt() {
    setSepet([]);
  }

  const toplamFiyat = sepet.reduce((toplam, oge) => toplam + ogeFiyati(oge), 0);

  return (
    <SepetContext.Provider value={{ sepet, sepeteEkle, sepettenCikar, sepetiBosalt, toplamFiyat }}>
      {children}
    </SepetContext.Provider>
  );
}

export function useSepet() {
  return useContext(SepetContext);
}
