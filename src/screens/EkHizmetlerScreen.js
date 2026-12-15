import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Buton from '../components/Buton';
import SepetCubugu from '../components/SepetCubugu';
import { useSepet } from '../context/SepetContext';
import { BAGAJ_SECENEKLERI, YEMEK_SECENEKLERI, ogeFiyati } from '../utils/ekHizmetler';
import { bosluk, kose, ortak, renkler, yazi } from '../theme';

// Bir ek hizmet grubu: başlık + hap şeklinde seçenekler
function SecenekGrubu({ baslik, aciklama, secenekler, secili, onSec }) {
  return (
    <View style={[ortak.camKart, styles.grup]}>
      <Text style={ortak.baslik}>{baslik}</Text>
      <Text style={ortak.etiket}>{aciklama}</Text>
      <View style={styles.haplar}>
        {secenekler.map((s) => {
          const aktif = s.ad === secili.ad;
          return (
            <Pressable key={s.ad} onPress={() => onSec(s)} style={[styles.hap, aktif && styles.hapAktif]}>
              <Text style={[styles.hapYazi, aktif && styles.hapYaziAktif]}>{s.ad}</Text>
              {s.fiyat > 0 && <Text style={[styles.hapFiyat, aktif && styles.hapYaziAktif]}>{s.fiyat} ₺</Text>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function EkHizmetlerScreen({ navigation, route }) {
  const { sefer, koltuk } = route.params;
  const [bagaj, setBagaj] = useState(BAGAJ_SECENEKLERI[0]);
  const [yemek, setYemek] = useState(YEMEK_SECENEKLERI[0]);
  const { sepeteEkle } = useSepet();

  const toplam = ogeFiyati({ sefer, bagaj, yemek });

  return (
    <View style={ortak.ekran}>
      <ScrollView contentContainerStyle={ortak.icerik}>
        <Text style={ortak.etiket}>
          {sefer.firma} · {sefer.kalkis_saati} → {sefer.varis_saati} · Koltuk {koltuk}
        </Text>
        <Text style={ortak.buyukBaslik}>
          Yolculuğunu <Text style={styles.vurgu}>tamamla</Text>
        </Text>
        <SecenekGrubu
          baslik="Ek bagaj"
          aciklama="Kabin bagajına ek olarak teslim edilen bagaj"
          secenekler={BAGAJ_SECENEKLERI}
          secili={bagaj}
          onSec={setBagaj}
        />
        <SecenekGrubu
          baslik="Yemek"
          aciklama="Uçuş sırasında servis edilir"
          secenekler={YEMEK_SECENEKLERI}
          secili={yemek}
          onSec={setYemek}
        />
      </ScrollView>

      <View style={ortak.altPanel}>
        <Buton
          baslik={`Sepete Ekle · ${toplam} ₺`}
          onPress={() => {
            sepeteEkle(sefer, koltuk, bagaj, yemek);
            navigation.navigate('Sepet');
          }}
        />
      </View>
      <SepetCubugu />
    </View>
  );
}

const styles = StyleSheet.create({
  vurgu: { fontFamily: yazi.baslikItalik, color: renkler.seftali },
  grup: { gap: bosluk.s },
  haplar: { flexDirection: 'row', flexWrap: 'wrap', gap: bosluk.s, marginTop: bosluk.xs },
  hap: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: kose.hap,
    borderWidth: 1,
    borderColor: renkler.camKenar,
    backgroundColor: renkler.cam,
    alignItems: 'center',
  },
  hapAktif: { borderColor: renkler.seftali, backgroundColor: 'rgba(255,159,122,0.15)' },
  hapYazi: { fontFamily: yazi.normal, fontSize: 13, color: renkler.metinSoluk },
  hapFiyat: { fontFamily: yazi.ince, fontSize: 11, color: renkler.metinSoluk },
  hapYaziAktif: { fontFamily: yazi.kalin, color: renkler.seftali },
});
