import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { ortak, renkler, yazi } from '../theme';

// İki şehir arasındaki kesikli yay ve ortasındaki şeftali nokta
export function RotaYayi() {
  return (
    <Svg width="100%" height={36} viewBox="0 0 100 40" preserveAspectRatio="none" style={{ flex: 1, marginHorizontal: 8 }}>
      <Path d="M4 34 Q50 -6 96 34" stroke={renkler.lila} strokeDasharray="3 4" fill="none" />
      <Circle cx={50} cy={14} r={4} fill={renkler.seftali} />
    </Svg>
  );
}

// Sonuçlar listesindeki tek bir sefer: firma, saatler, havalimanları ve fiyat
export default function SeferKarti({ sefer, onPress }) {
  return (
    <Pressable style={({ pressed }) => [ortak.camKart, styles.kart, pressed && { opacity: 0.7 }]} onPress={onPress}>
      <View style={ortak.satir}>
        <Text style={ortak.etiket}>{sefer.firma}</Text>
        <Text style={ortak.fiyat}>{sefer.fiyat} ₺</Text>
      </View>
      <View style={ortak.satir}>
        <Text style={styles.saat}>{sefer.kalkis_saati}</Text>
        <RotaYayi />
        <Text style={styles.saat}>{sefer.varis_saati}</Text>
      </View>
      <View style={ortak.satir}>
        <Text style={ortak.kod}>{sefer.kalkis_havalimani}</Text>
        <Text style={ortak.kod}>{sefer.varis_havalimani}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kart: { gap: 6 },
  saat: { fontFamily: yazi.baslik, fontSize: 24, color: renkler.metin },
});
