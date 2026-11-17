import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { rezervasyonlariGetir } from '../db/database';
import { ortak, renkler, yazi } from '../theme';

// Kayıtlı rezervasyonların listesi
export default function BiletlerimScreen() {
  const db = useSQLiteContext();
  const [biletler, setBiletler] = useState([]);

  useEffect(() => {
    rezervasyonlariGetir(db).then(setBiletler);
  }, []);

  return (
    <FlatList
      style={ortak.ekran}
      contentContainerStyle={ortak.icerik}
      data={biletler}
      keyExtractor={(bilet) => String(bilet.id)}
      renderItem={({ item }) => (
        <View style={[ortak.camKart, styles.kart]}>
          <View style={ortak.satir}>
            <Text style={styles.pnr}>{item.pnr}</Text>
            <Text style={styles.firma}>{item.firma}</Text>
          </View>
          <Text style={styles.guzergah}>
            {item.nereden} → {item.nereye}
          </Text>
          <Text style={ortak.metin}>
            {item.kalkis_tarihi}  {item.kalkis_saati} - {item.varis_saati}
          </Text>
          <View style={ortak.satir}>
            <Text style={ortak.metin}>
              {item.ad} {item.soyad}
            </Text>
            <Text style={styles.koltuk}>Koltuk {item.koltuk}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={<Text style={ortak.bos}>Henüz biletiniz yok.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  kart: { gap: 6 },
  pnr: { fontFamily: yazi.kod, fontSize: 15, letterSpacing: 2, color: renkler.lila },
  firma: { ...ortak.etiket },
  guzergah: { fontFamily: yazi.baslik, fontSize: 20, color: renkler.metin },
  koltuk: { ...ortak.fiyat, fontSize: 14 },
});
