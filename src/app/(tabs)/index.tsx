import { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import PlaceSearch from '../../components/PlaceSearch.tsx';
import RouteMap from '../../components/RouteMap';
import { ActionList, Body, CatIcon, Empty, Fab, FormRow, Group, Header, HeaderButton, Icon, Input, Label, ListRow, Note, Page, Pill, SectionHeader, Sheet } from '../../components/ui.tsx';
import { CITIES, TRAVELERS } from '../../data/seed.ts';
import { stopStyle } from '../../lib/categories.ts';
import { distanceKm, mapsUrl, recommendLeg, wazeUrl, type Leg } from '../../lib/geo.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';
import type { Item, Place } from '../../types.ts';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const longDate = (d: string) => cap(new Date(`${d}T12:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }));
const WD = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const wd = (d: string) => WD[new Date(`${d}T12:00`).getDay()];
const dec = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const LEG_ICON: Record<Leg['mode'], string> = { 'mesmo local': 'pin-outline', 'a pé': 'walk', carro: 'car-outline', 'metrô': 'subway-outline', Uber: 'car-sport-outline' };
const ORIGIN: Partial<Record<Item['origin'], { label: string; color?: string }>> = { instagram: { label: 'Instagram' }, voo: { label: 'Voo' }, sugestao: { label: 'Sugestão' } };

export default function Roteiro() {
  const t = useTheme(), s = useTrip(), day = s.days[s.selectedDay], city = { ...CITIES[day.city], hotel: s.hotels[day.city] };
  const [active, setActive] = useState<number | null>(null), [editing, setEditing] = useState<{ item?: Item } | null>(null), [moving, setMoving] = useState<number | null>(null);
  let prev = city.hotel, km = 0;
  const legs = day.items.map(it => { const d = distanceKm(prev, it.place); km += d; prev = it.place; return { km: d, leg: recommendLeg(d, day.city, TRAVELERS.length) }; });
  const hours = day.items.reduce((a, i) => a + i.durationMin, 0) / 60, cost = day.items.reduce((a, i) => a + i.costUsd, 0);
  const it = active != null ? day.items[active] : null;

  return (
    <Page>
      <Header title="Orlando + Nova York" right={<HeaderButton icon="sunny-outline" label="Dia livre: redistribuir paradas" onPress={() => s.freeDay(s.selectedDay)} />}
        below={
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(2) }}>
            {s.days.map((d, i) => { const on = i === s.selectedDay; return (
              <Pressable key={d.date} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => s.selectDay(i)}
                style={{ width: 58, paddingVertical: space(2), borderRadius: 14, alignItems: 'center', backgroundColor: on ? '#fff' : 'rgba(255,255,255,0.12)' }}>
                <Text style={{ color: on ? t.brand : t.onBrandMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' }}>{wd(d.date)}</Text>
                <Text style={{ color: on ? t.brand : t.onBrand, fontSize: 22, fontWeight: '700' }}>{d.date.slice(8)}</Text>
                <Text style={{ color: on ? t.brand : t.onBrandMuted, fontSize: 10, fontWeight: '700' }}>{d.city}</Text>
              </Pressable>
            ); })}
          </ScrollView>
        }>
        <View style={{ flexDirection: 'row', gap: space(3) }}>
          {[['Paradas', String(day.items.length)], ['Horas', dec(hours)], ['Km', dec(km)], ['Custo US$', String(cost)]].map(([l, v]) => (
            <View key={l} style={{ flex: 1, gap: 2 }}><Text style={{ color: t.onBrandMuted, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }} numberOfLines={1}>{l.toUpperCase()}</Text><Text style={{ color: t.onBrand, fontSize: 28, fontWeight: '300', fontVariant: ['tabular-nums'] }} numberOfLines={1} adjustsFontSizeToFit>{v}</Text></View>
          ))}
        </View>
      </Header>

      <Body pad={false}>
        <SectionHeader title={`${longDate(day.date)} · ${city.name}`} right={hours > 11 ? 'Dia longo' : undefined} />
        {day.items.length ? (
          <Group>
            <ListRow left={<CatIcon cat={{ icon: 'home', set: 'ion', color: t.brand, label: '' }} size={36} />} title={city.hotel.name} subtitle="Saída" />
            {day.items.map((x, i) => { const st = stopStyle(x), o = ORIGIN[x.origin]; return (
              <View key={x.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2), paddingLeft: space(5) + 12, paddingVertical: 6 }}>
                  <View style={{ width: 2, height: 22, backgroundColor: t.line, marginRight: space(3) }} />
                  <Icon name={LEG_ICON[legs[i].leg.mode]} size={15} color={t.muted} />
                  <Text style={{ color: t.muted, fontSize: 12 }} numberOfLines={1}>{dec(legs[i].km)} km · {legs[i].leg.label}</Text>
                </View>
                <ListRow onPress={() => setActive(i)} last={i === day.items.length - 1} accessibilityLabel={`${x.time} ${x.place.name}, abrir opções`}
                  left={<CatIcon cat={st} />} title={x.place.name}
                  subtitle={<View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 2 }}><Text style={{ color: t.muted, fontSize: 13 }}>{dec(x.durationMin / 60)} h{x.costUsd ? ` · US$ ${x.costUsd}` : ''}</Text>{o && <Pill label={o.label} color={x.origin === 'instagram' ? t.ig : t.muted} />}</View>}
                  right={<Text style={{ color: t.ink, fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{x.time}</Text>} />
              </View>
            ); })}
          </Group>
        ) : <Empty icon="sunny-outline" title="Dia livre" text="Nada programado. Toque em + para adicionar uma parada ou traga uma das Sugestões." />}

        {day.items.length > 0 && <>
          <SectionHeader title="Rota do dia" right={`${dec(km)} km`} />
          <View style={{ paddingHorizontal: space(4) }}><RouteMap hotel={city.hotel} stops={day.items.map(i => i.place)} /></View>
        </>}

        {s.archived.length > 0 && <>
          <SectionHeader title="Arquivadas" right={String(s.archived.length)} />
          <Group>{s.archived.slice(0, 8).map((a, i, arr) => <ListRow key={a.id} last={i === arr.length - 1} left={<CatIcon cat={stopStyle(a)} size={36} />} title={a.place.name} subtitle="Toque para trazer a este dia" onPress={() => s.restoreItem(a.id)} />)}</Group>
        </>}
        <Note>Toque numa parada para mover, editar, navegar ou arquivar. Transporte e custos são estimativas.</Note>
      </Body>
      <Fab label="Adicionar parada" onPress={() => setEditing({})} />

      <Sheet visible={!!it && moving == null && !editing} title={it?.time ?? ''} onClose={() => setActive(null)}>
        {it && active != null && <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}><CatIcon cat={stopStyle(it)} /><View style={{ flex: 1 }}><Text style={{ color: t.ink, fontSize: 18, fontWeight: '600' }}>{it.place.name}</Text>{it.place.address ? <Text style={{ color: t.muted }}>{it.place.address}</Text> : null}</View></View>
          <ActionList actions={[
            { icon: 'navigate-outline', label: 'Abrir no Google Maps', onPress: () => Linking.openURL(mapsUrl(it.place)) },
            { icon: 'car-outline', label: 'Abrir no Waze', onPress: () => Linking.openURL(wazeUrl(it.place)) },
          ]} />
          <ActionList actions={[
            { icon: 'arrow-up', label: 'Subir (troca o horário)', disabled: active === 0, onPress: () => { s.moveItem(s.selectedDay, active, -1); setActive(active - 1); } },
            { icon: 'arrow-down', label: 'Descer (troca o horário)', disabled: active === day.items.length - 1, onPress: () => { s.moveItem(s.selectedDay, active, 1); setActive(active + 1); } },
            { icon: 'calendar-outline', label: 'Mover para outro dia', onPress: () => setMoving(active) },
            { icon: 'create-outline', label: 'Editar', onPress: () => { setEditing({ item: it }); setActive(null); } },
            { icon: 'copy-outline', label: 'Duplicar', onPress: () => { s.duplicateItem(s.selectedDay, active); setActive(null); } },
          ]} />
          <ActionList actions={[{ icon: 'archive-outline', label: 'Arquivar', danger: true, onPress: () => { s.archiveItem(s.selectedDay, active); setActive(null); } }]} />
        </>}
      </Sheet>

      <Sheet visible={moving != null} title="Mover para" onClose={() => setMoving(null)}>
        <ActionList actions={s.days.map((d, i) => ({ icon: i === s.selectedDay ? 'radio-button-on' : 'radio-button-off', label: `${longDate(d.date)} · ${CITIES[d.city].name}`, disabled: i === s.selectedDay, onPress: () => { s.moveToDay(s.selectedDay, moving!, i); setMoving(null); setActive(null); } }))} />
      </Sheet>

      {editing && <ItemSheet item={editing.item} onClose={() => setEditing(null)} />}
    </Page>
  );
}

function ItemSheet({ item, onClose }: { item?: Item; onClose: () => void }) {
  const t = useTheme(), s = useTrip(), city = { ...CITIES[s.days[s.selectedDay].city], hotel: s.hotels[s.days[s.selectedDay].city] };
  const [f, setF] = useState({ name: item?.place.name ?? '', address: item?.place.address ?? '', time: item?.time ?? '12:00', dur: String(item?.durationMin ?? 60), cost: String(item?.costUsd ?? 0), day: s.selectedDay });
  const [geo, setGeo] = useState<Place | null>(null);
  const valid = !!f.name.trim() && /^([01]\d|2[0-3]):[0-5]\d$/.test(f.time);
  const save = () => {
    if (!valid) return;
    s.upsertItem(f.day, { id: item?.id, time: f.time, durationMin: Number(f.dur) || 0, costUsd: Number(f.cost.replace(',', '.')) || 0, origin: item?.origin ?? 'manual', note: item?.note,
      place: geo ? { ...geo, name: f.name.trim() } : { ...(item?.place ?? city.hotel), name: f.name.trim(), address: f.address.trim() || undefined } }, item ? s.selectedDay : undefined);
    onClose();
  };
  return (
    <Sheet visible title={item ? 'Editar parada' : 'Nova parada'} onClose={onClose} action={{ label: 'Guardar', onPress: save, disabled: !valid }}>
      <FormRow icon="pencil"><Input value={f.name} onChangeText={name => setF({ ...f, name })} placeholder="Nome do lugar" autoFocus={!item} /></FormRow>
      <FormRow icon="location-outline"><PlaceSearch initial={f.address || f.name} near={city.hotel} onPick={p => { setGeo(p); setF({ ...f, name: f.name || p.name, address: p.address ?? '' }); }} />{geo && <Text style={{ color: t.ok, fontSize: 13, marginTop: 4 }}>Localização definida no mapa.</Text>}</FormRow>
      <FormRow icon="time-outline">
        <View style={{ flexDirection: 'row', gap: space(4) }}>
          <View style={{ flex: 1 }}><Label>Horário</Label><Input value={f.time} onChangeText={time => setF({ ...f, time })} placeholder="HH:MM" /></View>
          <View style={{ flex: 1 }}><Label>Duração (min)</Label><Input keyboardType="numeric" value={f.dur} onChangeText={dur => setF({ ...f, dur })} /></View>
          <View style={{ flex: 1 }}><Label>Custo (US$)</Label><Input keyboardType="decimal-pad" value={f.cost} onChangeText={cost => setF({ ...f, cost })} /></View>
        </View>
      </FormRow>
      <FormRow icon="calendar-outline"><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{s.days.map((d, i) => <Pill key={d.date} label={`${wd(d.date)} ${d.date.slice(8)}`} active={i === f.day} onPress={() => setF({ ...f, day: i })} />)}</View></FormRow>
      {!geo && !item && <Text style={{ color: t.muted, fontSize: 13 }}>Sem buscar o endereço, a parada fica marcada no hotel no mapa.</Text>}
    </Sheet>
  );
}
