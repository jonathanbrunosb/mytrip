import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { Body, Button, Card, Chip, Field, H2, Row, Screen, Segmented } from '../../components/ui.tsx';
import { CITIES } from '../../data/seed.ts';
import { isInstagramUrl, parseSavedExport, postId } from '../../lib/instagram.ts';
import { classifySaved, supabase } from '../../lib/supabase.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';
import type { SavedPost } from '../../types.ts';

const KINDS: SavedPost['kind'][] = ['lugar', 'restaurante', 'compras', 'passeio', 'dica'];
type Filter = 'todos' | 'ORL' | 'NYC' | 'pendentes';

export default function Salvos() {
  const t = useTheme(), s = useTrip(), [link, setLink] = useState(''), [msg, setMsg] = useState(''), [filter, setFilter] = useState<Filter>('todos'), [busy, setBusy] = useState(false);
  const list = s.saved.filter(p => filter === 'todos' || (filter === 'pendentes' ? !p.city : p.city === filter));
  const pending = s.saved.filter(p => !p.city).length, used = s.saved.filter(p => p.usedInDay).length;

  const importFile = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
    if (r.canceled) return;
    try { const n = s.addSaved(parseSavedExport(JSON.parse(await (await fetch(r.assets[0].uri)).text()))); setMsg(n ? `${n} salvos novos importados. Defina destino e tipo, ou classifique com IA.` : 'Nenhum salvo novo no arquivo.'); }
    catch { setMsg('Arquivo não reconhecido. Use o saved_posts.json do export em formato JSON.'); }
  };
  const addLink = () => {
    if (!isInstagramUrl(link)) { setMsg('Cole um link de post ou Reel (instagram.com/p/… ou /reel/…).'); return; }
    s.addSaved([{ id: postId(link), author: 'link colado', summary: link.trim().replace(/^https:\/\/(www\.)?/, ''), url: link.trim(), kind: 'lugar' }]); setLink(''); setMsg('Link adicionado.');
  };
  const classify = async () => {
    setBusy(true);
    const res = await classifySaved(s.saved.filter(p => !p.city), ['Orlando', 'Nova York']);
    setBusy(false);
    if (!res) { setMsg('Classificação indisponível: configure o Supabase e a função classify-saved (ver README).'); return; }
    res.forEach(c => s.updateSaved(c.id, { city: c.city ?? undefined, kind: c.kind, summary: c.summary }));
    setMsg(`${res.length} salvos classificados. Confira antes de mandar para o roteiro.`);
  };

  return (
    <Screen title="Salvos do Instagram" subtitle={`${s.saved.length} salvos · ${used} no roteiro · ${pending} sem destino`}>
      <Card style={{ gap: space(3) }}>
        <H2>Importar</H2>
        <Body>O Instagram não libera os salvos por API. O caminho é o export oficial: Configurações → Central de Contas → Suas informações → Baixar → formato JSON → "Salvos". Importe o arquivo <Text style={{ fontWeight: '700' }}>saved_posts.json</Text>.</Body>
        <Row><Button label="Importar saved_posts.json" onPress={importFile} /><Button kind="ghost" label={busy ? 'Classificando…' : 'Classificar com IA'} disabled={busy || !pending || !supabase} onPress={classify} /></Row>
        <Row style={{ alignItems: 'flex-end' }}><Field label="Ou cole o link de um post/Reel" value={link} onChangeText={setLink} autoCapitalize="none" placeholder="https://www.instagram.com/reel/…" /><Button kind="ghost" label="Adicionar" onPress={addLink} /></Row>
        {msg ? <Body muted>{msg}</Body> : null}
      </Card>
      <Segmented<Filter> value={filter} onChange={setFilter} options={[{ value: 'todos', label: 'Todos' }, { value: 'ORL', label: 'Orlando' }, { value: 'NYC', label: 'Nova York' }, { value: 'pendentes', label: `Sem destino (${pending})` }]} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
        {list.map(p => (
          <Card key={p.id} style={{ flexGrow: 1, flexBasis: 300, gap: space(2) }}>
            <Row style={{ gap: 6 }}><Chip tone="ig" label={p.kind} />{p.city && <Chip label={CITIES[p.city].name} />}{p.usedInDay && <Chip tone="accent" label={`no roteiro · ${p.usedInDay.slice(8)}/12`} />}</Row>
            <Text style={{ color: t.ink, fontSize: 16, fontWeight: '700' }}>{p.summary}</Text>
            <Row><Body muted>{p.author}</Body><Button small kind="ghost" label="Abrir post" onPress={() => Linking.openURL(p.url)} /></Row>
            <Segmented<string> value={p.city ?? ''} onChange={v => s.updateSaved(p.id, { city: v as 'ORL' | 'NYC' })} options={[{ value: 'ORL', label: 'Orlando' }, { value: 'NYC', label: 'Nova York' }]} />
            <Segmented<SavedPost['kind']> value={p.kind} onChange={kind => s.updateSaved(p.id, { kind })} options={KINDS.map(k => ({ value: k, label: k }))} />
            <Button label="Pôr no roteiro" disabled={!p.city} onPress={() => { const d = s.savedToItinerary(p.id); setMsg(d ? `Adicionado em ${d.slice(8)}/12, o dia mais leve da cidade. Ajuste horário e endereço no Roteiro.` : ''); }} />
          </Card>
        ))}
      </View>
      <Body muted>Os cinco primeiros salvos são exemplos do caso-teste.</Body>
    </Screen>
  );
}
