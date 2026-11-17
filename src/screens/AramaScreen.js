import { useEffect, useState } from 'react';
import { Alert, Button, Platform, StyleSheet, Text, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSQLiteContext } from 'expo-sqlite';
import { illeriGetir, tarihMetni } from '../db/database';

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

  return (
    <View style={styles.container}>
      <Text style={styles.etiket}>Nereden</Text>
      <Picker selectedValue={neredenId} onValueChange={setNeredenId} style={styles.picker}>
        {iller.map((il) => (
          <Picker.Item key={il.id} label={il.ad} value={il.id} />
        ))}
      </Picker>

      <Text style={styles.etiket}>Nereye</Text>
      <Picker selectedValue={nereyeId} onValueChange={setNereyeId} style={styles.picker}>
        {iller.map((il) => (
          <Picker.Item key={il.id} label={il.ad} value={il.id} />
        ))}
      </Picker>

      <Text style={styles.etiket}>Tarih</Text>
      <Button title={tarih.toLocaleDateString('tr-TR')} onPress={() => setTarihGoster(true)} />
      {tarihGoster && (
        <DateTimePicker
          value={tarih}
          mode="date"
          minimumDate={new Date()}
          onChange={tarihDegisti}
        />
      )}

      <View style={styles.araButon}>
        <Button title="Uçuş Ara" onPress={ara} />
      </View>
      <Button title="Biletlerim" onPress={() => navigation.navigate('Biletlerim')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 8 },
  etiket: { fontSize: 16, fontWeight: 'bold', marginTop: 8 },
  picker: { backgroundColor: '#f2f2f2' },
  araButon: { marginTop: 24 },
});
