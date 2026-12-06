import type { Category, CityCode, Day, Expense, Flight, Item, Place, SavedPost, SuggestionStatus } from '../types.ts';

export interface TripData {
  days: Day[]; archived: Item[]; saved: SavedPost[]; suggestionStatus: Record<string, SuggestionStatus>;
  expenses: Expense[]; budget: Record<Category, number>; fxRate: number; fxDate?: string; checked: string[];
  flights?: Flight[]; hotels?: Record<CityCode, Place>; // opcionais: backups antigos não têm
}
export interface Backup { app: 'mytrip'; version: 1; exportedAt: string; data: TripData }

const pick = (s: TripData): TripData => ({ days: s.days, archived: s.archived, saved: s.saved, suggestionStatus: s.suggestionStatus, expenses: s.expenses, budget: s.budget, fxRate: s.fxRate, fxDate: s.fxDate, checked: s.checked, flights: s.flights, hotels: s.hotels });

export function exportTrip(s: TripData, now = new Date()): string {
  const b: Backup = { app: 'mytrip', version: 1, exportedAt: now.toISOString(), data: pick(s) };
  return JSON.stringify(b);
}

export const backupFileName = (now = new Date()) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `mytrip-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}.json`;
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown) => typeof v === 'string';
const validItem = (i: unknown) => isObj(i) && isStr(i.id) && isStr(i.time) && isNum(i.durationMin) && isNum(i.costUsd) && isObj(i.place) && isStr(i.place.name) && isNum(i.place.lat) && isNum(i.place.lng);
const validExpense = (e: unknown) => isObj(e) && isStr(e.id) && isStr(e.date) && isStr(e.description) && isStr(e.category) && isStr(e.person) && isNum(e.amount) && (e.currency === 'USD' || e.currency === 'BRL') && isNum(e.fxRate) && (e.fxRate as number) > 0;

/** Lê um backup e devolve os dados, ou lança um erro com mensagem para o usuário. Nada é aplicado se algo estiver inválido. */
export function parseBackup(text: string): { data: TripData; exportedAt: string } {
  let raw: unknown;
  try { raw = JSON.parse(text.trim()); } catch { throw new Error('O conteúdo não é um backup válido (JSON ilegível).'); }
  if (!isObj(raw) || raw.app !== 'mytrip') throw new Error('Este arquivo não é um backup do MyTrip.');
  if (raw.version !== 1) throw new Error(`Versão de backup não suportada (${String(raw.version)}).`);
  const d = raw.data;
  if (!isObj(d)) throw new Error('Backup sem dados.');
  if (!Array.isArray(d.days) || !d.days.every(x => isObj(x) && isStr(x.date) && (x.city === 'ORL' || x.city === 'NYC') && Array.isArray(x.items) && x.items.every(validItem)))
    throw new Error('Roteiro inválido no backup.');
  if (!Array.isArray(d.expenses) || !d.expenses.every(validExpense)) throw new Error('Gastos inválidos no backup.');
  if (!isObj(d.budget) || !Object.values(d.budget).every(isNum)) throw new Error('Orçamento inválido no backup.');
  if (!isNum(d.fxRate) || (d.fxRate as number) <= 0) throw new Error('Cotação inválida no backup.');
  const data: TripData = {
    days: d.days as Day[],
    archived: Array.isArray(d.archived) ? (d.archived.filter(validItem) as Item[]) : [],
    saved: Array.isArray(d.saved) ? (d.saved.filter(p => isObj(p) && isStr(p.id) && isStr(p.url)) as SavedPost[]) : [],
    suggestionStatus: isObj(d.suggestionStatus) ? (d.suggestionStatus as Record<string, SuggestionStatus>) : {},
    expenses: d.expenses as Expense[],
    budget: d.budget as Record<Category, number>,
    fxRate: d.fxRate as number,
    fxDate: isStr(d.fxDate) ? (d.fxDate as string) : undefined,
    checked: Array.isArray(d.checked) ? d.checked.filter(isStr) as string[] : [],
    flights: Array.isArray(d.flights) ? (d.flights.filter(f => isObj(f) && isStr(f.id) && isStr(f.date) && isStr(f.route)) as Flight[]) : undefined,
    hotels: isObj(d.hotels) && (['ORL', 'NYC'] as const).every(c => isObj((d.hotels as Record<string, unknown>)[c]) && isNum(((d.hotels as Record<string, Record<string, unknown>>)[c]).lat) && isNum(((d.hotels as Record<string, Record<string, unknown>>)[c]).lng)) ? (d.hotels as Record<CityCode, Place>) : undefined,
  };
  if (!data.flights) delete data.flights;
  if (!data.hotels) delete data.hotels;
  return { data, exportedAt: isStr(raw.exportedAt) ? (raw.exportedAt as string) : '' };
}

export const summarize = (d: TripData) => ({ stops: d.days.reduce((a, x) => a + x.items.length, 0), expenses: d.expenses.length, saved: d.saved.length });
