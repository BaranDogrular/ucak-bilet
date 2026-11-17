import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { rezervasyonlariGetir } from '../db/database';

// Kayıtlı rezervasyonların listesi
export default function BiletlerimScreen() {
  const db = useSQLiteContext();
  const [biletler, setBiletler] = useState([]);

  useEffect(() => {
    rezervasyonlariGetir(db).then(setBiletler);
  }, []);

  return (
    <FlatList
      style={styles.liste}
      contentContainerStyle={styles.icerik}
      data={biletler}
      keyExtractor={(bilet) => String(bilet.id)}
      renderItem={({ item }) => (
        <View style={styles.kart}>
          <View style={styles.satir}>
            <Text style={styles.pnr}>PNR: {item.pnr}</Text>
            <Text style={styles.firma}>{item.firma}</Text>
          </View>
          <Text style={styles.guzergah}>
            {item.nereden} → {item.nereye}
          </Text>
          <Text>
            {item.kalkis_tarihi}  {item.kalkis_saati} - {item.varis_saati}
          </Text>
          <View style={styles.satir}>
            <Text>
              {item.ad} {item.soyad}
            </Text>
            <Text style={styles.koltuk}>Koltuk {item.koltuk}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.bos}>Henüz biletiniz yok.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  liste: { backgroundColor: '#f2f2f2' },
  icerik: { padding: 12, gap: 12 },
  kart: { backgroundColor: '#fff', borderRadius: 8, padding: 12, gap: 6, elevation: 2 },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pnr: { fontSize: 16, fontWeight: 'bold' },
  firma: { fontSize: 14, color: '#666' },
  guzergah: { fontSize: 18 },
  koltuk: { fontWeight: 'bold', color: '#c0392b' },
  bos: { textAlign: 'center', marginTop: 40, fontSize: 16, color: '#666' },
});
