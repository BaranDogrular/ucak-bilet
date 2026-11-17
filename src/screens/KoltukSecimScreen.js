import { Button, StyleSheet, Text, View } from 'react-native';

// Boş ekran (2. adım). İçerik ilgili adımda eklenecek.
export default function KoltukSecimScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.baslik}>Koltuk Seçimi</Text>
      <Button title="Sepete Ekle" onPress={() => navigation.navigate('Sepet')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  baslik: { fontSize: 20, fontWeight: 'bold' },
});
