import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { useTheme } from '../theme.ts';
import type { Place } from '../types.ts';

/**
 * Web: mapa real com Leaflet + OpenStreetMap (gratuito, sem chave).
 * Marcadores são divIcons (HTML/CSS), não imagens: não dependem dos PNGs padrão do Leaflet, que quebram em bundlers.
 */
const pin = (label: string, bg: string) => L.divIcon({
  className: '',
  html: `<div style="width:28px;height:28px;border-radius:50%;background:${bg};color:#fff;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font:700 13px system-ui,sans-serif">${label}</div>`,
  iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -14],
});

function Fit({ pts }: { pts: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (pts.length === 1) map.setView(pts[0], 14);
    else map.fitBounds(L.latLngBounds(pts), { padding: [32, 32], maxZoom: 15 });
  }, [map, JSON.stringify(pts)]);
  return null;
}

export default function RouteMap({ hotel, stops }: { hotel: Place; stops: Place[] }) {
  const t = useTheme();
  const all = [hotel, ...stops], pts = all.map(p => [p.lat, p.lng] as [number, number]);
  const icons = useMemo(() => all.map((_, i) => pin(i ? String(i) : 'H', i ? t.brand : t.accent)), [all.length, t.brand, t.accent]);
  return (
    <View style={{ height: 340, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: t.line }}>
      <MapContainer center={pts[0]} zoom={12} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' maxZoom={19} />
        <Polyline positions={pts} pathOptions={{ color: t.accent, weight: 4, dashArray: '8 8', opacity: 0.9 }} />
        {all.map((p, i) => (
          <Marker key={`${i}-${p.lat}-${p.lng}`} position={[p.lat, p.lng]} icon={icons[i]}>
            <Popup>{i ? `${i}. ` : ''}{p.name}</Popup>
          </Marker>
        ))}
        <Fit pts={pts} />
      </MapContainer>
    </View>
  );
}
