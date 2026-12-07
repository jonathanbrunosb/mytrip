import { useEffect, useState } from 'react';
import { Linking, Platform, Share, Text, View } from 'react-native';
import { inviteUrl, joinTrip, leaveTrip, onStatus, shareTrip, syncAvailable, type SyncStatus } from '../lib/sync.ts';
import { isTripCode } from '../lib/syncModel.ts';
import { useTrip } from '../store.ts';
import { space, useTheme } from '../theme.ts';
import { ActionList, Group, Input, PrimaryButton } from './ui.tsx';

const LABEL: Record<SyncStatus, string> = { off: 'Não compartilhada', conectando: 'Conectando…', sincronizado: 'Sincronizada', offline: 'Sem internet · envia quando voltar', erro: 'Erro de sincronização' };

export default function SyncCard() {
  const t = useTheme(), code = useTrip(s => s.shareCode);
  const [st, setSt] = useState<SyncStatus>('off'), [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false), [typed, setTyped] = useState(''), [msg, setMsg] = useState<string>();
  useEffect(() => onStatus((s, m) => { setSt(s); setErr(m); }), []);

  if (!syncAvailable) return (
    <Group style={{ padding: space(5) }}><Text style={{ color: t.muted, lineHeight: 20 }}>Edição em conjunto ainda não configurada (Firebase). Enquanto isso, use o backup abaixo para mandar a viagem.</Text></Group>
  );

  const run = async (fn: () => Promise<unknown>) => { setBusy(true); setMsg(undefined); try { await fn(); } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); } };
  const send = async (c: string) => {
    const text = `Entre na nossa viagem no MyTrip: ${inviteUrl(c)}`;
    if (Platform.OS === 'web' && (navigator as any).share) { try { await (navigator as any).share({ title: 'MyTrip', text, url: inviteUrl(c) }); return; } catch { /* cancelado */ } }
    if (Platform.OS === 'web') { await navigator.clipboard?.writeText(inviteUrl(c)).catch(() => {}); setMsg('Link copiado. Cole no grupo da família.'); return; }
    await Share.share({ message: text });
  };

  if (code) return (
    <Group style={{ padding: space(5), gap: space(3) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: st === 'sincronizado' ? t.ok : st === 'erro' ? t.bad : t.warn }} />
        <Text style={{ color: t.ink, fontWeight: '600' }}>{LABEL[st]}</Text>
      </View>
      <Text style={{ color: t.muted }}>Código da viagem: <Text style={{ color: t.ink, fontWeight: '700', letterSpacing: 1 }}>{code}</Text>. Quem tiver o link vê e edita roteiro, gastos, voos e checklist.</Text>
      {err && st === 'erro' ? <Text style={{ color: t.bad }}>{err}</Text> : null}
      <ActionList actions={[
        { icon: 'logo-whatsapp', label: 'Enviar convite no WhatsApp', onPress: () => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(`Entre na nossa viagem no MyTrip: ${inviteUrl(code)}`)}`) },
        { icon: 'share-outline', label: 'Compartilhar / copiar link', onPress: () => send(code) },
        { icon: 'exit-outline', label: 'Sair da viagem compartilhada', danger: true, onPress: () => { leaveTrip(); setMsg('Você saiu. Os dados continuam neste aparelho, mas não sincronizam mais.'); } },
      ]} />
      {msg ? <Text style={{ color: t.muted }}>{msg}</Text> : null}
    </Group>
  );

  return (
    <Group style={{ padding: space(5), gap: space(3) }}>
      <Text style={{ color: t.ink, lineHeight: 21 }}>Compartilhe para a família editar junto: cada mudança aparece nos outros celulares em segundos, e funciona sem internet (envia quando voltar).</Text>
      <PrimaryButton label={busy ? 'Criando…' : 'Compartilhar esta viagem'} disabled={busy} onPress={() => run(async () => { const c = await shareTrip(); await send(c); })} />
      <Text style={{ color: t.muted, fontSize: 13 }}>Recebeu um código? Digite para entrar. Os dados deste aparelho serão substituídos pelos da viagem.</Text>
      <View style={{ flexDirection: 'row', gap: space(2), alignItems: 'center' }}>
        <View style={{ flex: 1 }}><Input value={typed} onChangeText={v => setTyped(v.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="Código de 10 letras" autoCapitalize="characters" maxLength={10} /></View>
        <PrimaryButton kind="ghost" label="Entrar" disabled={busy || !isTripCode(typed)} onPress={() => run(() => joinTrip(typed))} />
      </View>
      {msg ? <Text style={{ color: t.bad }}>{msg}</Text> : null}
    </Group>
  );
}
