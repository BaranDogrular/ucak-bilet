import { useWindowDimensions } from 'react-native';
import Svg, { G, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { HARFLER, SIRA_SAYISI } from '../utils/koltukOzellikleri';
import { renkler } from '../theme';

// Ölçüler (SVG birimi). Çizim ekran genişliğine göre ölçeklenir.
const KOLTUK = 30;
const ARALIK = 6;
const KORIDOR = 28;
const KENAR = 40; // gövde dışında kanatlara yer
const UST = 70; // burun + harf başlıkları
const GENISLIK = KENAR * 2 + 6 * KOLTUK + 4 * ARALIK + KORIDOR;
const YUKSEKLIK = UST + SIRA_SAYISI * (KOLTUK + ARALIK) + 50;

function koltukX(i) {
  return KENAR + i * (KOLTUK + ARALIK) + (i >= 3 ? KORIDOR - ARALIK : 0);
}

function siraY(sira) {
  return UST + (sira - 1) * (KOLTUK + ARALIK);
}

export default function KoltukHaritasi({ doluKoltuklar, seciliKoltuk, onSec }) {
  const { width } = useWindowDimensions();
  const ekranGenislik = Math.min(width - 24, 380);
  const kanatUst = siraY(8);
  const kanatAlt = siraY(12) + KOLTUK;

  return (
    <Svg
      width={ekranGenislik}
      height={(ekranGenislik * YUKSEKLIK) / GENISLIK}
      viewBox={`0 0 ${GENISLIK} ${YUKSEKLIK}`}
    >
      {/* Kanatlar (8-12. sıralar) */}
      <Polygon points={`30,${kanatUst} 0,${kanatUst + 40} 0,${kanatAlt} 30,${kanatAlt}`} fill={renkler.zeminAcik} />
      <Polygon
        points={`${GENISLIK - 30},${kanatUst} ${GENISLIK},${kanatUst + 40} ${GENISLIK},${kanatAlt} ${GENISLIK - 30},${kanatAlt}`}
        fill={renkler.zeminAcik}
      />

      {/* Gövde */}
      <Rect x={30} y={0} width={GENISLIK - 60} height={YUKSEKLIK} rx={60} fill="#151B33" stroke={renkler.camKenar} />

      {/* Acil çıkış kapıları (9-10. sıralar) */}
      <Rect x={27} y={siraY(9)} width={6} height={2 * KOLTUK + ARALIK} fill={renkler.seftali} />
      <Rect x={GENISLIK - 33} y={siraY(9)} width={6} height={2 * KOLTUK + ARALIK} fill={renkler.seftali} />

      {/* Harf başlıkları */}
      {HARFLER.map((harf, i) => (
        <SvgText key={harf} x={koltukX(i) + KOLTUK / 2} y={UST - 10} fontSize={12} textAnchor="middle" fill={renkler.metinSoluk}>
          {harf}
        </SvgText>
      ))}

      {Array.from({ length: SIRA_SAYISI }, (_, s) => {
        const sira = s + 1;
        const y = siraY(sira);
        return (
          <G key={sira}>
            <SvgText x={GENISLIK / 2} y={y + 19} fontSize={11} textAnchor="middle" fill="#6B7499">
              {sira}
            </SvgText>
            {HARFLER.map((harf, i) => {
              const kod = `${sira}${harf}`;
              const dolu = doluKoltuklar.includes(kod);
              const secili = kod === seciliKoltuk;
              let dolgu = 'rgba(139,156,255,0.18)'; // boş
              let kenar = sira === 9 || sira === 10 ? renkler.seftali : 'rgba(139,156,255,0.5)';
              if (dolu) {
                dolgu = 'rgba(255,255,255,0.04)';
                kenar = 'rgba(255,255,255,0.08)';
              }
              if (secili) dolgu = kenar = renkler.seftali;
              return (
                <Rect
                  key={kod}
                  x={koltukX(i)}
                  y={y}
                  width={KOLTUK}
                  height={KOLTUK}
                  rx={6}
                  fill={dolgu}
                  stroke={kenar}
                  strokeWidth={1.5}
                  onPress={dolu ? undefined : () => onSec(kod)}
                />
              );
            })}
          </G>
        );
      })}

      {/* Tuvalet (20. sıranın arkası) */}
      <Rect x={GENISLIK / 2 - 30} y={siraY(SIRA_SAYISI) + 42} width={60} height={24} rx={4} fill={renkler.cam} stroke={renkler.camKenar} />
      <SvgText x={GENISLIK / 2} y={siraY(SIRA_SAYISI) + 59} fontSize={12} textAnchor="middle" fill={renkler.metinSoluk}>
        WC
      </SvgText>
    </Svg>
  );
}
