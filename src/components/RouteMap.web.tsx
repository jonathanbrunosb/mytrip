import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme.ts';
import type { Place } from '../types.ts';

/** Web: mapa esquemático projetado das coordenadas reais (o Google Maps JS exige chave e cobrança; fica para produção). */
export default function RouteMap({ hotel, stops }: { hotel: Place; stops: Place[] }) {
  const t = useTheme(), [w, setW] = useState(0), h = 300, pad = 28, pts = [hotel, ...stops];
  const lats = pts.map(p => p.lat), lngs = pts.map(p => p.lng);
  const [mx, Mx, my, My] = [Math.min(...lngs), Math.max(...lngs), Math.min(...lats), Math.max(...lats)];
  const sc = Math.min((w - pad * 2) / (Mx - mx || 0.01), (h - pad * 2) / (My - my || 0.01));
  const X = (p: Place) => pad + (p.lng - mx) * sc + (w - pad * 2 - (Mx - mx) * sc) / 2;
  const Y = (p: Place) => h - pad - (p.lat - my) * sc - (h - pad * 2 - (My - my) * sc) / 2;
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height: h, borderRadius: 16, overflow: 'hidden', backgroundColor: t.surface, borderWidth: 1, borderColor: t.line }}>
      {w > 0 && (
        <Svg width={w} height={h}>
          <Path d={pts.map((p, i) => `${i ? 'L' : 'M'}${X(p)} ${Y(p)}`).join(' ')} stroke={t.accent} strokeWidth={3} strokeDasharray="7 6" fill="none" strokeLinecap="round" />
          {pts.map((p, i) => (
            <G key={i} transform={`translate(${X(p)},${Y(p)})`}>
              <Circle r={13} fill={i ? t.brand : t.accent} stroke="#fff" strokeWidth={2} />
              <SvgText fill="#fff" fontSize={12} fontWeight="800" textAnchor="middle" y={4.5}>{i ? String(i) : 'H'}</SvgText>
            </G>
          ))}
        </Svg>
      )}
    </View>
  );
}
