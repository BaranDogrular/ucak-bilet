import { StatusBar } from 'expo-status-bar';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteProvider } from 'expo-sqlite';
import { useFonts } from 'expo-font';
import { Fraunces_500Medium, Fraunces_500Medium_Italic } from '@expo-google-fonts/fraunces';
import { Sora_300Light, Sora_400Regular, Sora_600SemiBold } from '@expo-google-fonts/sora';
import { JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { veritabaniHazirla } from './src/db/database';
import { SepetProvider } from './src/context/SepetContext';
import { renkler, yazi } from './src/theme';

import AramaScreen from './src/screens/AramaScreen';
import SonuclarScreen from './src/screens/SonuclarScreen';
import KoltukSecimScreen from './src/screens/KoltukSecimScreen';
import EkHizmetlerScreen from './src/screens/EkHizmetlerScreen';
import SepetScreen from './src/screens/SepetScreen';
import YolcuBilgileriScreen from './src/screens/YolcuBilgileriScreen';
import BiletScreen from './src/screens/BiletScreen';
import BiletlerimScreen from './src/screens/BiletlerimScreen';

const Stack = createNativeStackNavigator();

// Navigasyonun koyu teması: ekran zemini ve başlık çubuğu tasarım renklerinde
const navTema = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: renkler.zemin, card: renkler.zemin, text: renkler.metin, primary: renkler.seftali },
};

const baslikAyarlari = {
  headerStyle: { backgroundColor: renkler.zemin },
  headerTintColor: renkler.metin,
  headerTitleStyle: { fontFamily: yazi.baslik, fontSize: 20 },
  headerShadowVisible: false,
};

export default function App() {
  const [fontlarHazir] = useFonts({
    Fraunces_500Medium,
    Fraunces_500Medium_Italic,
    Sora_300Light,
    Sora_400Regular,
    Sora_600SemiBold,
    JetBrainsMono_700Bold,
  });

  if (!fontlarHazir) return null;

  return (
    <SQLiteProvider databaseName="ucakbilet.db" onInit={veritabaniHazirla}>
      <SepetProvider>
        <NavigationContainer theme={navTema}>
          <Stack.Navigator initialRouteName="Arama" screenOptions={baslikAyarlari}>
            <Stack.Screen name="Arama" component={AramaScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Sonuclar" component={SonuclarScreen} options={{ title: 'Uçuşlar' }} />
            <Stack.Screen name="KoltukSecim" component={KoltukSecimScreen} options={{ title: 'Koltuğun' }} />
            <Stack.Screen name="EkHizmetler" component={EkHizmetlerScreen} options={{ title: 'Ek Hizmetler' }} />
            <Stack.Screen name="Sepet" component={SepetScreen} options={{ title: 'Sepet' }} />
            <Stack.Screen name="YolcuBilgileri" component={YolcuBilgileriScreen} options={{ title: 'Yolcu Bilgileri' }} />
            <Stack.Screen name="Bilet" component={BiletScreen} options={{ title: 'Bilet' }} />
            <Stack.Screen name="Biletlerim" component={BiletlerimScreen} options={{ title: 'Biletlerim' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </SepetProvider>
      <StatusBar style="light" />
    </SQLiteProvider>
  );
}
