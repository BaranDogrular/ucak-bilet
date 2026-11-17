import { Pressable, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { gecis, kose, renkler, yazi } from '../theme';

// Hap şeklinde buton. tur="ana": lila→şeftali geçişli, tur="ikincil": saydam, ince kenarlı
export default function Buton({ baslik, onPress, tur = 'ana', disabled }) {
  const ana = tur === 'ana';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.kutu, !ana && styles.ikincil, (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 }]}
    >
      {ana && (
        <LinearGradient colors={gecis} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      )}
      <Text style={[styles.yazi, { color: ana ? renkler.zemin : renkler.metin }]}>{baslik}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kutu: { borderRadius: kose.hap, overflow: 'hidden', paddingVertical: 15, alignItems: 'center' },
  ikincil: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  yazi: { fontFamily: yazi.kalin, fontSize: 15 },
});
