import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { ActionList, Body, CatIcon, CategoryGrid, Empty, Group, Header, HeaderButton, Input, Label, ListRow, Note, Page, Pill, PrimaryButton, SectionHeader, Segmented, Sheet } from '../../components/ui.tsx';
import { CITIES } from '../../data/seed.ts';
import { SAVED_KIND } from '../../lib/categories.ts';
import { locaisToSaved, parseLocais } from '../../lib/locais.ts';
import { isInstagramUrl, parseSavedExport, postId } from '../../lib/instagram.ts';
import { classifySaved, supabase } from '../../lib/supabase.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';
import type { CityCode, SavedPost } from '../../types.ts';

type Filter = 'todos' | CityCode | 'pendentes';
const KINDS = Object.keys(SAVED_KIND) as SavedPost['kind'][];

export default function Salvos() {
  const t = useTheme(), s = useTrip();
  const [filter, setFilter] = useState<Filter>('todos'), [open, setOpen] = useState<string | null>(null), [importing, setImporting] = useState(false);
  const [link, setLink] = useState(''), [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null), [busy, setBusy] = useState(false);
  const pending = s.saved.filter(p => !p.city).length, used = s.saved.filter(p => p.usedInDay).length;
  const list = s.saved.filter(p => filter === 'todos' || (filter === 'pendentes' ? !p.city : p.city === filter));
  const post = s.saved.find(p => p.id === open);

  const importFile = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
    if (r.canceled) return;
    try {
      const text = await (await fetch(r.assets[0].uri)).text();
      // Aceita o saved_posts.json oficial do Instagram ou a lista de locais já extraída ({ locais: [...] }).
      const n = /"locais"\s*:/.test(text) ? s.addSaved(locaisToSaved(parseLocais(text))) : s.addSaved(parseSavedExport(JSON.parse(text))); setMsg({ text: n ? `${n} salvos novos importados.` : 'Nenhum salvo novo no arquivo.' }); }
    catch { setMsg({ text: 'Arquivo não reconhecido. Use o saved_posts.json do export em JSON.', bad: true }); }
  };
  const addLink = () => {
    if (!isInstagramUrl(link)) { setMsg({ text: 'Cole um link de post ou Reel (instagram.com/p/… ou /reel/…).', bad: true }); return; }
    s.addSaved([{ id: postId(link), author: 'link colado', summary: link.trim().replace(/^https:\/\/(www\.)?/, ''), url: link.trim(), kind: 'lugar' }]); setLink(''); setMsg({ text: 'Link adicionado.' });
  };
  const classify = async () => {
    setBusy(true); const res = await classifySaved(s.saved.filter(p => !p.city), ['Orlando', 'Nova York']); setBusy(false);
    if (!res) { setMsg({ text: 'Classificação por IA indisponível sem servidor configurado.', bad: true }); return; }
    res.forEach(c => s.updateSaved(c.id, { city: c.city ?? undefined, kind: c.kind, summary: c.summary })); setMsg({ text: `${res.length} classificados.` });
  };

  return (
    <Page>
      <Header title="Salvos do Instagram" right={<HeaderButton icon="download-outline" label="Importar salvos" onPress={() => setImporting(true)} />}
        below={<Segmented<Filter> onBrand value={filter} onChange={setFilter} options={[{ value: 'todos', label: 'Todos' }, { value: 'ORL', label: 'Orlando' }, { value: 'NYC', label: 'NY' }, { value: 'pendentes', label: `Sem destino${pending ? ` (${pending})` : ''}` }]} />}>
        <View style={{ flexDirection: 'row', gap: space(8) }}>
          {[['Salvos', s.saved.length], ['No roteiro', used], ['Sem destino', pending]].map(([l, v]) => (
            <View key={l as string}><Text style={{ color: t.onBrandMuted, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }}>{(l as string).toUpperCase()}</Text><Text style={{ color: t.onBrand, fontSize: 34, fontWeight: '300' }}>{v}</Text></View>
          ))}
        </View>
      </Header>
      <Body pad={false}>
        {msg && <View style={{ paddingHorizontal: space(5), paddingTop: space(4) }}><Text style={{ color: msg.bad ? t.bad : t.ok, fontWeight: '600' }}>{msg.text}</Text></View>}
        {list.length ? <>
          <SectionHeader title={filter === 'pendentes' ? 'Defina o destino para mandar ao roteiro' : 'Toque para classificar ou pôr no roteiro'} />
          <Group>
            {list.map((p, i) => (
              <ListRow key={p.id} last={i === list.length - 1} onPress={() => setOpen(p.id)} left={<CatIcon cat={SAVED_KIND[p.kind]} />} title={p.summary}
                subtitle={<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 2 }}><Text style={{ color: t.muted, fontSize: 13 }}>{p.author}</Text>{p.city ? <Pill label={CITIES[p.city].name} /> : <Pill label="sem destino" color={t.warn} />}{p.usedInDay && <Pill label={`no roteiro ${p.usedInDay.slice(8)}/12`} color={t.ok} />}</View>}
                right={<View style={{ width: 8 }} />} />
            ))}
          </Group>
        </> : <Empty icon="bookmark-outline" title="Nada aqui" text="Importe seus salvos pelo botão no topo." />}
        <Note>Locais extraídos dos posts do Instagram enviados em dez/2026. Preços e horários são os dos posts: confirme antes de ir.</Note>
      </Body>

      <Sheet visible={importing} title="Importar salvos" onClose={() => setImporting(false)}>
        <Text style={{ color: t.ink, lineHeight: 21 }}>O Instagram não libera os salvos por API. Peça o arquivo em: Configurações → Central de Contas → Suas informações → Baixar → formato JSON → “Salvos”. Pode levar algumas horas para ficar pronto.</Text>
        <PrimaryButton label="Escolher arquivo JSON" onPress={importFile} />
        <Text style={{ color: t.muted, fontSize: 13 }}>Aceita o saved_posts.json do Instagram ou uma lista de locais ({'{'} "locais": [...] {'}'}).</Text>
        <Label>Ou cole o link de um post/Reel</Label>
        <Input value={link} onChangeText={setLink} autoCapitalize="none" placeholder="https://www.instagram.com/reel/…" />
        <PrimaryButton kind="ghost" label="Adicionar link" onPress={addLink} disabled={!link.trim()} />
        {supabase && <PrimaryButton kind="ghost" label={busy ? 'Classificando…' : 'Classificar pendentes com IA'} disabled={busy || !pending} onPress={classify} />}
        {msg && <Text style={{ color: msg.bad ? t.bad : t.ok, fontWeight: '600' }}>{msg.text}</Text>}
      </Sheet>

      <Sheet visible={!!post} title="Post salvo" onClose={() => setOpen(null)}>
        {post && <>
          <View style={{ flexDirection: 'row', gap: space(3), alignItems: 'center' }}><CatIcon cat={SAVED_KIND[post.kind]} /><View style={{ flex: 1 }}><Text style={{ color: t.ink, fontSize: 17, fontWeight: '600' }}>{post.summary}</Text><Text style={{ color: t.muted }}>{post.author}</Text></View></View>
          {post.tip ? <Text style={{ color: t.ink, fontSize: 15, lineHeight: 22 }}>{post.tip}</Text> : null}
          {post.address || post.priceUsd ? <Text style={{ color: t.muted }}>{[post.address, post.priceUsd && `US$ ${post.priceUsd}`].filter(Boolean).join(' · ')}</Text> : null}
          {post.note ? <Text style={{ color: t.warn, fontSize: 13 }}>{post.note}</Text> : null}
          <Label>Destino</Label>
          <Segmented<string> value={post.city ?? ''} onChange={v => s.updateSaved(post.id, { city: v as CityCode })} options={[{ value: 'ORL', label: 'Orlando' }, { value: 'NYC', label: 'Nova York' }]} />
          <Label>Tipo</Label>
          <CategoryGrid items={KINDS.map(k => ({ key: k, cat: SAVED_KIND[k] }))} value={post.kind} onChange={kind => s.updateSaved(post.id, { kind })} />
          <PrimaryButton label={post.usedInDay ? 'Adicionar de novo ao roteiro' : 'Pôr no roteiro'} disabled={!post.city} onPress={() => { const d = s.savedToItinerary(post.id); setOpen(null); setMsg(d ? { text: `Adicionado em ${d.slice(8)}/12, o dia mais leve da cidade.` } : null); }} />
          <ActionList actions={[{ icon: 'logo-instagram', label: 'Abrir post original', onPress: () => Linking.openURL(post.url) }]} />
        </>}
      </Sheet>
    </Page>
  );
}
