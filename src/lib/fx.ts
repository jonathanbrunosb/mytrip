import type { Expense } from '../types.ts';

/** Converte um gasto para BRL usando a cotação gravada no lançamento (o histórico não muda quando a cotação muda). */
export const toBrl = (e: Pick<Expense, 'amount' | 'currency' | 'fxRate'>) => (e.currency === 'BRL' ? e.amount : e.amount * e.fxRate);

const pad = (n: number) => String(n).padStart(2, '0');
/** Formato MM-DD-YYYY exigido pela API PTAX do Banco Central. */
export const ptaxDate = (d: Date) => `${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${d.getFullYear()}`;

/** Cotação PTAX de venda do dia; recua até 7 dias para cobrir fins de semana e feriados. */
export async function fetchPtax(today = new Date(), fetchFn: typeof fetch = fetch): Promise<{ rate: number; date: string } | null> {
  for (let back = 0; back < 7; back++) {
    const d = new Date(today); d.setDate(d.getDate() - back);
    const url = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao='${ptaxDate(d)}'&$format=json`;
    try {
      const r = await fetchFn(url); if (!r.ok) continue;
      const j = (await r.json()) as { value?: { cotacaoVenda: number }[] };
      const v = j.value?.at(-1); if (v) return { rate: v.cotacaoVenda, date: ptaxDate(d) };
    } catch { return null; }
  }
  return null;
}

export const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const usd = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'USD' });

/** Quanto cada pessoa recebe (+) ou deve (-) para que todos paguem a mesma parte. */
export function settle(expenses: Expense[], people: string[]): Record<string, number> {
  const total = expenses.reduce((s, e) => s + toBrl(e), 0), share = total / people.length;
  return Object.fromEntries(people.map(p => [p, expenses.filter(e => e.person === p).reduce((s, e) => s + toBrl(e), 0) - share]));
}
