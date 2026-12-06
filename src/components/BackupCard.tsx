import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Platform, Share, Text, TextInput, View } from 'react-native';
import { backupFileName, exportTrip, parseBackup, summarize, type TripData } from '../lib/backup.ts';
import { useTrip } from '../store.ts';
import { space, useTheme } from '../theme.ts';
import { ActionList, Group, PrimaryButton } from './ui.tsx';

const fmtDate = (iso: string) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'data desconhecida');

export default function BackupCard() {
  const t = useTheme(), s = useTrip();
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  const [pending, setPending] = useState<{ data: TripData; exportedAt: string } | null>(null);
  const [paste, setPaste] = useState(''), [showPaste, setShowPaste] = useState(false);
  const cur = summarize(s);

  const exportFile = async () => {
    const json = exportTrip(s);
    if (Platform.OS === 'web') {
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = backupFileName(); a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMsg({ text: `Arquivo ${backupFileName()} baixado. Guarde-o ou envie no grupo da família.` });
    } else {
      await Share.share({ title: 'Backup MyTrip', message: json });
    }
  };
  const copyText = async () => {
    try { await navigator.clipboard.writeText(exportTrip(s)); setMsg({ text: 'Backup copiado. Cole no WhatsApp ou num bloco de notas.' }); }
    catch { setMsg({ text: 'Não foi possível copiar neste navegador; use "Baixar arquivo".', bad: true }); }
  };
  const load = (text: string) => {
    try { setPending(parseBackup(text)); setMsg(null); }
    catch (e) { setPending(null); setMsg({ text: (e as Error).message, bad: true }); }
  };
  const pickFile = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain'], copyToCacheDirectory: true });
    if (r.canceled) return;
    try { load(await (await fetch(r.assets[0].uri)).text()); } catch { setMsg({ text: 'Não foi possível ler o arquivo.', bad: true }); }
  };
  const apply = () => {
    if (!pending) return;
    s.importData(pending.data); setPending(null); setPaste(''); setShowPaste(false);
    setMsg({ text: 'Viagem importada. Os dados anteriores deste aparelho foram substituídos.' });
  };

  return (
    <Group style={{ padding: space(5), gap: space(3) }}>
      <Text style={{ color: t.ink, lineHeight: 21 }}>Os dados ficam só neste aparelho. Exporte para ter uma cópia de segurança ou mandar a viagem para a família.</Text>
      <Text style={{ color: t.muted, fontSize: 13 }}>Neste aparelho: {cur.stops} paradas · {cur.expenses} gastos · {cur.saved} salvos.</Text>
      <ActionList actions={[
        { icon: 'share-outline', label: Platform.OS === 'web' ? 'Baixar arquivo' : 'Exportar / enviar', onPress: exportFile },
        ...(Platform.OS === 'web' ? [{ icon: 'copy-outline', label: 'Copiar texto', onPress: copyText }] : []),
        { icon: 'folder-open-outline', label: 'Importar arquivo', onPress: pickFile },
        { icon: 'clipboard-outline', label: showPaste ? 'Fechar colar texto' : 'Colar texto', onPress: () => setShowPaste(!showPaste) },
      ]} />
      {showPaste && (
        <View style={{ gap: space(2) }}>
          <TextInput multiline value={paste} onChangeText={setPaste} placeholder="Cole aqui o texto do backup" placeholderTextColor={t.muted} autoCapitalize="none" autoCorrect={false}
            style={{ minHeight: 96, borderWidth: 1, borderColor: t.line, borderRadius: 10, padding: 12, fontSize: 16, color: t.ink, backgroundColor: t.bg, textAlignVertical: 'top' }} />
          <PrimaryButton kind="ghost" label="Ler backup" disabled={!paste.trim()} onPress={() => load(paste)} />
        </View>
      )}
      {pending && (() => { const n = summarize(pending.data); return (
        <View style={{ gap: space(2), padding: space(4), borderRadius: 12, backgroundColor: t.soft }}>
          <Text style={{ color: t.ink, fontWeight: '700' }}>Backup de {fmtDate(pending.exportedAt)}</Text>
          <Text style={{ color: t.ink }}>{n.stops} paradas · {n.expenses} gastos · {n.saved} salvos. Importar substitui tudo o que está neste aparelho.</Text>
          <PrimaryButton label="Substituir pelos dados do backup" onPress={apply} />
          <PrimaryButton kind="ghost" label="Cancelar" onPress={() => setPending(null)} />
        </View>
      ); })()}
      {msg && <Text style={{ color: msg.bad ? t.bad : t.ok, fontWeight: '600' }}>{msg.text}</Text>}
    </Group>
  );
}
