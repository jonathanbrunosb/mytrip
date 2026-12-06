import { Pressable, Text, View } from 'react-native';
import BackupCard from '../../components/BackupCard.tsx';
import { Body, CatIcon, Group, Header, Icon, ListRow, Note, Page, PrimaryButton, SectionHeader } from '../../components/ui.tsx';
import { CHECKLIST, CITIES, FLIGHTS } from '../../data/seed.ts';
import { EXPENSE_CATS } from '../../lib/categories.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';

export default function Viagem() {
  const t = useTheme(), s = useTrip(), done = CHECKLIST.filter(c => s.checked.includes(c)).length;
  const days = Math.ceil((new Date('2026-12-18T00:00').getTime() - Date.now()) / 86400000);
  return (
    <Page>
      <Header title="Viagem">
        <View style={{ flexDirection: 'row', gap: space(8) }}>
          <View><Text style={{ color: t.onBrandMuted, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }}>{days > 0 ? 'FALTAM' : 'VIAGEM'}</Text><Text style={{ color: t.onBrand, fontSize: 34, fontWeight: '300' }}>{days > 0 ? `${days} dias` : 'em curso'}</Text></View>
          <View><Text style={{ color: t.onBrandMuted, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }}>CHECKLIST</Text><Text style={{ color: t.onBrand, fontSize: 34, fontWeight: '300' }}>{done}/{CHECKLIST.length}</Text></View>
        </View>
      </Header>
      <Body pad={false}>
        <SectionHeader title="Voos" right="horários ilustrativos" />
        <Group>{FLIGHTS.map((f, i) => <ListRow key={f.id} last={i === FLIGHTS.length - 1} left={<CatIcon cat={EXPENSE_CATS.Voos} />} title={f.route} subtitle={`${f.times}${f.locator ? ` · ${f.locator}` : ''}`} right={<Text style={{ color: t.ink, fontSize: 15, fontWeight: '600' }}>{f.date.slice(8)}/12</Text>} />)}</Group>
        <SectionHeader title="Hospedagem" />
        <Group>{Object.values(CITIES).map((c, i) => <ListRow key={c.code} last={i === 1} left={<CatIcon cat={EXPENSE_CATS.Hospedagem} />} title={c.hotel.name} subtitle={c.name} />)}</Group>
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
    </Page>
  );
}
