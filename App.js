import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteProvider } from 'expo-sqlite';
import { veritabaniHazirla } from './src/db/database';
import { SepetProvider } from './src/context/SepetContext';

import AramaScreen from './src/screens/AramaScreen';
import SonuclarScreen from './src/screens/SonuclarScreen';
import KoltukSecimScreen from './src/screens/KoltukSecimScreen';
import SepetScreen from './src/screens/SepetScreen';
import YolcuBilgileriScreen from './src/screens/YolcuBilgileriScreen';
import BiletScreen from './src/screens/BiletScreen';
import BiletlerimScreen from './src/screens/BiletlerimScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SQLiteProvider databaseName="ucakbilet.db" onInit={veritabaniHazirla}>
      <SepetProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Arama">
            <Stack.Screen name="Arama" component={AramaScreen} options={{ title: 'Uçuş Ara' }} />
            <Stack.Screen name="Sonuclar" component={SonuclarScreen} options={{ title: 'Sonuçlar' }} />
            <Stack.Screen name="KoltukSecim" component={KoltukSecimScreen} options={{ title: 'Koltuk Seçimi' }} />
            <Stack.Screen name="Sepet" component={SepetScreen} options={{ title: 'Sepet' }} />
            <Stack.Screen name="YolcuBilgileri" component={YolcuBilgileriScreen} options={{ title: 'Yolcu Bilgileri' }} />
            <Stack.Screen name="Bilet" component={BiletScreen} options={{ title: 'Bilet' }} />
            <Stack.Screen name="Biletlerim" component={BiletlerimScreen} options={{ title: 'Biletlerim' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </SepetProvider>
      <StatusBar style="auto" />
    </SQLiteProvider>
  );
}
