import { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import RouteMap from '../../components/RouteMap';
import { Body, Button, Card, Chip, Field, H2, LinkText, Row, Screen } from '../../components/ui.tsx';
import { CITIES, TRAVELERS } from '../../data/seed.ts';
import { distanceKm, mapsUrl, recommendLeg, wazeUrl } from '../../lib/geo.ts';
import { useTrip } from '../../store.ts';
import { font, space, useTheme } from '../../theme.ts';
import type { Item } from '../../types.ts';

const weekday = (d: string) => new Date(`${d}T12:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }).replace('.', '');
const longDate = (d: string) => new Date(`${d}T12:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const hrs = (h: number) => h.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const km = (k: number) => k.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const ORIGIN: Partial<Record<Item['origin'], string>> = { instagram: 'do seu Instagram', voo: 'do voo', sugestao: 'das sugestões', manual: 'manual' };

export default function Roteiro() {
  const t = useTheme(), s = useTrip(), day = s.days[s.selectedDay], city = CITIES[day.city];
  const [editing, setEditing] = useState<{ item?: Item } | null>(null);
  let prev = city.hotel, totalKm = 0;
  const legs = day.items.map(it => { const km = distanceKm(prev, it.place); totalKm += km; prev = it.place; return { km, leg: recommendLeg(km, day.city, TRAVELERS.length) }; });
  const hours = day.items.reduce((a, i) => a + i.durationMin, 0) / 60, cost = day.items.reduce((a, i) => a + i.costUsd, 0);

  return (
    <Screen title="Orlando + Nova York" subtitle="18 a 25 de dezembro de 2026 · 4 viajantes">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(2) }}>
        {s.days.map((d, i) => {
          const on = i === s.selectedDay;
          return (
            <Pressable key={d.date} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => s.selectDay(i)}
              style={{ minWidth: 88, padding: space(3), borderRadius: 12, backgroundColor: on ? t.navy : t.surface, borderWidth: 1, borderColor: on ? t.navy : t.line }}>
              <Text style={{ color: on ? '#B9C2D3' : t.muted, fontSize: 12, fontWeight: '700' }}>{CITIES[d.city].name}</Text>
              <Text style={{ color: on ? '#fff' : t.ink, fontSize: 18, fontWeight: '800' }}>{weekday(d.date)}</Text>
              <Text style={{ color: on ? '#B9C2D3' : t.muted, fontSize: 12 }}>{d.items.length ? `${d.items.length} paradas` : 'livre'}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(4) }}>
        <Card style={{ flexGrow: 1.2, flexBasis: 360 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flexShrink: 1 }}><H2>{longDate(day.date)}</H2><Body muted>{hrs(hours)} h programadas · ~US$ {cost} · {km(totalKm)} km</Body></View>
            <Row><Button kind="ghost" label="Dia livre" onPress={() => s.freeDay(s.selectedDay)} disabled={!day.items.length} /><Button label="Adicionar" onPress={() => setEditing({})} /></Row>
          </Row>
          {hours > 11 && <View style={{ marginTop: space(3) }}><Chip tone="accent" label="Dia longo: mais de 11 h programadas" /></View>}
          {!day.items.length && <Body muted style={{ marginTop: space(4) }}>Dia sem programação. Adicione uma parada ou traga uma das Sugestões.</Body>}
          {day.items.map((it, i) => (
            <View key={it.id} style={{ marginTop: space(3), paddingTop: space(3), borderTopWidth: 1, borderTopColor: t.line }}>
              <Text style={{ color: t.muted, fontSize: 12, marginBottom: space(2) }}>{km(legs[i].km)} km · {legs[i].leg.label}</Text>
              <View style={{ flexDirection: 'row', gap: space(3) }}>
                <Text style={{ color: t.ink, fontSize: 18, fontWeight: '800', width: 56 }}>{it.time}</Text>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: t.ink, fontSize: font.h3, fontWeight: '700' }}>{i + 1}. {it.place.name}</Text>
                  <Body muted>{[it.place.address, `${hrs(it.durationMin / 60)} h`, it.costUsd ? `~US$ ${it.costUsd}` : null].filter(Boolean).join(' · ')}</Body>
                  {ORIGIN[it.origin] && <Chip tone={it.origin === 'instagram' ? 'ig' : undefined} label={ORIGIN[it.origin]!} />}
                  <Row style={{ marginTop: 4, gap: 6 }}>
                    <Button small kind="ghost" label="↑" accessibilityLabel="Subir" disabled={i === 0} onPress={() => s.moveItem(s.selectedDay, i, -1)} />
                    <Button small kind="ghost" label="↓" accessibilityLabel="Descer" disabled={i === day.items.length - 1} onPress={() => s.moveItem(s.selectedDay, i, 1)} />
                    <Button small kind="ghost" label="Editar" onPress={() => setEditing({ item: it })} />
                    <LinkText label="Google Maps" onPress={() => Linking.openURL(mapsUrl(it.place))} />
                    <LinkText label="Waze" onPress={() => Linking.openURL(wazeUrl(it.place))} />
                    <LinkText label="Duplicar" onPress={() => s.duplicateItem(s.selectedDay, i)} />
                    <LinkText label="Arquivar" danger onPress={() => s.archiveItem(s.selectedDay, i)} />
                  </Row>
                </View>
              </View>
            </View>
          ))}
        </Card>

        <Card style={{ flexGrow: 1, flexBasis: 320 }}>
          <H2>Rota do dia</H2>
          <Body muted style={{ marginBottom: space(3) }}>Saída de {city.hotel.name}, na ordem do roteiro. Em {city.name}: {city.mode === 'carro' ? 'carro alugado' : 'metrô a pé, Uber quando compensa'}.</Body>
          <RouteMap hotel={city.hotel} stops={day.items.map(i => i.place)} />
          {s.archived.length > 0 && (
            <View style={{ marginTop: space(4), gap: space(2) }}>
              <Text style={{ color: t.ink, fontWeight: '800' }}>Arquivadas ({s.archived.length})</Text>
              {s.archived.slice(0, 6).map(a => <Row key={a.id} style={{ justifyContent: 'space-between' }}><Body style={{ flexShrink: 1 }}>{a.place.name}</Body><Button small kind="ghost" label="Trazer para este dia" onPress={() => s.restoreItem(a.id)} /></Row>)}
            </View>
          )}
        </Card>
      </View>
      {editing && <ItemEditor item={editing.item} onClose={() => setEditing(null)} />}
    </Screen>
  );
}

