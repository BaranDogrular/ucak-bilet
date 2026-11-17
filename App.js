import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { veritabaniHazirla, illeriGetir, seferleriAra, tarihMetni } from './src/db/database';

// GEÇİCİ test ekranı (1. adım): veritabanının çalıştığını gösterir. 2. adımda navigasyonla değişecek.
function VeritabaniTesti() {
  const db = useSQLiteContext();
  const [iller, setIller] = useState([]);
  const [seferler, setSeferler] = useState([]);

  useEffect(() => {
    illeriGetir(db).then(setIller);
    seferleriAra(db, 1, 2, tarihMetni(new Date())).then(setSeferler);
  }, [db]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.baslik}>İller</Text>
      {iller.map((il) => (
        <Text key={il.id}>{il.id}. {il.ad}</Text>
      ))}

      <Text style={styles.baslik}>Bugün İSTANBUL → ANKARA</Text>
      {seferler.map((s) => (
        <Text key={s.id}>
          {s.firma}  {s.kalkis_saati} → {s.varis_saati}  {s.fiyat} TL{'\n'}
          {s.kalkis_havalimani} → {s.varis_havalimani}{'\n'}
        </Text>
      ))}
      <StatusBar style="auto" />
    </ScrollView>
  );
}

export default function App() {
  return (
    <SQLiteProvider databaseName="ucakbilet.db" onInit={veritabaniHazirla}>
      <VeritabaniTesti />
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 60,
  },
  baslik: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
});
