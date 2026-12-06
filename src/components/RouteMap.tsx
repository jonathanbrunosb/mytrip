import MapView, { Marker, Polyline } from 'react-native-maps';
import { useTheme } from '../theme.ts';
import type { Place } from '../types.ts';

/** iOS/Android: mapa nativo (Apple Maps no iOS; Google Maps no Android, que exige chave em app.json). */
export default function RouteMap({ hotel, stops }: { hotel: Place; stops: Place[] }) {
  const t = useTheme(), pts = [hotel, ...stops];
  const lats = pts.map(p => p.lat), lngs = pts.map(p => p.lng);
  const region = { latitude: (Math.min(...lats) + Math.max(...lats)) / 2, longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2, latitudeDelta: (Math.max(...lats) - Math.min(...lats)) * 1.5 + 0.02, longitudeDelta: (Math.max(...lngs) - Math.min(...lngs)) * 1.5 + 0.02 };
  return (
    <MapView style={{ height: 300, borderRadius: 12 }} region={region}>
      <Polyline coordinates={pts.map(p => ({ latitude: p.lat, longitude: p.lng }))} strokeColor={t.accent} strokeWidth={3} lineDashPattern={[8, 6]} />
      {pts.map((p, i) => <Marker key={i} coordinate={{ latitude: p.lat, longitude: p.lng }} title={i ? `${i}. ${p.name}` : p.name} pinColor={i ? t.navy : t.accent} />)}
    </MapView>
  );
}
