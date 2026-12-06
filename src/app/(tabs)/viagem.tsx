import { Pressable, Text, View } from 'react-native';
import BackupCard from '../../components/BackupCard.tsx';
import { Body, Button, Card, H2, Row, Screen } from '../../components/ui.tsx';
import { CHECKLIST, CITIES, FLIGHTS } from '../../data/seed.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';

export default function Viagem() {
  const t = useTheme(), s = useTrip(), done = CHECKLIST.filter(c => s.checked.includes(c)).length;
  return (
    <Screen title="Voos e preparação" subtitle={`Checklist: ${done} de ${CHECKLIST.length}`}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(4) }}>
        <Card style={{ flexGrow: 1, flexBasis: 320 }}>
          <H2>Voos</H2>
          {FLIGHTS.map(f => (
            <View key={f.id} style={{ flexDirection: 'row', gap: space(4), paddingVertical: space(3), borderTopWidth: 1, borderTopColor: t.line }}>
              <Text style={{ color: t.ink, fontWeight: '800', width: 56 }}>{f.date.slice(8)}/12</Text>
              <View style={{ flex: 1 }}><Text style={{ color: t.ink, fontWeight: '700', fontSize: 16 }}>{f.route}</Text><Body muted>{f.times}{f.locator ? ` · ${f.locator}` : ' · localizador a preencher'}</Body></View>
            </View>
          ))}
          <Body muted style={{ marginTop: space(2) }}>Horários ilustrativos. Fase 2: encaminhar o e-mail da reserva e a IA preenche voo, horário e localizador; busca de voos via Duffel.</Body>
          <H2>Hospedagem</H2>
          {Object.values(CITIES).map(c => <Body key={c.code}>{c.name}: {c.hotel.name}</Body>)}
        </Card>
        <Card style={{ flexGrow: 1, flexBasis: 320 }}>
          <H2>Checklist</H2>
          {CHECKLIST.map(c => { const on = s.checked.includes(c); return (
            <Pressable key={c} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => s.toggleCheck(c)} style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: 44, borderTopWidth: 1, borderTopColor: t.line }}>
              <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: on ? t.ok : t.line, backgroundColor: on ? t.ok : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on && <Text style={{ color: '#fff', fontWeight: '900', fontSize: 13 }}>✓</Text>}</View>
              <Text style={{ color: on ? t.muted : t.ink, textDecorationLine: on ? 'line-through' : 'none', flex: 1 }}>{c}</Text>
            </Pressable>
          ); })}
          <Row style={{ marginTop: space(4) }}><Button kind="danger" label="Restaurar dados do caso-teste" onPress={s.reset} /></Row>
        </Card>
      </View>
      <BackupCard />
    </Screen>
  );
}
