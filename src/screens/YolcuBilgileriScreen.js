import { Formik } from 'formik';
import * as Yup from 'yup';
import { Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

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
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {alanlar.map((alan) => (
            <View key={alan.ad}>
              <Text style={styles.etiket}>{alan.etiket}</Text>
              <TextInput
                style={styles.girdi}
                value={values[alan.ad]}
                onChangeText={handleChange(alan.ad)}
                onBlur={handleBlur(alan.ad)}
                keyboardType={alan.klavye || 'default'}
                maxLength={alan.maxLength}
                autoCapitalize={alan.ad === 'email' ? 'none' : 'words'}
              />
              {touched[alan.ad] && errors[alan.ad] && <Text style={styles.hata}>{errors[alan.ad]}</Text>}
            </View>
          ))}
          <Button title="Satın Al" onPress={handleSubmit} />
        </ScrollView>
      )}
    </Formik>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  etiket: { fontWeight: 'bold', marginBottom: 4 },
  girdi: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, fontSize: 16 },
  hata: { color: 'red', marginTop: 4 },
});
