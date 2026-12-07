import { useEffect, useState } from 'react';
import { Platform, Text } from 'react-native';
import { joinTrip, resume, syncAvailable } from '../lib/sync.ts';
import { isTripCode } from '../lib/syncModel.ts';
import { useTrip } from '../store.ts';
import { useTheme } from '../theme.ts';
import { PrimaryButton, Sheet } from './ui.tsx';

/** Abre o convite (?v=CÓDIGO) e retoma a sincronização ao abrir o app. */
export default function JoinFromLink() {
  const t = useTheme(), current = useTrip(s => s.shareCode);
  const [code, setCode] = useState<string | null>(null), [err, setErr] = useState<string>(), [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!syncAvailable) return;
    const go = () => {
      const v = Platform.OS === 'web' ? new URLSearchParams(location.search).get('v') : null;
      if (Platform.OS === 'web' && v) history.replaceState(null, '', location.pathname);
      if (isTripCode(v) && v !== useTrip.getState().shareCode) setCode(v); else resume();
    };
    useTrip.persist.hasHydrated() ? go() : useTrip.persist.onFinishHydration(go);
  }, []);
  if (!code) return null;
  return (
    <Sheet visible title="Convite de viagem" onClose={() => { setCode(null); resume(); }} action={{ label: busy ? 'Entrando…' : 'Entrar', disabled: busy, onPress: async () => { setBusy(true); try { await joinTrip(code); setCode(null); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } } }}>
      <Text style={{ color: t.ink, fontSize: 16, lineHeight: 23 }}>Você foi convidado para editar a viagem <Text style={{ fontWeight: '700' }}>{code}</Text> junto com a família.</Text>
      <Text style={{ color: t.muted, lineHeight: 20 }}>{current ? 'Você sairá da viagem compartilhada atual. ' : ''}O roteiro, os gastos e o checklist deste aparelho serão substituídos pelos da viagem. Se tiver algo só aqui, exporte um backup antes.</Text>
      {err ? <Text style={{ color: t.bad }}>{err}</Text> : null}
      <PrimaryButton kind="ghost" label="Agora não" onPress={() => { setCode(null); resume(); }} />
    </Sheet>
  );
}
