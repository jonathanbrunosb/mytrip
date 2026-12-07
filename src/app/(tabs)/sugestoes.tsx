import { useState } from 'react';
import { Text, View } from 'react-native';
import { ActionList, Body, CatIcon, Empty, Group, Header, Icon, ListRow, Note, Page, Pill, SectionHeader, Segmented, Sheet } from '../../components/ui.tsx';
import { CITIES, SUGGESTIONS } from '../../data/seed.ts';
import { SUGGESTION_KIND } from '../../lib/categories.ts';
import { savedToSuggestions } from '../../lib/savedSuggestions.ts';
import { Linking } from 'react-native';
import { distanceKm } from '../../lib/geo.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';
import type { CityCode, Suggestion } from '../../types.ts';

type Kind = 'todos' | Suggestion['kind'];
const STATUS = { quero: { label: 'Quero ir', icon: 'heart' }, fui: { label: 'Já fui', icon: 'checkmark-circle' }, descartada: { label: 'Descartar', icon: 'close-circle' } } as const;

export default function Sugestoes() {
  const t = useTheme(), st = useTrip();
  const [city, setCity] = useState<CityCode>('ORL'), [kind, setKind] = useState<Kind>('todos'), [cheap, setCheap] = useState(false), [open, setOpen] = useState<Suggestion | null>(null);
  const all = [...savedToSuggestions(st.saved, st.hotels), ...SUGGESTIONS];
  const list = all.filter(x => x.city === city && (kind === 'todos' || x.kind === kind) && (!cheap || (x.price === 1 && (x.source ? x.costUsd > 0 : x.rating >= 4.4))));
  const visible = list.filter(x => st.suggestionStatus[x.id] !== 'descartada'), archived = list.filter(x => st.suggestionStatus[x.id] === 'descartada');
  const row = (x: Suggestion, i: number, arr: Suggestion[]) => { const status = st.suggestionStatus[x.id]; return (
    <ListRow key={x.id} last={i === arr.length - 1} onPress={() => setOpen(x)} left={<CatIcon cat={SUGGESTION_KIND[x.kind]} />} title={x.name}
      subtitle={<View style={{ gap: 4, marginTop: 2 }}>
        {x.source ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name="logo-instagram" size={13} color={t.ig} /><Text style={{ color: t.muted, fontSize: 13 }}>{x.source}{x.priceText ? ` · US$ ${x.priceText}` : ''}</Text></View> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name="star" size={13} color="#F59E0B" /><Text style={{ color: t.ink, fontSize: 13, fontWeight: '600' }}>{x.rating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}</Text><Text style={{ color: t.muted, fontSize: 13 }}>· {'$'.repeat(x.price)} · {distanceKm(st.hotels[x.city], x.place).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km do hotel</Text></View>}
        <Text numberOfLines={2} style={{ color: t.muted, fontSize: 13 }}>{x.why}</Text>
      </View>}
      right={status && status !== 'descartada' ? <Icon name={STATUS[status].icon} size={22} color={status === 'quero' ? t.accent : t.ok} /> : <Text style={{ color: t.muted, fontSize: 13 }}>{x.source ? '' : x.costUsd ? `~US$ ${x.costUsd}` : "livre"}</Text>} />
  ); };
  return (
    <Page>
      <Header title="Sugestões" below={<Segmented<Kind> onBrand value={kind} onChange={setKind} options={[{ value: 'todos', label: 'Tudo' }, { value: 'comer', label: 'Comer' }, { value: 'comprar', label: 'Comprar' }, { value: 'viver', label: 'Viver' }]} />}>
        <View style={{ flexDirection: 'row', gap: space(2), flexWrap: 'wrap' }}>
          {(['ORL', 'NYC'] as CityCode[]).map(c => <Pill key={c} label={CITIES[c].name} active={city === c} color="#ffffff" onPress={() => setCity(c)} />)}
          <Pill label="Bom e barato" active={cheap} color="#ffffff" onPress={() => setCheap(!cheap)} />
        </View>
      </Header>
      <Body pad={false}>
        {visible.length ? <><SectionHeader title={`${visible.length} sugestões em ${CITIES[city].name}`} right="'Quero ir' entra no roteiro" /><Group>{visible.map(row)}</Group></> : <Empty icon="search" title="Nada com esse filtro" text="Troque a categoria ou desligue o 'bom e barato'." />}
        {archived.length > 0 && <><SectionHeader title="Arquivadas" /><Group>{archived.map(row)}</Group></>}
        <Note>Itens com o ícone do Instagram vêm dos posts que você enviou (preços dos posts, sem imposto e gorjeta). Os demais têm notas e preços ilustrativos.</Note>
      </Body>
      <Sheet visible={!!open} title={open?.name ?? ''} onClose={() => setOpen(null)}>
        {open && <>
          <Text style={{ color: t.ink, lineHeight: 21 }}>{open.source ? open.why : `${open.why}. ~US$ ${open.costUsd} por pessoa.`}</Text>
          {open.source ? <Text style={{ color: t.muted }}>{[open.place.address, open.priceText && `US$ ${open.priceText}`, open.source].filter(Boolean).join(' · ')}</Text> : null}
          {open.note ? <Text style={{ color: t.warn, fontSize: 13 }}>{open.note}</Text> : null}
          {open.approx ? <Text style={{ color: t.muted, fontSize: 13 }}>Sem localização exata: no roteiro, edite a parada e use "Buscar" para fixar o endereço.</Text> : null}
          {open.url ? <ActionList actions={[{ icon: 'logo-instagram', label: 'Abrir post original', onPress: () => Linking.openURL(open.url!) }]} /> : null}
          <ActionList actions={(Object.keys(STATUS) as (keyof typeof STATUS)[]).map(k => ({ icon: st.suggestionStatus[open.id] === k ? STATUS[k].icon : `${STATUS[k].icon}-outline`, label: st.suggestionStatus[open.id] === k ? `${STATUS[k].label} (desfazer)` : STATUS[k].label, danger: k === 'descartada', onPress: () => { st.setSuggestion(open, k); setOpen(null); } }))} />
          <Text style={{ color: t.muted, fontSize: 13 }}>“Quero ir” adiciona ao dia mais leve da cidade.</Text>
        </>}
      </Sheet>
    </Page>
  );
}
