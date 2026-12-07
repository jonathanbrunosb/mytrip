import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { BUDGET, CITIES, FLIGHTS, seedDays, seedExpenses, seedSaved } from './data/seed.ts';
import type { Profile } from './data/requirements.ts';
import type { TripData } from './lib/backup.ts';
import type { CityCode, Flight, Place, Category, Day, Expense, Item, SavedPost, Suggestion, SuggestionStatus } from './types.ts';

const uid = () => Math.random().toString(36).slice(2, 10);
const byTime = (a: Item, b: Item) => a.time.localeCompare(b.time);
const lightestDay = (days: Day[], city: string) => days.map((d, i) => ({ d, i })).filter(x => x.d.city === city).sort((a, b) => a.d.items.length - b.d.items.length)[0]?.i ?? 0;

interface State {
  days: Day[]; archived: Item[]; saved: SavedPost[]; suggestionStatus: Record<string, SuggestionStatus>;
  expenses: Expense[]; budget: Record<Category, number>; flights: Flight[]; hotels: Record<CityCode, Place>; fxRate: number; fxDate?: string; checked: string[]; selectedDay: number; countries: string[]; profile: Profile; covers: Partial<Record<CityCode, string>>; shareCode?: string;
  setCover(city: CityCode, uri?: string): void;
  toggleCountry(code: string): void; setProfile(p: Partial<Profile>): void;
  selectDay(i: number): void;
  upsertItem(day: number, item: Omit<Item, 'id'> & { id?: string }, fromDay?: number): void;
  moveItem(day: number, index: number, dir: -1 | 1): void;
  moveToDay(from: number, index: number, to: number): void;
  duplicateItem(day: number, index: number): void;
  archiveItem(day: number, index: number): void;
  restoreItem(id: string): void;
  freeDay(day: number): void;
  addSaved(posts: SavedPost[]): number;
  updateSaved(id: string, patch: Partial<SavedPost>): void;
  savedToItinerary(id: string): string | null;
  setSuggestion(s: Suggestion, status: SuggestionStatus): void;
  addExpense(e: Omit<Expense, 'id' | 'fxRate'>): void;
  removeExpense(id: string): void;
  updateExpense(id: string, patch: Partial<Omit<Expense, 'id'>>): void;
  setFx(rate: number, date?: string): void;
  toggleCheck(k: string): void;
  upsertFlight(f: Omit<Flight, 'id'> & { id?: string }): void;
  removeFlight(id: string): void;
  setHotel(city: CityCode, p: Place): void;
  reset(): void;
  importData(d: TripData): void;
}

const initial = () => ({ flights: FLIGHTS, hotels: { ORL: CITIES.ORL.hotel, NYC: CITIES.NYC.hotel } as Record<CityCode, Place>, days: seedDays(), archived: [] as Item[], saved: seedSaved, suggestionStatus: {}, expenses: seedExpenses, budget: { ...BUDGET }, fxRate: 5.42, checked: [] as string[], selectedDay: 0, covers: {} as Partial<Record<CityCode, string>>, countries: ['US'], profile: { menores: false, motorista: true, remedios: false } as Profile });

