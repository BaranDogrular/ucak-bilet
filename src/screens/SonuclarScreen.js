import { useEffect, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { seferleriAra } from '../db/database';
import SeferKarti from '../components/SeferKarti';
import { ortak } from '../theme';

export default function SonuclarScreen({ navigation, route }) {
  const db = useSQLiteContext();
  const { neredenId, nereyeId, tarih } = route.params;
  const [seferler, setSeferler] = useState([]);

  useEffect(() => {
    seferleriAra(db, neredenId, nereyeId, tarih).then(setSeferler);
  }, []);

  return (
    <FlatList
      style={ortak.ekran}
      contentContainerStyle={ortak.icerik}
      data={seferler}
      keyExtractor={(sefer) => String(sefer.id)}
      renderItem={({ item }) => (
        <SeferKarti sefer={item} onPress={() => navigation.navigate('KoltukSecim', { sefer: item })} />
      )}
      ListEmptyComponent={<Text style={ortak.bos}>Bu tarihte sefer bulunamadı.</Text>}
    />
  );
}
