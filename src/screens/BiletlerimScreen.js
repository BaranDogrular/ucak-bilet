import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { rezervasyonlariGetir, rezervasyonuSil, veritabaniniSifirla } from '../db/database';
import { useSepet } from '../context/SepetContext';
import { ekHizmetMetni } from '../utils/ekHizmetler';
import { kose, ortak, renkler, yazi } from '../theme';

// Kayıtlı rezervasyonların listesi
export default function BiletlerimScreen() {
  const db = useSQLiteContext();
  const [biletler, setBiletler] = useState([]);
  const { sepetiBosalt } = useSepet();

  useEffect(() => {
    rezervasyonlariGetir(db).then(setBiletler);
  }, []);

  function iptalSor(bilet) {
    Alert.alert('Bileti iptal et', `${bilet.nereden} → ${bilet.nereye}, koltuk ${bilet.koltuk} iptal edilsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'İptal et',
        style: 'destructive',
        onPress: async () => {
          await rezervasyonuSil(db, bilet.id);
          setBiletler((onceki) => onceki.filter((b) => b.id !== bilet.id));
        },
      },
    ]);
  }

  function sifirlaSor() {
    Alert.alert('Veritabanını sıfırla', 'Tüm biletlerin silinecek, emin misin?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sıfırla',
        style: 'destructive',
        onPress: async () => {
          await veritabaniniSifirla(db);
          sepetiBosalt(); // sepetteki seferler eski veriye ait
          setBiletler([]);
        },
      },
    ]);
  }

  return (
    <FlatList
      style={ortak.ekran}
      contentContainerStyle={ortak.icerik}
      data={biletler}
      keyExtractor={(bilet) => String(bilet.id)}
      renderItem={({ item }) => (
        <View style={[ortak.camKart, styles.kart]}>
          <View style={ortak.satir}>
            <Text style={styles.pnr}>{item.pnr}</Text>
            <Text style={styles.firma}>{item.firma}</Text>
          </View>
          <Text style={styles.guzergah}>
            {item.nereden} → {item.nereye}
          </Text>
          <Text style={ortak.metin}>
            {item.kalkis_tarihi}  {item.kalkis_saati} - {item.varis_saati}
          </Text>
          <View style={ortak.satir}>
            <Text style={ortak.metin}>
              {item.ad} {item.soyad}
            </Text>
            <Text style={styles.koltuk}>Koltuk {item.koltuk}</Text>
          </View>
          {ekHizmetMetni(item.bagaj, item.yemek) !== '' && (
            <Text style={ortak.etiket}>{ekHizmetMetni(item.bagaj, item.yemek)}</Text>
          )}
          <Pressable
            onPress={() => iptalSor(item)}
            style={({ pressed }) => [styles.iptal, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.iptalYazi}>İptal et</Text>
          </Pressable>
        </View>
      )}
      ListEmptyComponent={<Text style={ortak.bos}>Henüz biletiniz yok.</Text>}
      ListFooterComponent={
        <Pressable onPress={sifirlaSor} style={({ pressed }) => [styles.sifirla, pressed && { opacity: 0.6 }]}>
          <Text style={styles.sifirlaYazi}>Veritabanını sıfırla</Text>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  kart: { gap: 6 },
  pnr: { fontFamily: yazi.kod, fontSize: 15, letterSpacing: 2, color: renkler.lila },
  firma: { ...ortak.etiket },
  guzergah: { fontFamily: yazi.baslik, fontSize: 20, color: renkler.metin },
  koltuk: { ...ortak.fiyat, fontSize: 14 },
  iptal: {
    alignSelf: 'flex-end',
    marginTop: 4,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: kose.hap,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  iptalYazi: { fontFamily: yazi.kalin, fontSize: 12, color: renkler.metin },
  sifirla: { alignSelf: 'center', marginTop: 24, padding: 8 },
  sifirlaYazi: { fontFamily: yazi.normal, fontSize: 12, color: renkler.metinSoluk, textDecorationLine: 'underline' },
});
