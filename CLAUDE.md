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
- Tasarım: `expo-linear-gradient` (buton geçişi), `expo-font` + `@expo-google-fonts/fraunces`, `/sora`, `/jetbrains-mono`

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
| `son_aramalar` | id, nereden_il_id, nereye_il_id, tarih — en yeni 3 arama tutulur |

- Tarihler `YYYY-MM-DD`, saatler `HH:MM` metni olarak tutulur.
- **Sürüm:** `database.js` içindeki `VERITABANI_SURUMU` (`PRAGMA user_version`). Tablo yapısı veya örnek veri her değiştiğinde **bir artırılmalı**; uygulama açılınca eski sürümlü veritabanı silinip yeniden kurulur. Elle sıfırlama: Biletlerim ekranının altındaki "Veritabanını sıfırla".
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
  components/           # SeferKarti (+ RotaYayi), KoltukHaritasi, KoltukGorunumu, Buton
  utils/                # pnrUret.js, biletHtml.js (expo-print şablonu)
  theme.js              # renkler, yazı tipleri, boşluk/köşe, ortak stiller
```

## Plan

1. Veritabanı: tablolar + örnek veriler (test için geçici App.js ekranı) ✅
2. Navigasyon: App.js içinde Stack + boş ekranlar ✅
3. Arama: Picker (nereden/nereye) + DateTimePicker (tarih) ✅
4. Sonuçlar: sefer listesi (firma, saat, fiyat) ✅
5. Koltuk Seçimi: SVG koltuk haritası + koltuktan görünüm önizlemesi, dolu koltuklar seçilemez ✅
6. Sepet: Context ile ekle/çıkar, toplam fiyat ✅
7. Yolcu Bilgileri: Formik + Yup (TC 11 hane, e-posta, telefon) ✅
8. Bilet: PNR üret, kaydet, yazdır, PDF paylaş ✅
9. Biletlerim: rezervasyonları listele ✅
10. Tasarım: theme.js + fontlar + tüm ekranları "Gece Uçuşu"na uyarla ✅

## Tasarım Rehberi — "Gece Uçuşu"

Seçilen konsept: `tasarimlar/index.html` → 3. konsept. Yeni ekran/bileşenler buna göre yapılır.

**Fikir:** Gece mavisi zemin, yarı saydam "cam" kartlar, lila→şeftali vurgular; şehir adları zarif serif ile. Sakin, şık, dergi sayfası hissi.

**Renkler**

| Ad | Hex | Kullanım |
|---|---|---|
| zemin | `#0B1020` | ekran arka planı |
| zeminAcik | `#2A2F6B` | üst köşedeki radyal parıltı |
| lila | `#8B9CFF` | vurgu, boş koltuk, rota çizgisi, kodlar (IST) |
| seftali | `#FF9F7A` | seçili öğe, fiyat, italik vurgu |
| metin | `#E8EAF6` | ana metin, açık bilet alt şeridi |
| metinSoluk | `#9AA3C7` | etiket, ikincil metin |
| cam | `rgba(255,255,255,0.06)` + kenar `rgba(255,255,255,0.12)` | kartlar |

**Yazı tipleri** (`@expo-google-fonts/*`, App.js'te `useFonts` ile yüklenir; özel fontta `fontWeight` kullanma, `fontFamily` ile ağırlık seç)

| Rol | Font |
|---|---|
| Başlık, şehir adı, saat | `Fraunces_500Medium` (vurgu kelime: `Fraunces_500Medium_Italic`, şeftali) |
| Arayüz metni | `Sora_300Light` (gövde), `Sora_400Regular` (etiket), `Sora_600SemiBold` (kalın/buton) |
| PNR kodu | `JetBrainsMono_700Bold` |

**Boşluk ve köşe** (`bosluk`, `kose`)

- Boşluk: xs 4 · s 8 · m 14 · l 20 · xl 28 → ekran kenarı 20, kart içi 16, öğeler arası 14.
- Köşe: küçük 8 · kart 18 · büyük (bilet) 26 · hap 999 (butonlar).

**Kart stili (`ortak.camKart`):** arka plan `rgba(255,255,255,0.06)`, 1px kenar `rgba(255,255,255,0.12)`, köşe 18, iç boşluk 16. Gölge yok. `expo-blur` yalnızca gerçekten gerekirse eklenir.

**Buton stili (`components/Buton.js`):**
- `tur="ana"`: `expo-linear-gradient` ile lila→şeftali yatay geçiş, yazı `#0B1020` Sora 600 15px, dikey iç boşluk 15, hap köşe.
- `tur="ikincil"`: saydam, 1px `rgba(255,255,255,0.25)` kenar, yazı `#E8EAF6`.
- Basılınca opaklık 0.8, pasifken 0.4.

**Diğer:**
- Koltuk: boş = lila %18 dolgu + lila kenar; dolu = çok soluk beyaz; seçili = şeftali; acil çıkış = şeftali kenar.
- Bilet: üstte lila tonlu cam kart (firma, şehirler arası kesikli yay + şeftali nokta, yolcu/koltuk/fiyat), altta açık `#E8EAF6` şerit (PNR).
- Emoji ikon yok; gerekirse SVG.

**React Native kuralları:**
- Renkler ve ortak stiller **`src/theme.js`** içinde (`renkler`, `gecis`, `yazi`, `bosluk`, `kose`, `ortak`). Ekranlarda sabit hex yazma, buradan al.
- Navigasyon başlığı ve ekran zemini App.js'teki koyu tema (`navTema`) ile gelir; StatusBar `light`.

## Çalışma Kuralları

- Cevaplar kısa olsun. Yapılan değişiklik 2-3 cümleyle özetlensin, uzun açıklama yapılmasın.
- Gerekmedikçe tüm proje baştan okunmasın, sadece o adımla ilgili dosyalarla çalışılsın.
- `npx expo start` veya sürekli çalışan başka bir komut çalıştırılmasın. Kullanıcı uygulamayı ayrı terminalde çalıştırıp telefonda test ediyor.
- Plandaki adımlar tek tek yapılsın. Her adım bitince durulsun ve kullanıcının testi beklensin. Kullanıcı "tamam" demeden sonraki adıma geçilmesin.
- Kullanıcı "tamam" deyince o adım kısa bir mesajla commit edilsin.
- Her commit'ten sonra kullanıcıya şu hatırlatılsın: "/clear yazıp sıradaki adım için 'X. adıma başla' diyebilirsin".
- Plandaki tamamlanan adımların yanına ✅ konsun; /clear sonrası nerede kalındığı buradan anlaşılsın.
- Hata düzeltirken sadece ilgili kısım değiştirilsin, çalışan kod baştan yazılmasın.

## Kod Kuralları

- Dosya, değişken ve ekran adları Türkçe (ASCII karakterlerle: `ucak_seferleri`, `SepetContext`).
- Kullanıcıya görünen metinler Türkçe.
- SQL sorgularında her zaman parametre (`?`) kullan, string birleştirme yapma.
