import { Button, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSepet } from '../context/SepetContext';

export default function SepetScreen({ navigation }) {
  const { sepet, sepettenCikar, toplamFiyat } = useSepet();

  return (
    <View style={styles.container}>
      <FlatList
        data={sepet}
        keyExtractor={(oge) => String(oge.sefer.id)}
        contentContainerStyle={styles.liste}
        ListEmptyComponent={<Text style={styles.bos}>Sepetiniz boş.</Text>}
        renderItem={({ item }) => (
          <View style={styles.kart}>
            <View style={{ flex: 1 }}>
              <Text style={styles.firma}>{item.sefer.firma}</Text>
              <Text>
                {item.sefer.kalkis_havalimani} → {item.sefer.varis_havalimani}
              </Text>
              <Text>
                {item.sefer.kalkis_tarihi} · {item.sefer.kalkis_saati} → {item.sefer.varis_saati}
              </Text>
              <Text>Koltuk: {item.koltuk}</Text>
              <Text style={styles.fiyat}>{item.sefer.fiyat} ₺</Text>
            </View>
            <Button title="Çıkar" color="#c0392b" onPress={() => sepettenCikar(item.sefer.id)} />
          </View>
        )}
      />

      <View style={styles.alt}>
        <Text style={styles.toplam}>Toplam: {toplamFiyat} ₺</Text>
        <Button title="Başka Uçuş Ekle" onPress={() => navigation.popToTop()} />
        <Button
          title="Devam Et"
          disabled={sepet.length === 0}
          onPress={() => navigation.navigate('YolcuBilgileri')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2' },
  liste: { padding: 12, gap: 10 },
  bos: { textAlign: 'center', color: '#666', marginTop: 40 },
  kart: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderRadius: 8, gap: 8 },
  firma: { fontSize: 16, fontWeight: 'bold' },
  fiyat: { fontWeight: 'bold', color: '#2980b9', marginTop: 4 },
  alt: { backgroundColor: '#fff', padding: 12, gap: 8, elevation: 8 },
  toplam: { fontSize: 18, fontWeight: 'bold', textAlign: 'right' },
});
