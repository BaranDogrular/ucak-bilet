import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useSepet } from '../context/SepetContext';
import { rezervasyonlariKaydet } from '../db/database';
import pnrUret from '../utils/pnrUret';
import biletHtml from '../utils/biletHtml';
import Buton from '../components/Buton';
import { ogeFiyati } from '../utils/ekHizmetler';
import { RotaYayi } from '../components/SeferKarti';
import { kose, ortak, renkler, yazi } from '../theme';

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
    return <ActivityIndicator style={ortak.ekran} size="large" color={renkler.seftali} />;
  }

  if (durum === 'hata') {
    return (
      <View style={[ortak.ekran, styles.ortala]}>
        <Text style={styles.hata}>Bilet kaydedilemedi. Seçtiğiniz koltuk başkası tarafından alınmış olabilir.</Text>
        <Buton baslik="Sepete Dön" tur="ikincil" onPress={() => navigation.navigate('Sepet')} />
      </View>
    );
  }

  return (
    <ScrollView style={ortak.ekran} contentContainerStyle={ortak.icerik}>
      <Text style={ortak.etiket}>İyi yolculuklar</Text>
      <Text style={ortak.buyukBaslik}>
        Biletin <Text style={styles.vurgu}>hazır</Text>
      </Text>

      {ogeler.map((oge) => {
        const { sefer, koltuk, bagaj, yemek } = oge;
        return (
        <View key={sefer.id} style={styles.bilet}>
          <View style={styles.biletUst}>
            <View style={ortak.satir}>
              <Text style={ortak.etiket}>{sefer.firma}</Text>
              <Text style={ortak.etiket}>{sefer.kalkis_tarihi}</Text>
            </View>
            <View style={ortak.satir}>
              <View>
                <Text style={ortak.etiket}>{sefer.kalkis_saati}</Text>
                <Text style={styles.havalimani}>{sefer.kalkis_havalimani}</Text>
              </View>
              <RotaYayi />
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={ortak.etiket}>{sefer.varis_saati}</Text>
                <Text style={styles.havalimani}>{sefer.varis_havalimani}</Text>
              </View>
            </View>
            <View style={ortak.satir}>
              <View>
                <Text style={ortak.etiket}>Yolcu</Text>
                <Text style={ortak.kalin}>{yolcu.ad} {yolcu.soyad}</Text>
              </View>
              <View>
                <Text style={ortak.etiket}>Koltuk</Text>
                <Text style={ortak.kalin}>{koltuk}</Text>
              </View>
              <View>
                <Text style={ortak.etiket}>Fiyat</Text>
                <Text style={ortak.fiyat}>{ogeFiyati(oge)} ₺</Text>
              </View>
            </View>
            <View style={ortak.satir}>
              <View>
                <Text style={ortak.etiket}>Ek bagaj</Text>
                <Text style={ortak.metin}>{bagaj.ad}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={ortak.etiket}>Yemek</Text>
                <Text style={ortak.metin}>{yemek.ad}</Text>
              </View>
            </View>
          </View>
          <View style={styles.biletAlt}>
            <Text style={styles.pnrEtiket}>PNR kodu</Text>
            <Text style={styles.pnr}>{pnr}</Text>
          </View>
        </View>
        );
      })}

      <View style={styles.ikili}>
        <View style={{ flex: 1 }}>
          <Buton baslik="Yazdır" tur="ikincil" onPress={yazdir} />
        </View>
        <View style={{ flex: 1 }}>
          <Buton baslik="PDF Paylaş" onPress={pdfPaylas} />
        </View>
      </View>
      <Buton baslik="Biletlerim" tur="ikincil" onPress={() => navigation.navigate('Biletlerim')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ortala: { justifyContent: 'center', padding: 20, gap: 16 },
  vurgu: { fontFamily: yazi.baslikItalik, color: renkler.seftali },
  bilet: {
    borderRadius: kose.buyuk,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: renkler.camKenar,
    backgroundColor: 'rgba(139,156,255,0.15)',
  },
  biletUst: { padding: 18, gap: 14 },
  havalimani: { fontFamily: yazi.baslik, fontSize: 20, color: renkler.metin },
  biletAlt: { backgroundColor: renkler.metin, paddingVertical: 14, paddingHorizontal: 18 },
  pnrEtiket: { fontFamily: yazi.normal, fontSize: 11, color: '#4A5175' },
  pnr: { fontFamily: yazi.kod, fontSize: 22, letterSpacing: 3, color: renkler.zemin },
  ikili: { flexDirection: 'row', gap: 10 },
  hata: { fontFamily: yazi.normal, color: renkler.hata, textAlign: 'center' },
});