function ItemEditor({ item, onClose }: { item?: Item; onClose: () => void }) {
  const t = useTheme(), s = useTrip(), city = CITIES[s.days[s.selectedDay].city];
  const [f, setF] = useState({ name: item?.place.name ?? '', address: item?.place.address ?? '', time: item?.time ?? '12:00', dur: String(item?.durationMin ?? 60), cost: String(item?.costUsd ?? 0), day: s.selectedDay });
  const valid = f.name.trim() && /^([01]\d|2[0-3]):[0-5]\d$/.test(f.time);
  const save = () => {
    if (!valid) return;
    s.upsertItem(f.day, { id: item?.id, time: f.time, durationMin: Number(f.dur) || 0, costUsd: Number(f.cost) || 0, origin: item?.origin ?? 'manual', note: item?.note,
      place: { ...(item?.place ?? city.hotel), name: f.name.trim(), address: f.address.trim() || undefined } }, item ? s.selectedDay : undefined);
    onClose();
  };
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#0009', justifyContent: 'center', padding: space(4) }}>
        <Card style={{ maxWidth: 480, width: '100%', alignSelf: 'center', gap: space(3) }}>
          <H2>{item ? 'Editar parada' : 'Nova parada'}</H2>
          <Field label="Nome" value={f.name} onChangeText={name => setF({ ...f, name })} />
          <Field label="Endereço" value={f.address} onChangeText={address => setF({ ...f, address })} />
          <Row><Field label="Horário (HH:MM)" value={f.time} onChangeText={time => setF({ ...f, time })} /><Field label="Duração (min)" keyboardType="numeric" value={f.dur} onChangeText={dur => setF({ ...f, dur })} /><Field label="Custo (US$)" keyboardType="numeric" value={f.cost} onChangeText={cost => setF({ ...f, cost })} /></Row>
          <Text style={{ color: t.muted, fontSize: 13, fontWeight: '600' }}>Dia</Text>
          <Row style={{ gap: 6 }}>{s.days.map((d, i) => <Chip key={d.date} label={weekday(d.date)} active={i === f.day} onPress={() => setF({ ...f, day: i })} />)}</Row>
          {!item && <Body muted>Sem endereço geocodificado, a parada é posicionada no hotel. A busca de lugares (Places) entra na fase 2.</Body>}
          <Row style={{ justifyContent: 'flex-end' }}><Button kind="ghost" label="Cancelar" onPress={onClose} /><Button label="Salvar" disabled={!valid} onPress={save} /></Row>
        </Card>
      </View>
    </Modal>
  );
}
