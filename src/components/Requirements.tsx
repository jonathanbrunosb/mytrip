import { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { COUNTRIES, rulesFor, SEVERITY, type RuleView, type Severity } from '../data/requirements.ts';
import { useTrip } from '../store.ts';
import { space, useTheme } from '../theme.ts';
import { ActionList, Group, Icon, ListRow, Note, Pill, SectionHeader, Sheet } from './ui.tsx';

const br = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
export const reqKey = (id: string) => `req:${id}`;

/** Regras aplicáveis à viagem atual (usado também no cabeçalho para contar pendências). */
export function useRules() {
  const s = useTrip();
  const departure = s.flights[0]?.date ?? '2026-12-18';
  const today = new Date().toLocaleDateString('sv-SE');
  const rules = rulesFor(s.countries, s.profile, departure, today);
  const pending = rules.filter(r => !s.checked.includes(reqKey(r.id)));
  return { rules, pending, critical: pending.filter(r => r.severity === 'bloqueia' || r.severity === 'obrigatorio') };
}

export default function Requirements() {
  const t = useTheme(), s = useTrip(), { rules, pending } = useRules();
  const [open, setOpen] = useState<RuleView | null>(null);
  const groups = (Object.keys(SEVERITY) as Severity[]).map(k => ({ k, items: rules.filter(r => r.severity === k) })).filter(g => g.items.length);
  const sevColor = (k: Severity) => (k === 'bloqueia' ? t.bad : k === 'obrigatorio' ? t.warn : k === 'lei' ? t.brand : t.muted);

  return (
    <>
      <SectionHeader title="Destinos da viagem" right="toque para marcar" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(2), paddingHorizontal: space(5), paddingBottom: space(3) }}>
        {COUNTRIES.map(c => <Pill key={c.code} label={`${c.flag} ${c.name.split(' (')[0]}`} active={s.countries.includes(c.code)} onPress={() => s.toggleCountry(c.code)} />)}
      </ScrollView>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2), paddingHorizontal: space(5), paddingBottom: space(2) }}>
        <Pill label="Viaja menor de 18" active={s.profile.menores} onPress={() => s.setProfile({ menores: !s.profile.menores })} />
        <Pill label="Alguém vai dirigir" active={s.profile.motorista} onPress={() => s.setProfile({ motorista: !s.profile.motorista })} />
        <Pill label="Leva remédio controlado" active={s.profile.remedios} onPress={() => s.setProfile({ remedios: !s.profile.remedios })} />
      </View>

      {!rules.length ? <Note>Marque ao menos um destino para ver documentos, prazos e leis que se aplicam.</Note> : groups.map(g => (
        <View key={g.k}>
          <SectionHeader title={SEVERITY[g.k].label} right={`${g.items.filter(r => s.checked.includes(reqKey(r.id))).length} de ${g.items.length}`} />
          <Group>
            {g.items.map((r, i) => {
              const done = s.checked.includes(reqKey(r.id)), late = r.overdue && !done;
              return (
                <ListRow key={r.id} last={i === g.items.length - 1} onPress={() => setOpen(r)} title={r.title}
                  left={<Pressable accessibilityRole="checkbox" accessibilityState={{ checked: done }} hitSlop={8} onPress={() => s.toggleCheck(reqKey(r.id))}>
                    <Icon name={done ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={done ? t.ok : sevColor(g.k)} /></Pressable>}
                  subtitle={<Text style={{ color: late ? t.bad : t.muted, fontSize: 13 }}>{r.country}{r.due ? ` · ${late ? 'atrasado, era até' : 'fazer até'} ${br(r.due)}` : ''}</Text>}
                  right={<Icon name="chevron-forward" size={18} color={t.muted} />} />
              );
            })}
          </Group>
        </View>
      ))}
      {rules.length ? <Note>{pending.length ? `${pending.length} itens pendentes. ` : 'Tudo conferido. '}Base revisada em dez/2026 a partir de fontes oficiais. Regras mudam: confira a fonte de cada item antes de embarcar. Não substitui orientação consular.</Note> : null}

      {open && (
        <Sheet visible title={open.country} onClose={() => setOpen(null)}>
          <Text style={{ color: sevColor(open.severity), fontWeight: '700', fontSize: 12, letterSpacing: 0.5 }}>{SEVERITY[open.severity].label.toUpperCase()}</Text>
          <Text style={{ color: t.ink, fontSize: 18, fontWeight: '600' }}>{open.title}</Text>
          <Text style={{ color: t.ink, fontSize: 15, lineHeight: 22 }}>{open.detail}</Text>
          {open.due ? <Text style={{ color: open.overdue ? t.bad : t.muted }}>Prazo sugerido: até {br(open.due)}</Text> : null}
          <ActionList actions={[
            { icon: 'open-outline', label: `Fonte oficial: ${open.source.label}`, onPress: () => Linking.openURL(open.source.url) },
            { icon: s.checked.includes(reqKey(open.id)) ? 'close-circle-outline' : 'checkmark-circle-outline', label: s.checked.includes(reqKey(open.id)) ? 'Desmarcar' : 'Marcar como resolvido', onPress: () => { s.toggleCheck(reqKey(open.id)); setOpen(null); } },
          ]} />
        </Sheet>
      )}
    </>
  );
}
