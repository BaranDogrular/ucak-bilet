import { StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, G, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';
import { koltukOzellikleri } from '../utils/koltukOzellikleri';
import { ortak, renkler, yazi } from '../theme';

// Pencereden görünen gökyüzü; kanat üstündeyse kanat manzarayı kapatır
function Manzara({ cx, cy, rx, ry, kanat, solTaraf }) {
  // Kanat gövdeden dışarı uzanır: sol pencerede sağ alttan sola, sağ pencerede tersi
  const kanatNoktalari = solTaraf
    ? `${cx + rx},${cy + ry * 0.1} ${cx - rx},${cy + ry * 0.6} ${cx - rx},${cy + ry} ${cx + rx},${cy + ry}`
    : `${cx - rx},${cy + ry * 0.1} ${cx + rx},${cy + ry * 0.6} ${cx + rx},${cy + ry} ${cx - rx},${cy + ry}`;
  return (
    <>
      <Defs>
        <ClipPath id={`pencere${cx}`}>
          <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        </ClipPath>
        <LinearGradient id="gok" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={renkler.zeminAcik} />
          <Stop offset="1" stopColor={renkler.seftali} />
        </LinearGradient>
      </Defs>
      <G clipPath={`url(#pencere${cx})`}>
        <Rect x={cx - rx} y={cy - ry} width={rx * 2} height={ry * 2} fill="url(#gok)" />
        <Rect x={cx - rx} y={cy + ry * 0.5} width={rx * 2} height={ry} fill="#3A3F7A" />
        <Ellipse cx={cx - rx * 0.3} cy={cy - ry * 0.4} rx={rx * 0.4} ry={ry * 0.13} fill={renkler.lila} opacity={0.8} />
        <Ellipse cx={cx + rx * 0.35} cy={cy - ry * 0.1} rx={rx * 0.3} ry={ry * 0.1} fill={renkler.lila} opacity={0.6} />
        {kanat && <Polygon points={kanatNoktalari} fill="#4A5175" />}
      </G>
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={renkler.zemin} strokeWidth={5} />
    </>
  );
}

// Öndeki koltuğun sırtı
function KoltukSirti({ x, genislik }) {
  return (
    <G>
      <Rect x={x} y={70} width={genislik} height={80} rx={10} fill={renkler.zeminAcik} />
      <Rect x={x + genislik * 0.2} y={58} width={genislik * 0.6} height={22} rx={6} fill="#232857" />
    </G>
  );
}

// Seçilen koltuktan bakıldığında görülen manzaranın basit çizimi
export default function KoltukGorunumu({ koltuk }) {
  const o = koltukOzellikleri(koltuk);

  const bilgiler = [];
  if (o.konum === 'pencere') bilgiler.push('Pencere kenarı');
  if (o.konum === 'orta') bilgiler.push('Orta koltuk');
  if (o.konum === 'koridor') bilgiler.push('Koridor kenarı');
  if (o.acilCikis) bilgiler.push('Acil çıkış — ekstra bacak mesafesi');
  if (o.kanatUstu) bilgiler.push('Kanat üstü — manzara kısıtlı');
  if (o.tuvaleteYakin) bilgiler.push('Tuvalete yakın');

  return (
    <View style={styles.kutu}>
      <Text style={styles.baslik}>{koltuk} koltuğundan görünüm</Text>
      <Svg style={styles.cizim} width="100%" height={150} viewBox="0 0 300 150">
        {/* Kabin duvarı */}
        <Rect width={300} height={150} fill="#151B33" />

        {o.konum === 'pencere' && (
          <Manzara cx={150} cy={75} rx={55} ry={65} kanat={o.kanatUstu} solTaraf={o.solTaraf} />
        )}

        {o.konum === 'orta' && (
          <>
            <Manzara cx={o.solTaraf ? 30 : 270} cy={50} rx={18} ry={24} kanat={o.kanatUstu} solTaraf={o.solTaraf} />
            <KoltukSirti x={70} genislik={75} />
            <KoltukSirti x={155} genislik={75} />
          </>
        )}

        {o.konum === 'koridor' && (
          <>
            {/* Koridor halısı, tarafa göre sağda veya solda */}
            <Polygon
              points={o.solTaraf ? '170,150 300,150 300,60 230,60' : '0,150 130,150 70,60 0,60'}
              fill={renkler.lila}
              opacity={0.2}
            />
            <KoltukSirti x={o.solTaraf ? 40 : 170} genislik={90} />
          </>
        )}

        {/* Acil çıkış işareti */}
        {o.acilCikis && (
          <Rect x={o.solTaraf ? 10 : 250} y={8} width={40} height={16} rx={3} fill={renkler.seftali} />
        )}
      </Svg>
      {bilgiler.map((bilgi) => (
        <Text key={bilgi} style={styles.bilgi}>• {bilgi}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: { gap: 4 },
  baslik: { fontFamily: yazi.baslik, fontSize: 18, color: renkler.metin },
  cizim: { borderRadius: 18, overflow: 'hidden', marginVertical: 4 },
  bilgi: { ...ortak.etiket, fontSize: 13 },
});
