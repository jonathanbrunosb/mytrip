import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import BackupCard from '../../components/BackupCard.tsx';
import Requirements, { useRules } from '../../components/Requirements.tsx';
import PlaceSearch from '../../components/PlaceSearch.tsx';
import { Body, CatIcon, FormRow, Group, Header, Icon, Input, Label, ListRow, Note, Page, PrimaryButton, SectionHeader, Sheet } from '../../components/ui.tsx';
import { CHECKLIST, CITIES } from '../../data/seed.ts';
import { EXPENSE_CATS } from '../../lib/categories.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';
import type { CityCode, Flight, Place } from '../../types.ts';

const br = (iso: string) => iso.split('-').reverse().join('/');
const fromBr = (v: string) => { const m = v.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; };

export default function Viagem() {
  const t = useTheme(), s = useTrip(), done = CHECKLIST.filter(c => s.checked.includes(c)).length, { critical } = useRules();
  const [flight, setFlight] = useState<Flight | 'new' | null>(null), [hotel, setHotel] = useState<CityCode | null>(null);
  const days = Math.ceil((new Date('2026-12-18T00:00').getTime() - Date.now()) / 86400000);
  return (
    <Page>
      <Header title="Viagem">
        <View style={{ flexDirection: 'row', gap: space(8) }}>
          <View><Text style={{ color: t.onBrandMuted, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }}>{days > 0 ? 'FALTAM' : 'VIAGEM'}</Text><Text style={{ color: t.onBrand, fontSize: 34, fontWeight: '300' }}>{days > 0 ? `${days} dias` : 'em curso'}</Text></View>
          <View><Text style={{ color: t.onBrandMuted, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }}>DOCUMENTOS PENDENTES</Text><Text style={{ color: t.onBrand, fontSize: 34, fontWeight: '300' }}>{critical.length}</Text></View>
        </View>
      </Header>
      <Body pad={false}>
        <SectionHeader title="Voos" right="toque para editar" />
        <Group>
          {s.flights.map(f => (
            <ListRow key={f.id} onPress={() => setFlight(f)} left={<CatIcon cat={EXPENSE_CATS.Voos} />} title={`${f.route}${f.flightNo ? ` · ${f.flightNo}` : ''}`}
              subtitle={`${f.times}${f.locator ? ` · localizador ${f.locator}` : ' · sem localizador'}`} right={<Text style={{ color: t.ink, fontSize: 15, fontWeight: '600' }}>{f.date.slice(8)}/{f.date.slice(5, 7)}</Text>} />
          ))}
          <ListRow last onPress={() => setFlight('new')} left={<View style={{ width: 40, alignItems: 'center' }}><Icon name="add-circle" size={28} color={t.accent} /></View>} title="Adicionar voo" />
        </Group>
        <SectionHeader title="Hospedagem · ponto de saída da rota" />
        <Group>{(['ORL', 'NYC'] as CityCode[]).map((c, i) => (
          <ListRow key={c} last={i === 1} onPress={() => setHotel(c)} left={<CatIcon cat={EXPENSE_CATS.Hospedagem} />} title={s.hotels[c].name} subtitle={s.hotels[c].address ?? `${CITIES[c].name} · toque para definir o endereço`} right={<Icon name="chevron-forward" size={18} color={t.muted} />} />
        ))}</Group>
        <Requirements />
        <SectionHeader title="Checklist" right={`${done} de ${CHECKLIST.length}`} />
        <Group>
          {CHECKLIST.map((c, i) => { const on = s.checked.includes(c); return (
            <Pressable key={c} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => s.toggleCheck(c)}>
              <ListRow last={i === CHECKLIST.length - 1} title={c} left={<Icon name={on ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={on ? t.ok : t.line} />} />
            </Pressable>
          ); })}
        </Group>
        <SectionHeader title="Backup e compartilhamento" />
        <BackupCard />
        <View style={{ padding: space(5), gap: space(2) }}>
          <PrimaryButton kind="danger" label="Restaurar dados do caso-teste" onPress={s.reset} />
          <Note>Apaga tudo neste aparelho e volta aos dados de exemplo. Exporte antes.</Note>
        </View>
      </Body>
      {flight && <FlightSheet flight={flight === 'new' ? undefined : flight} onClose={() => setFlight(null)} />}
      {hotel && <HotelSheet city={hotel} onClose={() => setHotel(null)} />}
    </Page>
  );
}