export const useTrip = create<State>()(persist((set, get) => {
  const edit = (fn: (days: Day[]) => void) => { const days = structuredClone(get().days); fn(days); set({ days }); };
  return {
    ...initial(),
    selectDay: i => set({ selectedDay: i }),
    upsertItem: (day, item, fromDay) => edit(ds => {
      const id = item.id ?? uid();
      if (fromDay != null) ds[fromDay].items = ds[fromDay].items.filter(x => x.id !== id);
      ds[day].items = [...ds[day].items.filter(x => x.id !== id), { ...item, id }].sort(byTime);
    }),
    // Trocar de posição troca também os horários: a ordem do dia é sempre a ordem do relógio.
    moveItem: (day, i, dir) => edit(ds => {
      const it = ds[day].items, j = i + dir; if (j < 0 || j >= it.length) return;
      [it[i].time, it[j].time] = [it[j].time, it[i].time]; [it[i], it[j]] = [it[j], it[i]];
    }),
    moveToDay: (from, i, to) => edit(ds => { const [x] = ds[from].items.splice(i, 1); ds[to].items.push(x); ds[to].items.sort(byTime); }),
    duplicateItem: (day, i) => edit(ds => { ds[day].items.splice(i + 1, 0, { ...ds[day].items[i], id: uid() }); }),
    archiveItem: (day, i) => { const x = get().days[day].items[i]; edit(ds => { ds[day].items.splice(i, 1); }); set({ archived: [x, ...get().archived] }); },
    restoreItem: id => { const x = get().archived.find(a => a.id === id); if (!x) return; set({ archived: get().archived.filter(a => a.id !== id) }); const d = get().selectedDay; edit(ds => { ds[d].items.push(x); ds[d].items.sort(byTime); }); },
    freeDay: day => edit(ds => {
      const others = ds.map((d, i) => i).filter(i => i !== day && ds[i].city === ds[day].city);
      if (!others.length) return;
      ds[day].items.forEach(x => { const t = others.sort((a, b) => ds[a].items.length - ds[b].items.length)[0]; ds[t].items.push(x); ds[t].items.sort(byTime); });
      ds[day].items = [];
    }),
    addSaved: posts => { const have = new Set(get().saved.map(p => p.id)); const fresh = posts.filter(p => !have.has(p.id)); set({ saved: [...fresh, ...get().saved] }); return fresh.length; },
    updateSaved: (id, patch) => set({ saved: get().saved.map(p => (p.id === id ? { ...p, ...patch } : p)) }),
    savedToItinerary: id => {
      const p = get().saved.find(x => x.id === id); if (!p?.city) return null;
      const d = lightestDay(get().days, p.city);
      get().upsertItem(d, { time: '16:00', durationMin: 60, costUsd: 0, origin: 'instagram', place: p.place ?? { ...get().hotels[p.city], name: p.summary }, note: [p.tip, p.address, p.priceUsd && `US$ ${p.priceUsd}`, `${p.author} · ${p.url}`].filter(Boolean).join(' · ') });
      get().updateSaved(id, { usedInDay: get().days[d].date }); return get().days[d].date;
    },
    setSuggestion: (s, status) => {
      const cur = get().suggestionStatus[s.id], next = cur === status ? undefined : status;
      set({ suggestionStatus: { ...get().suggestionStatus, [s.id]: next as SuggestionStatus } });
      if (next === 'quero') get().upsertItem(lightestDay(get().days, s.city), { time: s.kind === 'comer' ? '13:00' : '15:00', durationMin: 60, costUsd: s.costUsd, origin: 'sugestao', place: s.place });
    },
    addExpense: e => set({ expenses: [{ ...e, id: uid(), fxRate: e.currency === 'BRL' ? 1 : get().fxRate }, ...get().expenses] }),
    updateExpense: (id, patch) => set({ expenses: get().expenses.map(e => (e.id === id ? { ...e, ...patch, fxRate: (patch.currency ?? e.currency) === 'BRL' ? 1 : patch.currency && patch.currency !== e.currency ? get().fxRate : e.fxRate } : e)) }),
    removeExpense: id => set({ expenses: get().expenses.filter(e => e.id !== id) }),
    setFx: (fxRate, fxDate) => set({ fxRate, fxDate }),
    toggleCheck: k => set({ checked: get().checked.includes(k) ? get().checked.filter(x => x !== k) : [...get().checked, k] }),
    upsertFlight: f => { const id = f.id ?? uid(); set({ flights: [...get().flights.filter(x => x.id !== id), { ...f, id }].sort((a, b) => (a.date + a.times).localeCompare(b.date + b.times)) }); },
    removeFlight: id => set({ flights: get().flights.filter(x => x.id !== id) }),
    setHotel: (city, p) => set({ hotels: { ...get().hotels, [city]: p } }),
    toggleCountry: c => set({ countries: get().countries.includes(c) ? get().countries.filter(x => x !== c) : [...get().countries, c] }),
    setProfile: p => set({ profile: { ...get().profile, ...p } }),
    setCover: (city, uri) => { const c = { ...get().covers }; if (uri) c[city] = uri; else delete c[city]; set({ covers: c }); },
    reset: () => set(initial()),
    importData: d => set({ ...d, flights: d.flights ?? get().flights, hotels: d.hotels ?? get().hotels, countries: d.countries ?? get().countries, profile: d.profile ?? get().profile, covers: d.covers ?? get().covers, selectedDay: 0 }),
  };
}, {
  name: 'roteiro-trip-v1', storage: createJSONStorage(() => AsyncStorage), version: 2,
  // v2: entram os 66 locais dos posts do Instagram (dez/2026) e a hospedagem de Kissimmee; saem os exemplos.
  migrate: (old: any, v) => {
    if (v < 2 && old) {
      const mine = (old.saved ?? []).filter((p: SavedPost) => !/^ex\d$/.test(p.id));
      const have = new Set(mine.map((p: SavedPost) => p.id));
      old.saved = [...seedSaved.filter(p => !have.has(p.id)), ...mine];
      if (old.hotels?.ORL?.name === 'Hotel · Lake Buena Vista') old.hotels.ORL = { ...old.hotels.ORL, name: CITIES.ORL.hotel.name, address: CITIES.ORL.hotel.address };
    }
    return old;
  },
}));
