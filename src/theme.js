import { StyleSheet } from 'react-native';

// "Gece Uçuşu" tasarımının renkleri ve ortak stilleri (bkz. CLAUDE.md → Tasarım Rehberi)

export const renkler = {
  zemin: '#0B1020',
  zeminAcik: '#2A2F6B',
  lila: '#8B9CFF',
  seftali: '#FF9F7A',
  metin: '#E8EAF6',
  metinSoluk: '#9AA3C7',
  cam: 'rgba(255,255,255,0.06)',
  camKenar: 'rgba(255,255,255,0.12)',
  hata: '#FF6B6B',
};

// Lila → şeftali geçişi (LinearGradient colors)
export const gecis = [renkler.lila, renkler.seftali];

// Yazı tipleri: App.js içinde useFonts ile yüklenir
export const yazi = {
  baslik: 'Fraunces_500Medium',
  baslikItalik: 'Fraunces_500Medium_Italic',
  ince: 'Sora_300Light',
  normal: 'Sora_400Regular',
  kalin: 'Sora_600SemiBold',
  kod: 'JetBrainsMono_700Bold',
};

export const bosluk = { xs: 4, s: 8, m: 14, l: 20, xl: 28 };
export const kose = { kucuk: 8, kart: 18, buyuk: 26, hap: 999 };

export const ortak = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: renkler.zemin },
  icerik: { padding: bosluk.l, gap: bosluk.m },
  camKart: {
    backgroundColor: renkler.cam,
    borderWidth: 1,
    borderColor: renkler.camKenar,
    borderRadius: kose.kart,
    padding: 16,
  },
  buyukBaslik: { fontFamily: yazi.baslik, fontSize: 30, lineHeight: 34, color: renkler.metin },
  baslik: { fontFamily: yazi.baslik, fontSize: 22, color: renkler.metin },
  metin: { fontFamily: yazi.ince, fontSize: 15, color: renkler.metin },
  kalin: { fontFamily: yazi.kalin, fontSize: 15, color: renkler.metin },
  etiket: { fontFamily: yazi.normal, fontSize: 12, color: renkler.metinSoluk },
  kod: { fontFamily: yazi.kalin, fontSize: 11, letterSpacing: 1.5, color: renkler.lila },
  fiyat: { fontFamily: yazi.kalin, fontSize: 16, color: renkler.seftali },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  altPanel: {
    padding: bosluk.l,
    gap: bosluk.s + 2,
    borderTopWidth: 1,
    borderColor: renkler.camKenar,
    backgroundColor: renkler.zemin,
  },
  bos: { fontFamily: yazi.ince, textAlign: 'center', marginTop: 40, fontSize: 15, color: renkler.metinSoluk },
});
