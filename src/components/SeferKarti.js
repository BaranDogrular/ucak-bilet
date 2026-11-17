import { Pressable, StyleSheet, Text, View } from 'react-native';

// Sonuçlar listesindeki tek bir sefer: firma, saatler, havalimanları ve fiyat
export default function SeferKarti({ sefer, onPress }) {
  return (
    <Pressable style={styles.kart} onPress={onPress}>
      <View style={styles.satir}>
        <Text style={styles.firma}>{sefer.firma}</Text>
        <Text style={styles.fiyat}>{sefer.fiyat} ₺</Text>
      </View>
      <View style={styles.satir}>
        <Text style={styles.saat}>{sefer.kalkis_saati}</Text>
        <Text style={styles.ok}>→</Text>
        <Text style={styles.saat}>{sefer.varis_saati}</Text>
      </View>
      <View style={styles.satir}>
        <Text style={styles.havalimani}>{sefer.kalkis_havalimani}</Text>
        <Text style={styles.havalimani}>{sefer.varis_havalimani}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kart: { backgroundColor: '#fff', borderRadius: 8, padding: 12, gap: 6, elevation: 2 },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  firma: { fontSize: 16, fontWeight: 'bold' },
  fiyat: { fontSize: 18, fontWeight: 'bold', color: '#c0392b' },
  saat: { fontSize: 20 },
  ok: { fontSize: 18, color: '#888' },
  havalimani: { fontSize: 12, color: '#666' },
});
