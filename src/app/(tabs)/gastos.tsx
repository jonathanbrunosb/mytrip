import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Body, Button, Card, Field, H2, Meter, Row, Screen, Segmented } from '../../components/ui.tsx';
import { TRAVELERS } from '../../data/seed.ts';
import { brl, fetchPtax, settle, toBrl, usd } from '../../lib/fx.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';
import type { Category, Currency } from '../../types.ts';

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export default function Gastos() {
  const t = useTheme(), s = useTrip(), cats = Object.keys(s.budget) as Category[];
  const [f, setF] = useState({ amount: '', currency: 'USD' as Currency, category: 'Alimentação' as Category, person: TRAVELERS[0], description: '' });
  const [fxText, setFxText] = useState(String(s.fxRate)), [fxMsg, setFxMsg] = useState('');
  useEffect(() => { fetchPtax().then(r => { if (r) { s.setFx(r.rate, r.date); setFxText(r.rate.toFixed(4)); setFxMsg(`PTAX venda de ${r.date.replace(/(\d+)-(\d+)-(\d+)/, '$2/$1/$3')} (Banco Central)`); } else setFxMsg('Sem conexão com o Banco Central: usando a última cotação salva.'); }); }, []);

  const total = s.expenses.reduce((a, e) => a + toBrl(e), 0), budget = cats.reduce((a, c) => a + s.budget[c], 0), bal = settle(s.expenses, TRAVELERS);
  const amount = Number(f.amount.replace(',', '.'));
  const add = () => { if (!(amount > 0)) return; s.addExpense({ date: today(), description: f.description.trim() || f.category, category: f.category, person: f.person, amount, currency: f.currency }); setF({ ...f, amount: '', description: '' }); };
  const Kpi = ({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) => (
    <Card style={{ flexGrow: 1, flexBasis: 220 }}><Body muted>{label}</Body><Text style={{ color: color ?? t.ink, fontSize: 22, fontWeight: '800', marginTop: 2, fontVariant: ['tabular-nums'] }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>{sub ? <Body muted>{sub}</Body> : null}</Card>
  );

  return (
    <Screen title="Gastos" subtitle={`Moeda base: real · US$ 1 = R$ ${s.fxRate.toFixed(4)}`}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
        <Kpi label="Gasto total" value={brl(total)} sub={usd(total / s.fxRate)} />
        <Kpi label="Orçamento" value={brl(budget)} sub={`${Math.round((total / budget) * 100)}% usado`} />
        <Kpi label="Saldo" value={brl(budget - total)} color={budget - total < 0 ? t.bad : t.ok} />
        <Kpi label="Por pessoa" value={brl(total / TRAVELERS.length)} sub={`${TRAVELERS.length} viajantes`} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(4) }}>
        <Card style={{ flexGrow: 1.2, flexBasis: 360, gap: space(3) }}>
          <H2>Lançar gasto</H2>
          <Row style={{ alignItems: 'flex-end' }}><Field label="Valor" keyboardType="decimal-pad" value={f.amount} onChangeText={amount => setF({ ...f, amount })} placeholder="0,00" /><Segmented<Currency> value={f.currency} onChange={currency => setF({ ...f, currency })} options={[{ value: 'USD', label: 'US$' }, { value: 'BRL', label: 'R$' }]} /></Row>
          {amount > 0 && f.currency === 'USD' && <Body muted>= {brl(amount * s.fxRate)} na cotação de hoje</Body>}
          <Segmented<Category> value={f.category} onChange={category => setF({ ...f, category })} options={cats.map(c => ({ value: c, label: c }))} />
          <Segmented<string> value={f.person} onChange={person => setF({ ...f, person })} options={TRAVELERS.map(p => ({ value: p, label: p }))} />
          <Field label="Descrição" value={f.description} onChangeText={description => setF({ ...f, description })} />
          <Row><Button label="Lançar" disabled={!(amount > 0)} onPress={add} /></Row>
          <Row style={{ alignItems: 'flex-end' }}><Field label="Cotação USD → BRL" keyboardType="decimal-pad" value={fxText} onChangeText={setFxText} /><Button kind="ghost" label="Usar esta cotação" onPress={() => { const v = Number(fxText.replace(',', '.')); if (v > 0) { s.setFx(v); setFxMsg('Cotação manual (ex.: a do cartão ou da casa de câmbio).'); } }} /></Row>
          {fxMsg ? <Body muted>{fxMsg}. Cada gasto guarda a cotação do dia em que foi lançado.</Body> : null}
          <View style={{ marginTop: space(2) }}>
            {s.expenses.map(e => (
              <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(2.5), borderTopWidth: 1, borderTopColor: t.line }}>
                <View style={{ flex: 1 }}><Text style={{ color: t.ink, fontWeight: '700' }}>{e.description}</Text><Body muted>{e.date.split('-').reverse().join('/')} · {e.category} · {e.person}</Body></View>
                <View style={{ alignItems: 'flex-end' }}><Text style={{ color: t.ink, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{brl(toBrl(e))}</Text>{e.currency === 'USD' && <Body muted>{usd(e.amount)} × {e.fxRate.toFixed(2)}</Body>}</View>
                <Button small kind="ghost" label="✕" accessibilityLabel={`Excluir ${e.description}`} onPress={() => s.removeExpense(e.id)} />
              </View>
            ))}
          </View>
        </Card>
        <Card style={{ flexGrow: 1, flexBasis: 300, gap: space(3) }}>
          <H2>Previsto x realizado</H2>
          {cats.map(c => { const r = s.expenses.filter(e => e.category === c).reduce((a, e) => a + toBrl(e), 0); return (
            <View key={c} style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><Text style={{ color: r > s.budget[c] ? t.bad : t.ink, fontWeight: '700' }}>{c}{r > s.budget[c] ? ' · acima do limite' : ''}</Text><Body muted>{brl(r)} de {brl(s.budget[c])}</Body></Row><Meter value={r} max={s.budget[c]} /></View>
          ); })}
          <H2>Acerto entre o grupo</H2>
          {TRAVELERS.map(p => <Row key={p} style={{ justifyContent: 'space-between' }}><Body>{p}</Body><Text style={{ color: bal[p] >= 0 ? t.ok : t.bad, fontWeight: '700' }}>{bal[p] >= 0 ? `recebe ${brl(bal[p])}` : `paga ${brl(-bal[p])}`}</Text></Row>)}
        </Card>
      </View>
    </Screen>
  );
}
