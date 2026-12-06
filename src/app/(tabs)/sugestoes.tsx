import { useState } from 'react';
import { Text, View } from 'react-native';
import { Body, Button, Card, Chip, H2, Row, Screen, Segmented } from '../../components/ui.tsx';
import { CITIES, SUGGESTIONS } from '../../data/seed.ts';
import { distanceKm } from '../../lib/geo.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';
import type { CityCode, Suggestion, SuggestionStatus } from '../../types.ts';

type Kind = 'todos' | Suggestion['kind'];
const ACTIONS: { s: SuggestionStatus; label: string }[] = [{ s: 'quero', label: 'Quero ir' }, { s: 'fui', label: 'Já fui' }, { s: 'descartada', label: 'Descartar' }];

export default function Sugestoes() {
  const t = useTheme(), st = useTrip(), [city, setCity] = useState<CityCode>('ORL'), [kind, setKind] = useState<Kind>('todos'), [cheap, setCheap] = useState(false);
  const list = SUGGESTIONS.filter(x => x.city === city && (kind === 'todos' || x.kind === kind) && (!cheap || (x.price === 1 && x.rating >= 4.4)));
  const visible = list.filter(x => st.suggestionStatus[x.id] !== 'descartada'), archived = list.filter(x => st.suggestionStatus[x.id] === 'descartada');
  const card = (x: Suggestion) => (
    <Card key={x.id} style={{ flexGrow: 1, flexBasis: 280, gap: space(2) }}>
      <Row style={{ gap: 6 }}><Chip label={x.kind} /><Chip tone="accent" label={'$'.repeat(x.price)} /></Row>
      <Text style={{ color: t.ink, fontSize: 17, fontWeight: '800' }}>{x.name}</Text>
      <Body muted>★ {x.rating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} · ~US$ {x.costUsd}/pessoa · {distanceKm(CITIES[x.city].hotel, x.place).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km do hotel</Body>
      <Body>{x.why}</Body>
      <Row style={{ gap: 6 }}>{ACTIONS.map(a => <Button key={a.s} small kind={st.suggestionStatus[x.id] === a.s ? 'primary' : 'ghost'} label={a.label} onPress={() => st.setSuggestion(x, a.s)} />)}</Row>
    </Card>
  );
  return (
    <Screen title="Sugestões" subtitle="O que comer, comprar e viver · 'Quero ir' entra no dia mais leve da cidade">
      <Row><Segmented<CityCode> value={city} onChange={setCity} options={[{ value: 'ORL', label: 'Orlando' }, { value: 'NYC', label: 'Nova York' }]} /><Segmented<Kind> value={kind} onChange={setKind} options={[{ value: 'todos', label: 'Tudo' }, { value: 'comer', label: 'Comer' }, { value: 'comprar', label: 'Comprar' }, { value: 'viver', label: 'Viver' }]} /><Chip label="Bom e barato" active={cheap} onPress={() => setCheap(!cheap)} /></Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>{visible.length ? visible.map(card) : <Body muted>Nada com esse filtro.</Body>}</View>
      {archived.length > 0 && <><H2>Arquivadas</H2><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>{archived.map(card)}</View></>}
      <Body muted>Notas e preços ilustrativos. Em produção, nota e fotos vêm do Google Places em tempo real (os termos do Google não permitem armazená-las).</Body>
    </Screen>
  );
}
