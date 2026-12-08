import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { kalanKoltuk } from '../db/database';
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

// Sonuçlar listesindeki tek bir sefer: firma, saatler, havalimanları, fiyat ve kalan koltuk.
// Tamamen dolu sefer seçilemez.
export default function SeferKarti({ sefer, onPress }) {
  const kalan = kalanKoltuk(sefer);
  let kalanYazi = `${kalan} koltuk kaldı`;
  if (kalan === 0) kalanYazi = 'Dolu';
  else if (kalan < 10) kalanYazi = `Son ${kalan} koltuk!`;

  return (
    <Pressable
      style={({ pressed }) => [ortak.camKart, styles.kart, pressed && { opacity: 0.7 }, kalan === 0 && { opacity: 0.4 }]}
      onPress={onPress}
      disabled={kalan === 0}
    >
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
      <Text style={[styles.kalan, kalan < 10 && styles.kalanAz]}>{kalanYazi}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kart: { gap: 6 },
  saat: { fontFamily: yazi.baslik, fontSize: 24, color: renkler.metin },
  kalan: { fontFamily: yazi.normal, fontSize: 12, color: renkler.metinSoluk },
  kalanAz: { fontFamily: yazi.kalin, color: renkler.seftali },
});
