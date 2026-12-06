import { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { seferleriAra } from '../db/database';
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

export default function SonuclarScreen({ navigation, route }) {
  const db = useSQLiteContext();
  const { neredenId, nereyeId, tarih } = route.params;
  const [seferler, setSeferler] = useState([]);
  const [siralama, setSiralama] = useState('erken');
  const [firma, setFirma] = useState(null);

  // Sıralama veya firma değişince sorgu yeniden çalışır
  useEffect(() => {
    seferleriAra(db, neredenId, nereyeId, tarih, siralama, firma).then(setSeferler);
  }, [siralama, firma]);

  return (
    <FlatList
      style={ortak.ekran}
      contentContainerStyle={ortak.icerik}
      data={seferler}
      keyExtractor={(sefer) => String(sefer.id)}
      ListHeaderComponent={
        <View style={{ gap: bosluk.s }}>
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
  hapYazi: { fontFamily: yazi.normal, fontSize: 13, color: renkler.metinSoluk },
  hapYaziAktif: { fontFamily: yazi.kalin, color: renkler.seftali },
});
