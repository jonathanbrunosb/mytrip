import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Body, CatIcon, CategoryGrid, Fab, FormRow, Group, Header, Input, Kpi, Label, ListRow, Note, Page, Pill, PrimaryButton, Progress, RowAmount, SectionHeader, Segmented, Sheet } from '../../components/ui.tsx';
import { TRAVELERS } from '../../data/seed.ts';
import { EXPENSE_CATS } from '../../lib/categories.ts';
import { brl, fetchPtax, settle, toBrl, usd } from '../../lib/fx.ts';
import { useTrip } from '../../store.ts';
import { space, useTheme } from '../../theme.ts';
import type { Category, Currency, Expense } from '../../types.ts';

const TRIP_DAYS = 8;
const DAILY_CATS: Category[] = ['Alimentação', 'Transporte', 'Compras', 'Passeios', 'Extras']; // o que se gasta no dia a dia da viagem
const pad = (n: number) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dayLabel = (iso: string) => {
  if (iso === today()) return 'Hoje';
  const s = new Date(`${iso}T12:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const num = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
type View_ = 'despesas' | 'estatisticas' | 'acerto';

export default function Gastos() {
  const t = useTheme(), s = useTrip(), cats = Object.keys(s.budget) as Category[];
  const [tab, setTab] = useState<View_>('despesas');
  const [form, setForm] = useState<Expense | 'new' | null>(null);
  const [fxNote, setFxNote] = useState('');
  useEffect(() => { fetchPtax().then(r => { if (r) { s.setFx(r.rate, r.date); setFxNote(`PTAX ${r.date.slice(3, 5)}/${r.date.slice(0, 2)}`); } else setFxNote('cotação salva'); }); }, []);

  const total = s.expenses.reduce((a, e) => a + toBrl(e), 0), budget = cats.reduce((a, c) => a + s.budget[c], 0);
  const daily = s.expenses.filter(e => DAILY_CATS.includes(e.category)), dailyDays = new Set(daily.map(e => e.date)).size || 1;
  const dailyAvg = daily.reduce((a, e) => a + toBrl(e), 0) / dailyDays, dailyBudget = DAILY_CATS.reduce((a, c) => a + s.budget[c], 0) / TRIP_DAYS;
  const groups = useMemo(() => {
    const m = new Map<string, Expense[]>();
    [...s.expenses].sort((a, b) => b.date.localeCompare(a.date)).forEach(e => m.set(e.date, [...(m.get(e.date) ?? []), e]));
    return [...m.entries()];
  }, [s.expenses]);

  return (
    <Page>
      <Header title="Gastos" below={<Segmented<View_> onBrand value={tab} onChange={setTab} options={[{ value: 'despesas', label: 'Despesas' }, { value: 'estatisticas', label: 'Estatísticas' }, { value: 'acerto', label: 'Acerto' }]} />}>
        <View style={{ flexDirection: 'row', gap: space(6) }}>
          <Kpi label="Total" value={total} max={budget} footLeft={`Sobra: ${brl(budget - total)}`} />
          <Kpi label="Média diária" value={dailyAvg} max={dailyBudget} footLeft="Sobra:" footRight={brl(dailyBudget - dailyAvg)} />
        </View>
      </Header>

      <Body pad={false}>
        {tab === 'despesas' && (groups.length ? groups.map(([date, list]) => (
          <View key={date}>
            <SectionHeader title={dayLabel(date)} right={num(list.reduce((a, e) => a + toBrl(e), 0))} />
            <Group>
              {list.map((e, i) => (
                <ListRow key={e.id} last={i === list.length - 1} onPress={() => setForm(e)} left={<CatIcon cat={EXPENSE_CATS[e.category]} />} title={e.description}
                  subtitle={`${e.category} · ${e.person}${e.currency === 'USD' ? ` · ${usd(e.amount)}` : ''}`} right={<RowAmount value={toBrl(e)} />} />
              ))}
            </Group>
          </View>
        )) : <Note>Nenhum gasto ainda. Toque em + para lançar.</Note>)}

        {tab === 'estatisticas' && (
          <>
            <SectionHeader title="Por categoria · previsto x realizado" />
            <Group>
              {cats.map((c, i) => { const r = s.expenses.filter(e => e.category === c).reduce((a, e) => a + toBrl(e), 0), over = r > s.budget[c]; return (
                <ListRow key={c} last={i === cats.length - 1} left={<CatIcon cat={EXPENSE_CATS[c]} />} title={c}
                  subtitle={<View style={{ gap: 6, marginTop: 4 }}><Progress value={r} max={s.budget[c]} color={over ? t.bad : EXPENSE_CATS[c].color} track={t.line} /><Text style={{ color: over ? t.bad : t.muted, fontSize: 12 }}>{over ? 'Acima do limite · ' : ''}{Math.round((r / s.budget[c]) * 100)}% de {brl(s.budget[c])}</Text></View>}
                  right={<RowAmount value={r} />} />
              ); })}
            </Group>
            <Note>Valores em reais pela cotação gravada em cada lançamento.</Note>
          </>
        )}

        {tab === 'acerto' && (() => { const bal = settle(s.expenses, TRAVELERS); return (
          <>
            <SectionHeader title={`Divisão igual entre ${TRAVELERS.length} · ${brl(total / TRAVELERS.length)} por pessoa`} />
            <Group>
              {TRAVELERS.map((p, i) => (
                <ListRow key={p} last={i === TRAVELERS.length - 1} left={<CatIcon cat={{ icon: 'person', set: 'ion', color: bal[p] >= 0 ? t.ok : t.bad, label: p }} />} title={p}
                  subtitle={`Pagou ${brl(s.expenses.filter(e => e.person === p).reduce((a, e) => a + toBrl(e), 0))}`}
                  right={<View style={{ alignItems: 'flex-end' }}><Text style={{ color: t.muted, fontSize: 11 }}>{bal[p] >= 0 ? 'recebe' : 'paga'}</Text><RowAmount value={bal[p]} color={bal[p] >= 0 ? t.ok : t.bad} /></View>} />
              ))}
            </Group>
          </>
        ); })()}
        <Note>US$ 1 = R$ {s.fxRate.toFixed(4)}{fxNote ? ` · ${fxNote}` : ''}</Note>
      </Body>
      <Fab label="Lançar gasto" onPress={() => setForm('new')} />
      {form && <ExpenseSheet expense={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </Page>
  );
}

function ExpenseSheet({ expense, onClose }: { expense?: Expense; onClose: () => void }) {
  const t = useTheme(), s = useTrip(), cats = Object.keys(s.budget) as Category[];
  const [f, setF] = useState({ description: expense?.description ?? '', amount: expense ? String(expense.amount).replace('.', ',') : '', currency: (expense?.currency ?? 'USD') as Currency, category: (expense?.category ?? 'Alimentação') as Category, person: expense?.person ?? TRAVELERS[0], date: expense?.date ?? today() });
  const amount = Number(f.amount.replace(/\./g, '').replace(',', '.'));
  const ok = amount > 0;
  const save = () => {
    if (!ok) return;
    const data = { description: f.description.trim() || f.category, amount, currency: f.currency, category: f.category, person: f.person, date: f.date };
    if (expense) s.updateExpense(expense.id, data); else s.addExpense(data);
    onClose();
  };
  const dates = [...new Set([today(), ...s.days.map(d => d.date)])];
  return (
    <Sheet visible title={expense ? 'Editar gasto' : 'Novo gasto'} onClose={onClose} action={{ label: 'Guardar', onPress: save, disabled: !ok }}>
      <FormRow icon="pencil"><Input value={f.description} onChangeText={description => setF({ ...f, description })} placeholder="Descrição (ex.: Almoço)" /></FormRow>
      <FormRow icon="cash-outline">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
          <View style={{ flex: 1 }}><Input big keyboardType="decimal-pad" value={f.amount} onChangeText={amount => setF({ ...f, amount })} placeholder="0,00" autoFocus={!expense} /></View>
          <View style={{ width: 140 }}><Segmented<Currency> value={f.currency} onChange={currency => setF({ ...f, currency })} options={[{ value: 'USD', label: 'US$' }, { value: 'BRL', label: 'R$' }]} /></View>
        </View>
        {ok && f.currency === 'USD' && <Text style={{ color: t.muted, marginTop: 4 }}>≈ {brl(amount * (expense?.currency === 'USD' ? expense.fxRate : s.fxRate))}</Text>}
      </FormRow>
      <FormRow icon="calendar-outline"><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{dates.map(d => <Pill key={d} label={d === today() ? 'Hoje' : `${d.slice(8)}/${d.slice(5, 7)}`} active={f.date === d} onPress={() => setF({ ...f, date: d })} />)}</View></FormRow>
      <FormRow icon="person-outline"><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{TRAVELERS.map(p => <Pill key={p} label={p} active={f.person === p} onPress={() => setF({ ...f, person: p })} />)}</View></FormRow>
      <Label>Categoria</Label>
      <CategoryGrid items={cats.map(c => ({ key: c, cat: EXPENSE_CATS[c] }))} value={f.category} onChange={category => setF({ ...f, category })} />
      {expense && <PrimaryButton kind="danger" label="Excluir gasto" onPress={() => { s.removeExpense(expense.id); onClose(); }} />}
      <Pressable onPress={onClose} />
    </Sheet>
  );
}
