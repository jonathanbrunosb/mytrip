import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { searchPlaces } from '../lib/geocode.ts';
import { space, useTheme } from '../theme.ts';
import type { Place } from '../types.ts';
import { ActionList, Input, PrimaryButton } from './ui.tsx';

/** Campo de endereço com busca no OpenStreetMap; ao escolher um resultado, devolve nome, endereço e coordenadas. */
export default function PlaceSearch({ initial, near, onPick }: { initial?: string; near?: Pick<Place, 'lat' | 'lng'>; onPick: (p: Place) => void }) {
  const t = useTheme();
  const [q, setQ] = useState(initial ?? ''), [res, setRes] = useState<Place[] | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const run = async () => {
    setBusy(true); setErr('');
    try { const r = await searchPlaces(q, near); setRes(r); if (!r.length) setErr('Nada encontrado. Tente nome + cidade (ex.: "Levain Bakery New York").'); }
    catch { setErr('Busca indisponível agora. Você pode salvar sem localização.'); }
    setBusy(false);
  };
  return (
    <View style={{ gap: space(2) }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space(2) }}>
        <View style={{ flex: 1 }}><Input value={q} onChangeText={v => { setQ(v); setRes(null); }} placeholder="Endereço ou nome do lugar" returnKeyType="search" onSubmitEditing={run} /></View>
        <PrimaryButton kind="ghost" label="Buscar" onPress={run} disabled={busy || q.trim().length < 3} />
      </View>
      {busy && <ActivityIndicator color={t.brand} />}
      {err ? <Text style={{ color: t.muted, fontSize: 13 }}>{err}</Text> : null}
      {res && res.length > 0 && <ActionList actions={res.map(p => ({ icon: 'location-outline', label: p.address ?? p.name, onPress: () => { onPick(p); setRes(null); setQ(p.address ?? p.name); } }))} />}
      <Text style={{ color: t.muted, fontSize: 11 }}>Busca © colaboradores do OpenStreetMap</Text>
    </View>
  );
}
