import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import Svg, { Path } from 'react-native-svg';
import { useSQLiteContext } from 'expo-sqlite';
import { aramayiKaydet, illeriGetir, sonAramalariGetir, tarihMetni } from '../db/database';
import Buton from '../components/Buton';
import { kose, ortak, renkler, yazi } from '../theme';

export default function AramaScreen({ navigation }) {
  const db = useSQLiteContext();
  const [iller, setIller] = useState([]);
  const [neredenId, setNeredenId] = useState(null);
  const [nereyeId, setNereyeId] = useState(null);
  const [tarih, setTarih] = useState(new Date());
  const [tarihGoster, setTarihGoster] = useState(false);
  const [sonAramalar, setSonAramalar] = useState([]);

  // İlleri veritabanından yükle; varsayılan olarak ilk iki ili seç
  useEffect(() => {
    illeriGetir(db).then((sonuc) => {
      setIller(sonuc);
      setNeredenId(sonuc[0]?.id);
      setNereyeId(sonuc[1]?.id);
    });
    sonAramalariGetir(db).then(setSonAramalar);
  }, []);

  function tarihDegisti(olay, secilen) {
    setTarihGoster(Platform.OS === 'ios'); // Android'de pencere kendiliğinden kapanır
    if (secilen) setTarih(secilen);
  }

  function ara() {
    if (neredenId === nereyeId) {
      Alert.alert('Uyarı', 'Kalkış ve varış şehri aynı olamaz.');
      return;
    }
    aramayiYap(neredenId, nereyeId, tarihMetni(tarih));
  }

  // Aramayı son aramalara kaydedip sonuçlara geçer (son aramaya dokununca da bu çalışır)
  async function aramayiYap(nereden, nereye, tarihYazi) {
    await aramayiKaydet(db, nereden, nereye, tarihYazi);
    setSonAramalar(await sonAramalariGetir(db));
    navigation.navigate('Sonuclar', { neredenId: nereden, nereyeId: nereye, tarih: tarihYazi });
  }

  // Nereden ve Nereye şehirlerini yer değiştirir
  function yerDegistir() {
    setNeredenId(nereyeId);
    setNereyeId(neredenId);
  }

  function ilSecici(deger, degistir) {
    return (
      <Picker
        selectedValue={deger}
        onValueChange={degistir}
        style={styles.picker}
        dropdownIconColor={renkler.lila}
        itemStyle={styles.pickerOge}
      >
        {iller.map((il) => (
          <Picker.Item key={il.id} label={il.ad} value={il.id} />
        ))}
      </Picker>
    );
  }

  return (
    <SafeAreaView style={ortak.ekran}>
      <ScrollView contentContainerStyle={ortak.icerik}>
        <Text style={[ortak.etiket, { fontSize: 13 }]}>İyi yolculuklar</Text>
        <Text style={ortak.buyukBaslik}>
          Bir sonraki{'\n'}
          <Text style={styles.vurgu}>yolculuğun</Text> nereye?
        </Text>

        <View style={ortak.camKart}>
          <Text style={ortak.etiket}>Nereden</Text>
          {ilSecici(neredenId, setNeredenId)}
          <View style={styles.ayracSatir}>
            <View style={styles.ayrac} />
            <Pressable
              onPress={yerDegistir}
              hitSlop={8}
              style={({ pressed }) => [styles.degistir, pressed && { opacity: 0.8 }]}
            >
              {/* Dönen (yukarı-aşağı) ok ikonu */}
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={renkler.lila} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M7 4v16M7 4L3 8M7 4l4 4" />
                <Path d="M17 20V4M17 20l-4-4M17 20l4-4" />
              </Svg>
            </Pressable>
          </View>
          <Text style={ortak.etiket}>Nereye</Text>
          {ilSecici(nereyeId, setNereyeId)}
        </View>

        <Pressable style={ortak.camKart} onPress={() => setTarihGoster(true)}>
          <Text style={ortak.etiket}>Tarih</Text>
          <Text style={[ortak.kalin, { marginTop: 4 }]}>
            {tarih.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'short' })}
          </Text>
        </Pressable>
        {tarihGoster && (
          <DateTimePicker
            value={tarih}
            mode="date"
            minimumDate={new Date()}
            onChange={tarihDegisti}
            themeVariant="dark"
          />
        )}

        <View style={styles.butonlar}>
          <Buton baslik="Uçuşları Göster" onPress={ara} />
          <Buton baslik="Biletlerim" tur="ikincil" onPress={() => navigation.navigate('Biletlerim')} />
        </View>

        {sonAramalar.length > 0 && (
          <View style={styles.sonAramalar}>
            <Text style={ortak.baslik}>Son aramalar</Text>
            {sonAramalar.map((arama) => (
              <Pressable
                key={arama.id}
                onPress={() => aramayiYap(arama.nereden_il_id, arama.nereye_il_id, arama.tarih)}
                style={({ pressed }) => [ortak.camKart, ortak.satir, pressed && { opacity: 0.8 }]}
              >
                <Text style={ortak.kalin}>
                  {arama.nereden} <Text style={{ color: renkler.lila }}>→</Text> {arama.nereye}
                </Text>
                <Text style={ortak.etiket}>
                  {new Date(arama.tarih + 'T00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  vurgu: { fontFamily: yazi.baslikItalik, color: renkler.seftali },
  picker: { color: renkler.metin, marginHorizontal: -8 },
  pickerOge: { color: renkler.metin, fontFamily: yazi.baslik, fontSize: 20 },
  ayracSatir: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 4 },
  ayrac: { flex: 1, height: 1, backgroundColor: renkler.camKenar },
  degistir: {
    width: 36,
    height: 36,
    borderRadius: kose.hap,
    borderWidth: 1,
    borderColor: renkler.lila,
    backgroundColor: renkler.zemin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  butonlar: { gap: 10, marginTop: 12 },
  sonAramalar: { gap: 10, marginTop: 16 },
});
