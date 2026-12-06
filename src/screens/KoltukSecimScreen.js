import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { doluKoltuklariGetir } from '../db/database';
import KoltukHaritasi from '../components/KoltukHaritasi';
import KoltukGorunumu from '../components/KoltukGorunumu';
import Buton from '../components/Buton';
import SepetCubugu from '../components/SepetCubugu';
import { useSepet } from '../context/SepetContext';
import { ortak, renkler } from '../theme';

// Lejanttaki küçük renk kutusu
function Lejant({ dolgu, kenar, yazi }) {
  return (
    <View style={styles.lejantOge}>
      <View style={[styles.kutucuk, { backgroundColor: dolgu, borderColor: kenar || dolgu }]} />
      <Text style={ortak.etiket}>{yazi}</Text>
    </View>
  );
}

export default function KoltukSecimScreen({ navigation, route }) {
  const db = useSQLiteContext();
  const { sefer } = route.params;
  const [doluKoltuklar, setDoluKoltuklar] = useState([]);
  const [seciliKoltuk, setSeciliKoltuk] = useState(null);
  const { sepeteEkle } = useSepet();

  useEffect(() => {
    doluKoltuklariGetir(db, sefer.id).then(setDoluKoltuklar);
  }, []);

  return (
    <View style={ortak.ekran}>
      <ScrollView contentContainerStyle={styles.harita}>
        <Text style={ortak.etiket}>
          {sefer.firma} · {sefer.kalkis_saati} → {sefer.varis_saati} · {sefer.fiyat} ₺
        </Text>
        <View style={styles.lejant}>
          <Lejant dolgu="rgba(139,156,255,0.25)" kenar={renkler.lila} yazi="Boş" />
          <Lejant dolgu="rgba(255,255,255,0.08)" yazi="Dolu" />
          <Lejant dolgu={renkler.seftali} yazi="Seçili" />
          <Lejant dolgu="transparent" kenar={renkler.seftali} yazi="Acil çıkış" />
        </View>
        <KoltukHaritasi doluKoltuklar={doluKoltuklar} seciliKoltuk={seciliKoltuk} onSec={setSeciliKoltuk} />
      </ScrollView>

      <View style={ortak.altPanel}>
        {seciliKoltuk ? (
          <KoltukGorunumu koltuk={seciliKoltuk} />
        ) : (
          <Text style={[ortak.etiket, { textAlign: 'center' }]}>Haritadan bir koltuk seçin.</Text>
        )}
        <Buton
          baslik={seciliKoltuk ? `Sepete Ekle · ${sefer.fiyat} ₺` : 'Sepete Ekle'}
          disabled={!seciliKoltuk}
          onPress={() => {
            sepeteEkle(sefer, seciliKoltuk);
            navigation.navigate('Sepet');
          }}
        />
      </View>
      <SepetCubugu />
    </View>
  );
}

const styles = StyleSheet.create({
  harita: { alignItems: 'center', padding: 12, gap: 10 },
  lejant: { flexDirection: 'row', gap: 14 },
  lejantOge: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  kutucuk: { width: 12, height: 12, borderRadius: 3, borderWidth: 1 },
});