function FlightSheet({ flight, onClose }: { flight?: Flight; onClose: () => void }) {
  const s = useTrip(), t = useTheme();
  const [f, setF] = useState({ date: flight ? br(flight.date) : '', route: flight?.route ?? '', times: flight?.times ?? '', flightNo: flight?.flightNo ?? '', locator: flight?.locator ?? '' });
  const iso = fromBr(f.date), ok = !!iso && !!f.route.trim();
  const save = () => { if (!ok) return; s.upsertFlight({ id: flight?.id, date: iso!, route: f.route.trim(), times: f.times.trim(), flightNo: f.flightNo.trim().toUpperCase() || undefined, locator: f.locator.trim().toUpperCase() || undefined }); onClose(); };
  return (
    <Sheet visible title={flight ? 'Editar voo' : 'Novo voo'} onClose={onClose} action={{ label: 'Guardar', onPress: save, disabled: !ok }}>
      <FormRow icon="calendar-outline"><Label>Data (dd/mm/aaaa)</Label><Input value={f.date} onChangeText={date => setF({ ...f, date })} placeholder="18/12/2026" keyboardType="numbers-and-punctuation" /></FormRow>
      <FormRow icon="airplane-outline"><Label>Trecho</Label><Input value={f.route} onChangeText={route => setF({ ...f, route })} placeholder="REC → MCO" /></FormRow>
      <FormRow icon="time-outline"><Label>Horários</Label><Input value={f.times} onChangeText={times => setF({ ...f, times })} placeholder="06:10 → 14:00 (conexão em GRU)" /></FormRow>
      <FormRow icon="pricetag-outline">
        <View style={{ flexDirection: 'row', gap: space(4) }}>
          <View style={{ flex: 1 }}><Label>Voo</Label><Input value={f.flightNo} onChangeText={flightNo => setF({ ...f, flightNo })} placeholder="LA 8180" autoCapitalize="characters" /></View>
          <View style={{ flex: 1 }}><Label>Localizador</Label><Input value={f.locator} onChangeText={locator => setF({ ...f, locator })} placeholder="ABC123" autoCapitalize="characters" /></View>
        </View>
      </FormRow>
      {f.date && !iso ? <Text style={{ color: t.bad }}>Data inválida: use dd/mm/aaaa.</Text> : null}
      {flight && <PrimaryButton kind="danger" label="Excluir voo" onPress={() => { s.removeFlight(flight.id); onClose(); }} />}
    </Sheet>
  );
}

function HotelSheet({ city, onClose }: { city: CityCode; onClose: () => void }) {
  const s = useTrip(), t = useTheme(), cur = s.hotels[city];
  const [name, setName] = useState(cur.name), [geo, setGeo] = useState<Place | null>(null);
  const save = () => { s.setHotel(city, geo ? { ...geo, name: name.trim() || geo.name } : { ...cur, name: name.trim() || cur.name }); onClose(); };
  return (
    <Sheet visible title={`Hotel · ${CITIES[city].name}`} onClose={onClose} action={{ label: 'Guardar', onPress: save, disabled: !name.trim() }}>
      <FormRow icon="bed-outline"><Label>Nome</Label><Input value={name} onChangeText={setName} placeholder="Nome do hotel" /></FormRow>
      <FormRow icon="location-outline"><Label>Endereço</Label><PlaceSearch initial={cur.address ?? ''} near={cur} onPick={p => { setGeo(p); if (name === cur.name && cur.name.startsWith('Hotel ·')) setName(p.name); }} /></FormRow>
      {geo ? <Text style={{ color: t.ok, fontWeight: "600" }}>Novo endereço escolhido: as rotas passam a sair daqui.</Text> : null}
      <Text style={{ color: t.muted, fontSize: 13 }}>A rota de cada dia em {CITIES[city].name} começa neste endereço.</Text>
    </Sheet>
  );
}
