import { useEffect, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { doluKoltuklariGetir } from '../db/database';
import KoltukHaritasi from '../components/KoltukHaritasi';
import KoltukGorunumu from '../components/KoltukGorunumu';
import { useSepet } from '../context/SepetContext';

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
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.harita}>
        <Text style={styles.sefer}>
          {sefer.firma} · {sefer.kalkis_saati} → {sefer.varis_saati} · {sefer.fiyat} ₺
        </Text>
        <View style={styles.aciklama}>
          <Text>⬜ Boş</Text>
          <Text style={{ color: '#9e9e9e' }}>■ Dolu</Text>
          <Text style={{ color: '#2980b9' }}>■ Seçili</Text>
          <Text style={{ color: '#e67e22' }}>□ Acil çıkış</Text>
        </View>
        <KoltukHaritasi doluKoltuklar={doluKoltuklar} seciliKoltuk={seciliKoltuk} onSec={setSeciliKoltuk} />
      </ScrollView>

      <View style={styles.alt}>
        {seciliKoltuk ? (
          <KoltukGorunumu koltuk={seciliKoltuk} />
        ) : (
          <Text style={styles.ipucu}>Haritadan bir koltuk seçin.</Text>
        )}
        <Button
          title="Sepete Ekle"
          disabled={!seciliKoltuk}
          onPress={() => {
            sepeteEkle(sefer, seciliKoltuk);
            navigation.navigate('Sepet');
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2' },
  harita: { alignItems: 'center', padding: 12, gap: 8 },
  sefer: { fontSize: 15, fontWeight: 'bold' },
  aciklama: { flexDirection: 'row', gap: 12 },
  alt: { backgroundColor: '#fff', padding: 12, gap: 8, elevation: 8 },
  ipucu: { textAlign: 'center', color: '#666' },
});
