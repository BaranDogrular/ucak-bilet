import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSepet } from '../context/SepetContext';
import { bosluk, ortak, renkler, yazi } from '../theme';

// Ekranın altındaki sabit sepet çubuğu: sefer sayısı + toplam fiyat. Sepet boşken görünmez.
export default function SepetCubugu() {
  const navigation = useNavigation();
  const { sepet, toplamFiyat } = useSepet();

  if (sepet.length === 0) return null;

  return (
    <Pressable
      onPress={() => navigation.navigate('Sepet')}
      style={({ pressed }) => [styles.cubuk, pressed && { opacity: 0.8 }]}
    >
      <View>
        <Text style={ortak.etiket}>Sepetim</Text>
        <Text style={ortak.kalin}>{sepet.length} sefer</Text>
      </View>
      <Text style={styles.fiyat}>{toplamFiyat} ₺</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cubuk: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: bosluk.l,
    paddingVertical: bosluk.m,
    borderTopWidth: 1,
    borderColor: renkler.camKenar,
    backgroundColor: renkler.zeminAcik,
  },
  fiyat: { fontFamily: yazi.baslik, fontSize: 22, color: renkler.seftali },
});
