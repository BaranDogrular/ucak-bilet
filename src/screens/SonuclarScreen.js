import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { seferleriAra } from '../db/database';
import SeferKarti from '../components/SeferKarti';

export default function SonuclarScreen({ navigation, route }) {
  const db = useSQLiteContext();
  const { neredenId, nereyeId, tarih } = route.params;
  const [seferler, setSeferler] = useState([]);

  useEffect(() => {
    seferleriAra(db, neredenId, nereyeId, tarih).then(setSeferler);
  }, []);

  return (
    <FlatList
      style={styles.liste}
      contentContainerStyle={styles.icerik}
      data={seferler}
      keyExtractor={(sefer) => String(sefer.id)}
      renderItem={({ item }) => (
        <SeferKarti sefer={item} onPress={() => navigation.navigate('KoltukSecim', { sefer: item })} />
      )}
      ListEmptyComponent={<Text style={styles.bos}>Bu tarihte sefer bulunamadı.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  liste: { backgroundColor: '#f2f2f2' },
  icerik: { padding: 12, gap: 12 },
  bos: { textAlign: 'center', marginTop: 40, fontSize: 16, color: '#666' },
});
