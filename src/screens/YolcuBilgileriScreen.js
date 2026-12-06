import { Formik } from 'formik';
import * as Yup from 'yup';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Buton from '../components/Buton';
import SepetCubugu from '../components/SepetCubugu';
import { kose, ortak, renkler, yazi } from '../theme';

const dogrulama = Yup.object({
  ad: Yup.string().trim().required('Ad zorunludur'),
  soyad: Yup.string().trim().required('Soyad zorunludur'),
  tc: Yup.string()
    .matches(/^\d{11}$/, 'TC kimlik no 11 haneli olmalıdır')
    .required('TC kimlik no zorunludur'),
  telefon: Yup.string()
    .matches(/^0?5\d{9}$/, 'Geçerli bir telefon girin (5XX XXX XX XX)')
    .required('Telefon zorunludur'),
  email: Yup.string().email('Geçerli bir e-posta girin').required('E-posta zorunludur'),
});

const alanlar = [
  { ad: 'ad', etiket: 'Ad' },
  { ad: 'soyad', etiket: 'Soyad' },
  { ad: 'tc', etiket: 'TC Kimlik No', klavye: 'number-pad', maxLength: 11 },
  { ad: 'telefon', etiket: 'Telefon', klavye: 'phone-pad', maxLength: 11 },
  { ad: 'email', etiket: 'E-posta', klavye: 'email-address' },
];

export default function YolcuBilgileriScreen({ navigation }) {
  return (
    <Formik
      initialValues={{ ad: '', soyad: '', tc: '', telefon: '', email: '' }}
      validationSchema={dogrulama}
      onSubmit={(yolcu) => navigation.navigate('Bilet', { yolcu })}
    >
      {({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
        <View style={ortak.ekran}>
          <ScrollView style={ortak.ekran} contentContainerStyle={ortak.icerik} keyboardShouldPersistTaps="handled">
            {alanlar.map((alan) => (
              <View key={alan.ad}>
                <Text style={[ortak.etiket, styles.etiket]}>{alan.etiket}</Text>
                <TextInput
                  style={styles.girdi}
                  value={values[alan.ad]}
                  onChangeText={handleChange(alan.ad)}
                  onBlur={handleBlur(alan.ad)}
                  keyboardType={alan.klavye || 'default'}
                  maxLength={alan.maxLength}
                  autoCapitalize={alan.ad === 'email' ? 'none' : 'words'}
                  placeholderTextColor={renkler.metinSoluk}
                  selectionColor={renkler.seftali}
                />
                {touched[alan.ad] && errors[alan.ad] && <Text style={styles.hata}>{errors[alan.ad]}</Text>}
              </View>
            ))}
            <View style={{ marginTop: 8 }}>
              <Buton baslik="Satın Al" onPress={handleSubmit} />
            </View>
          </ScrollView>
          <SepetCubugu />
        </View>
      )}
    </Formik>
  );
}

const styles = StyleSheet.create({
  etiket: { marginBottom: 6 },
  girdi: {
    backgroundColor: renkler.cam,
    borderWidth: 1,
    borderColor: renkler.camKenar,
    borderRadius: kose.kart,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: yazi.normal,
    color: renkler.metin,
  },
  hata: { fontFamily: yazi.normal, fontSize: 12, color: renkler.hata, marginTop: 4 },
});
