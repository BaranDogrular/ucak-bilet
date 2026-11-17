import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSQLiteContext } from 'expo-sqlite';
import { illeriGetir, tarihMetni } from '../db/database';
import Buton from '../components/Buton';
import { ortak, renkler, yazi } from '../theme';

export default function AramaScreen({ navigation }) {
  const db = useSQLiteContext();
  const [iller, setIller] = useState([]);
  const [neredenId, setNeredenId] = useState(null);
  const [nereyeId, setNereyeId] = useState(null);
  const [tarih, setTarih] = useState(new Date());
  const [tarihGoster, setTarihGoster] = useState(false);

  // İlleri veritabanından yükle; varsayılan olarak ilk iki ili seç
  useEffect(() => {
    illeriGetir(db).then((sonuc) => {
      setIller(sonuc);
      setNeredenId(sonuc[0]?.id);
      setNereyeId(sonuc[1]?.id);
    });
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
    navigation.navigate('Sonuclar', {
      neredenId,
      nereyeId,
      tarih: tarihMetni(tarih),
    });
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
          <View style={styles.ayrac} />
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  vurgu: { fontFamily: yazi.baslikItalik, color: renkler.seftali },
  picker: { color: renkler.metin, marginHorizontal: -8 },
  pickerOge: { color: renkler.metin, fontFamily: yazi.baslik, fontSize: 20 },
  ayrac: { height: 1, backgroundColor: renkler.camKenar, marginVertical: 8 },
  butonlar: { gap: 10, marginTop: 12 },
});
