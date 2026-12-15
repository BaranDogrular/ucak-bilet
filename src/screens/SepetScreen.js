import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSepet } from '../context/SepetContext';
import Buton from '../components/Buton';
import SepetCubugu from '../components/SepetCubugu';
import { ekHizmetMetni, ogeFiyati } from '../utils/ekHizmetler';
import { ortak, renkler, yazi } from '../theme';

export default function SepetScreen({ navigation }) {
  const { sepet, sepettenCikar } = useSepet();

  return (
    <View style={ortak.ekran}>
      <FlatList
        data={sepet}
        keyExtractor={(oge) => String(oge.sefer.id)}
        contentContainerStyle={ortak.icerik}
        ListEmptyComponent={<Text style={ortak.bos}>Sepetiniz boş.</Text>}
        renderItem={({ item }) => (
          <View style={[ortak.camKart, styles.kart]}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={ortak.etiket}>{item.sefer.firma}</Text>
              <Text style={ortak.baslik}>
                {item.sefer.kalkis_havalimani} → {item.sefer.varis_havalimani}
              </Text>
              <Text style={ortak.metin}>
                {item.sefer.kalkis_tarihi} · {item.sefer.kalkis_saati} → {item.sefer.varis_saati}
              </Text>
              {ekHizmetMetni(item.bagaj.ad, item.yemek.ad) !== '' && (
                <Text style={ortak.etiket}>{ekHizmetMetni(item.bagaj.ad, item.yemek.ad)}</Text>
              )}
              <View style={ortak.satir}>
                <Text style={ortak.metin}>Koltuk {item.koltuk}</Text>
                <Text style={ortak.fiyat}>{ogeFiyati(item)} ₺</Text>
              </View>
            </View>
            <Pressable hitSlop={8} onPress={() => sepettenCikar(item.sefer.id)}>
              <Text style={styles.cikar}>Çıkar</Text>
            </Pressable>
          </View>
        )}
      />

      <View style={ortak.altPanel}>
        <Buton baslik="Devam Et" disabled={sepet.length === 0} onPress={() => navigation.navigate('YolcuBilgileri')} />
        <Buton baslik="Başka Uçuş Ekle" tur="ikincil" onPress={() => navigation.popToTop()} />
      </View>
      <SepetCubugu />
    </View>
  );
}

const styles = StyleSheet.create({
  kart: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  cikar: { fontFamily: yazi.kalin, fontSize: 13, color: renkler.hata },
});
