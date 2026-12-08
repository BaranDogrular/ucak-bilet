import { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { gunlukEnDusukFiyatlar, seferleriAra, tarihMetni } from '../db/database';
import SeferKarti from '../components/SeferKarti';
import { bosluk, kose, ortak, renkler, yazi } from '../theme';

const SIRALAMA_SECENEKLERI = [
  { deger: 'ucuz', etiket: 'En ucuz' },
  { deger: 'erken', etiket: 'En erken kalkış' },
  { deger: 'kisa', etiket: 'En kısa süre' },
];

// deger: veritabanındaki firma adı (null = tümü)
const FIRMA_SECENEKLERI = [
  { deger: null, etiket: 'Tümü' },
  { deger: 'THY', etiket: 'THY' },
  { deger: 'PEGASUS', etiket: 'Pegasus' },
  { deger: 'ANADOLUJET', etiket: 'AnadoluJet' },
];

// Yatay kaydırılabilir hap şeklinde seçenek satırı
function SecenekSatiri({ secenekler, secili, onSec }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.satir}>
      {secenekler.map((s) => {
        const aktif = s.deger === secili;
        return (
          <Pressable key={s.etiket} onPress={() => onSec(s.deger)} style={[styles.hap, aktif && styles.hapAktif]}>
            <Text style={[styles.hapYazi, aktif && styles.hapYaziAktif]}>{s.etiket}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

// 'YYYY-MM-DD' tarihinin 3 gün öncesinden 3 gün sonrasına kadar 7 günü Date olarak döndürür
function yediGun(tarih) {
  const [yil, ay, gun] = tarih.split('-').map(Number);
  return [-3, -2, -1, 0, 1, 2, 3].map((fark) => new Date(yil, ay - 1, gun + fark));
}

// Üstteki yatay fiyat şeridi: her gün için en düşük fiyat, seçili gün ve en ucuz gün işaretli
function FiyatSeridi({ gunler, fiyatlar, secili, onSec }) {
  const enUcuz = Math.min(...Object.values(fiyatlar));
  const bugun = tarihMetni(new Date());
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.satir}>
      {gunler.map((gun) => {
        const metin = tarihMetni(gun);
        const fiyat = fiyatlar[metin];
        const aktif = metin === secili;
        const enUcuzMu = fiyat === enUcuz;
        const gecmis = metin < bugun;
        return (
          <Pressable
            key={metin}
            disabled={gecmis}
            onPress={() => onSec(metin)}
            style={[styles.gun, aktif && styles.gunAktif, gecmis && styles.gunGecmis]}
          >
            <Text style={styles.gunEtiket}>{enUcuzMu ? 'EN UCUZ' : ' '}</Text>
            <Text style={[styles.gunAdi, aktif && styles.gunYaziAktif]}>
              {GUNLER[gun.getDay()]} {gun.getDate()} {AYLAR[gun.getMonth()]}
            </Text>
            <Text style={[styles.gunFiyat, (aktif || enUcuzMu) && styles.gunYaziAktif]}>
              {fiyat ? `${fiyat} ₺` : '—'}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export default function SonuclarScreen({ navigation, route }) {
  const db = useSQLiteContext();
  const { neredenId, nereyeId, tarih } = route.params;
  const [seferler, setSeferler] = useState([]);
  const [siralama, setSiralama] = useState('erken');
  const [firma, setFirma] = useState(null);
  const [seciliTarih, setSeciliTarih] = useState(tarih);
  const [fiyatlar, setFiyatlar] = useState({}); // { 'YYYY-MM-DD': en düşük fiyat }
  const gunler = yediGun(tarih);

  // Fiyat şeridi: 7 günün en düşük fiyatları bir kez hesaplanır
  useEffect(() => {
    gunlukEnDusukFiyatlar(db, neredenId, nereyeId, tarihMetni(gunler[0]), tarihMetni(gunler[6])).then((satirlar) => {
      const sonuc = {};
      satirlar.forEach((satir) => (sonuc[satir.kalkis_tarihi] = satir.en_dusuk));
      setFiyatlar(sonuc);
    });
  }, []);

  // Gün, sıralama veya firma değişince sorgu yeniden çalışır
  useEffect(() => {
    seferleriAra(db, neredenId, nereyeId, seciliTarih, siralama, firma).then(setSeferler);
  }, [seciliTarih, siralama, firma]);

  return (
    <FlatList
      style={ortak.ekran}
      contentContainerStyle={ortak.icerik}
      data={seferler}
      keyExtractor={(sefer) => String(sefer.id)}
      ListHeaderComponent={
        <View style={{ gap: bosluk.s }}>
          <FiyatSeridi gunler={gunler} fiyatlar={fiyatlar} secili={seciliTarih} onSec={setSeciliTarih} />
          <SecenekSatiri secenekler={SIRALAMA_SECENEKLERI} secili={siralama} onSec={setSiralama} />
          <SecenekSatiri secenekler={FIRMA_SECENEKLERI} secili={firma} onSec={setFirma} />
        </View>
      }
      renderItem={({ item }) => (
        <SeferKarti sefer={item} onPress={() => navigation.navigate('KoltukSecim', { sefer: item })} />
      )}
      ListEmptyComponent={<Text style={ortak.bos}>Bu tarihte sefer bulunamadı.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  satir: { gap: bosluk.s },
  hap: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: kose.hap,
    borderWidth: 1,
    borderColor: renkler.camKenar,
    backgroundColor: renkler.cam,
  },
  hapAktif: { borderColor: renkler.seftali, backgroundColor: 'rgba(255,159,122,0.15)' },
  gun: {
    width: 80,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
    borderRadius: kose.kucuk + 4,
    borderWidth: 1,
    borderColor: renkler.camKenar,
    backgroundColor: renkler.cam,
  },
  gunGecmis: { opacity: 0.4 },
  gunAktif: { borderColor: renkler.seftali, backgroundColor: 'rgba(255,159,122,0.15)' },
  gunEtiket: { fontFamily: yazi.kalin, fontSize: 9, letterSpacing: 1, color: renkler.lila },
  gunAdi: { fontFamily: yazi.normal, fontSize: 12, color: renkler.metinSoluk },
  gunFiyat: { fontFamily: yazi.kalin, fontSize: 14, color: renkler.metin },
  gunYaziAktif: { color: renkler.seftali },
  hapYazi: { fontFamily: yazi.normal, fontSize: 13, color: renkler.metinSoluk },
  hapYaziAktif: { fontFamily: yazi.kalin, color: renkler.seftali },
});
