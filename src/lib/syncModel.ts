// Modelo de sincronização (puro, testável). Uma viagem compartilhada no Firestore é:
//   trips/{código}            → campos compartilhados (roteiro, voos, hotéis, checklist…)
//   trips/{código}/expenses/{id} → um documento por gasto (duas pessoas lançando ao mesmo tempo não se sobrescrevem)
// Capas, dia selecionado e preferências do aparelho NÃO são compartilhados.
import type { Expense } from '../types.ts';

export const SHARED_KEYS = ['days', 'archived', 'saved', 'suggestionStatus', 'budget', 'flights', 'hotels', 'checked', 'countries', 'profile', 'fxRate', 'fxDate'] as const;
export type SharedKey = (typeof SHARED_KEYS)[number];

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** O que mudou entre dois estados: campos do documento principal e gastos a gravar/apagar. */
export function diffShared(prev: Record<string, any>, next: Record<string, any>) {
  const patch: Record<string, unknown> = {};
  for (const k of SHARED_KEYS) if (!same(prev[k], next[k])) patch[k] = next[k] ?? null;
  const before = new Map<string, Expense>((prev.expenses ?? []).map((e: Expense) => [e.id, e]));
  const after = new Map<string, Expense>((next.expenses ?? []).map((e: Expense) => [e.id, e]));
  const upsert = [...after.values()].filter(e => !same(before.get(e.id), e));
  const remove = [...before.keys()].filter(id => !after.has(id));
  return { patch, upsert, remove, empty: !Object.keys(patch).length && !upsert.length && !remove.length };
}

/** Firestore não aceita `undefined`: converte para JSON puro. */
export const clean = <T,>(v: T): T => JSON.parse(JSON.stringify(v ?? null));

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O/1/I para não confundir ao ditar
export function newTripCode(rand: (n: number) => Uint8Array = n => crypto.getRandomValues(new Uint8Array(n))): string {
  return [...rand(10)].map(b => ALPHABET[b % ALPHABET.length]).join('');
}
export const isTripCode = (s: string | null | undefined): s is string => !!s && /^[A-HJ-NP-Z2-9]{10}$/.test(s);
