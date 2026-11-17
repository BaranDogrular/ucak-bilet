# Uçak Bileti Uygulaması — Proje Notları

Mobil Programlama dersi için öğrenci ödevi. React Native (Expo) ile basit bir uçak bileti uygulaması.
**Amaç sadelik:** kod okunabilir ve anlaşılır olmalı, gereksiz soyutlama/kütüphane eklenmemeli.

## Teknoloji

- Expo SDK 58, **blank template, JavaScript** (TypeScript yok)
- Navigasyon: **React Navigation (native stack)** — `@react-navigation/native`, `@react-navigation/native-stack`
  - `AGENTS.md` içindeki Expo Router / `src/app` / TypeScript önerileri bu projede **geçerli değil**.
- Veritabanı: `expo-sqlite` (yerel SQLite)
- Form: `formik` + `yup`
- Seçim bileşenleri: `@react-native-picker/picker`, `@react-native-community/datetimepicker`
- Sepet durumu: React **Context API**
- Bilet çıktısı: `expo-print` (yazdır / PDF) + `expo-sharing` (PDF paylaş)
- Çizim: `react-native-svg` (koltuk haritası, koltuktan görünüm önizlemesi)

Paket eklerken her zaman `npx expo install <paket>` kullan.
Çalıştırma: `npx expo start` (Expo Go ile test edilebilir).

## Ekran Akışı

Arama → Sonuçlar → Koltuk Seçimi (koltuktan görünüm önizlemesi) → Sepet → Yolcu Bilgileri → Bilet (kaydet, yazdır, PDF) → Biletlerim

## Veritabanı Şeması (expo-sqlite)

| Tablo | Alanlar |
|---|---|
| `iller` | id, ad — İSTANBUL, ANKARA, İZMİR, ANTALYA |
| `havayolu_firmalari` | id, ad — THY, PEGASUS, ANADOLUJET |
| `ucak_seferleri` | id, havayolu_id, nereden_il_id, nereye_il_id, kalkis_havalimani, varis_havalimani, kalkis_tarihi, kalkis_saati, varis_tarihi, varis_saati, fiyat |
| `rezervasyonlar` | id, pnr, sefer_id, koltuk, ad, soyad, tc, telefon, email |

- Tarihler `YYYY-MM-DD`, saatler `HH:MM` metni olarak tutulur.
- Dolu koltuklar **sefere göre** hesaplanır: `rezervasyonlar` içinde aynı `sefer_id` ile kayıtlı koltuklar. `(sefer_id, koltuk)` benzersizdir.

## Sepet ve Yolcu Kuralları

- **Tek yolcu.** Yolcu bilgileri tek formda, bir kez alınır.
- Sepete **birden fazla sefer** eklenebilir (ör. gidiş-dönüş); her sefer için **bir koltuk** seçilir.
- Satın almada sepetteki her sefer için ayrı bir `rezervasyonlar` satırı yazılır; hepsi aynı yolcu bilgilerini ve aynı PNR'yi taşır.

## Uçak Koltuk Düzeni

- 20 sıra, her sırada `A B C | koridor | D E F` (koltuk kodu: `12C`).
- A ve F **pencere**, B ve E **orta**, C ve D **koridor**.
- 9–10. sıralar: **acil çıkış** (ekstra bacak mesafesi).
- 8–12. sıralar: **kanat üstü** (manzara kısıtlı).
- 19–20. sıralar: **tuvalete yakın**.
- Koltuktan görünüm önizlemesi bu özelliklere göre çizilir (pencere/kanat/koridor).

## Klasör Yapısı

```
App.js                  # NavigationContainer + Stack + SepetProvider
src/
  db/database.js        # tablo oluşturma, örnek veri, sorgu fonksiyonları
  context/SepetContext.js
  screens/              # AramaScreen, SonuclarScreen, KoltukSecimScreen, SepetScreen,
                        # YolcuBilgileriScreen, BiletScreen, BiletlerimScreen
  components/           # SeferKarti, KoltukHaritasi, KoltukGorunumu
  utils/                # pnrUret.js, biletHtml.js (expo-print şablonu)
```

## Kurallar

- Dosya, değişken ve ekran adları Türkçe (ASCII karakterlerle: `ucak_seferleri`, `SepetContext`).
- Kullanıcıya görünen metinler Türkçe.
- SQL sorgularında her zaman parametre (`?`) kullan, string birleştirme yapma.
