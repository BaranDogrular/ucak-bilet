import { createContext, useContext, useState } from 'react';

const SepetContext = createContext();

// Sepetteki her öğe: { sefer, koltuk }. Her sefer için tek koltuk tutulur.
export function SepetProvider({ children }) {
  const [sepet, setSepet] = useState([]);

  function sepeteEkle(sefer, koltuk) {
    // Aynı sefer zaten sepetteyse koltuğu güncellenir
    setSepet((onceki) => [...onceki.filter((oge) => oge.sefer.id !== sefer.id), { sefer, koltuk }]);
  }

  function sepettenCikar(seferId) {
    setSepet((onceki) => onceki.filter((oge) => oge.sefer.id !== seferId));
  }

  function sepetiBosalt() {
    setSepet([]);
  }

  const toplamFiyat = sepet.reduce((toplam, oge) => toplam + oge.sefer.fiyat, 0);

  return (
    <SepetContext.Provider value={{ sepet, sepeteEkle, sepettenCikar, sepetiBosalt, toplamFiyat }}>
      {children}
    </SepetContext.Provider>
  );
}

export function useSepet() {
  return useContext(SepetContext);
}
