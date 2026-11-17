import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useSepet } from '../context/SepetContext';
import { rezervasyonlariKaydet } from '../db/database';
import pnrUret from '../utils/pnrUret';
import biletHtml from '../utils/biletHtml';

export default function BiletScreen({ navigation, route }) {
  const { yolcu } = route.params;
  const db = useSQLiteContext();
  const { sepet, sepetiBosalt } = useSepet();

  // Sepet kayıttan sonra boşaltılacağı için öğeler ve PNR ekran açılırken saklanır
  const [ogeler] = useState(sepet);
  const [pnr] = useState(pnrUret);
  const [durum, setDurum] = useState('kaydediliyor'); // 'kaydediliyor' | 'tamam' | 'hata'
  const kaydedildi = useRef(false);

  useEffect(() => {
    if (kaydedildi.current) return; // kayıt yalnızca bir kez yapılsın
    kaydedildi.current = true;

    rezervasyonlariKaydet(db, pnr, yolcu, ogeler)
      .then(() => {
        sepetiBosalt();
        setDurum('tamam');
      })
      .catch(() => setDurum('hata'));
  }, []);

  async function yazdir() {
    await Print.printAsync({ html: biletHtml(pnr, yolcu, ogeler) });
  }

  async function pdfPaylas() {
    const { uri } = await Print.printToFileAsync({ html: biletHtml(pnr, yolcu, ogeler) });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
    } else {
      Alert.alert('Paylaşım bu cihazda desteklenmiyor');
    }
  }

  if (durum === 'kaydediliyor') {
    return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  }

  if (durum === 'hata') {
    return (
      <View style={styles.ortala}>
        <Text style={styles.hata}>Bilet kaydedilemedi. Seçtiğiniz koltuk başkası tarafından alınmış olabilir.</Text>
        <Button title="Sepete Dön" onPress={() => navigation.navigate('Sepet')} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.baslik}>Biletiniz oluşturuldu</Text>
      <Text style={styles.pnr}>PNR: {pnr}</Text>
      <Text>
        {yolcu.ad} {yolcu.soyad} — TC: {yolcu.tc}
      </Text>

      {ogeler.map(({ sefer, koltuk }) => (
        <View key={sefer.id} style={styles.kart}>
          <Text style={styles.firma}>
            {sefer.firma} — {sefer.kalkis_tarihi}
          </Text>
          <Text>
            {sefer.kalkis_havalimani} {sefer.kalkis_saati} → {sefer.varis_havalimani} {sefer.varis_saati}
          </Text>
          <Text>
            Koltuk: {koltuk} · {sefer.fiyat} TL
          </Text>
        </View>
      ))}

      <Button title="Yazdır" onPress={yazdir} />
      <Button title="PDF Paylaş" onPress={pdfPaylas} />
      <Button title="Biletlerim" onPress={() => navigation.navigate('Biletlerim')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  ortala: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, gap: 16 },
  baslik: { fontSize: 20, fontWeight: 'bold' },
  pnr: { fontSize: 24, fontWeight: 'bold', letterSpacing: 3, color: '#c8102e' },
  kart: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, gap: 4 },
  firma: { fontWeight: 'bold' },
  hata: { color: 'red', textAlign: 'center' },
});
