import { StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, G, Polygon, Rect } from 'react-native-svg';
import { koltukOzellikleri } from '../utils/koltukOzellikleri';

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
      </Defs>
      <G clipPath={`url(#pencere${cx})`}>
        <Rect x={cx - rx} y={cy - ry} width={rx * 2} height={ry * 2} fill="#87ceeb" />
        <Rect x={cx - rx} y={cy + ry * 0.5} width={rx * 2} height={ry} fill="#6ab04c" />
        <Ellipse cx={cx - rx * 0.3} cy={cy - ry * 0.4} rx={rx * 0.4} ry={ry * 0.13} fill="#fff" />
        <Ellipse cx={cx + rx * 0.35} cy={cy - ry * 0.1} rx={rx * 0.3} ry={ry * 0.1} fill="#fff" />
        {kanat && <Polygon points={kanatNoktalari} fill="#95a5a6" />}
      </G>
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#999" strokeWidth={5} />
    </>
  );
}

// Öndeki koltuğun sırtı
function KoltukSirti({ x, genislik }) {
  return (
    <G>
      <Rect x={x} y={70} width={genislik} height={80} rx={10} fill="#34495e" />
      <Rect x={x + genislik * 0.2} y={58} width={genislik * 0.6} height={22} rx={6} fill="#2c3e50" />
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
      <Text style={styles.baslik}>Koltuk {koltuk}</Text>
      <Svg width="100%" height={150} viewBox="0 0 300 150">
        {/* Kabin duvarı */}
        <Rect width={300} height={150} fill="#e0e0e0" />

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
              fill="#8e44ad"
              opacity={0.5}
            />
            <KoltukSirti x={o.solTaraf ? 40 : 170} genislik={90} />
          </>
        )}

        {/* Acil çıkış işareti */}
        {o.acilCikis && (
          <Rect x={o.solTaraf ? 10 : 250} y={8} width={40} height={16} rx={3} fill="#27ae60" />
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
  baslik: { fontSize: 16, fontWeight: 'bold' },
  bilgi: { fontSize: 13, color: '#444' },
});
