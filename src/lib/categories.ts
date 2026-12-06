import type { Category, Item, SavedPost, Suggestion } from '../types.ts';

export type IconSet = 'ion' | 'mci';
export interface CatStyle { icon: string; set: IconSet; color: string; label: string }

export const EXPENSE_CATS: Record<Category, CatStyle> = {
  Voos: { icon: 'airplane', set: 'ion', color: '#2563EB', label: 'Voos' },
  Hospedagem: { icon: 'bed', set: 'ion', color: '#7C3AED', label: 'Hospedagem' },
  'Alimentação': { icon: 'silverware-fork-knife', set: 'mci', color: '#0D9488', label: 'Alimentação' },
  Transporte: { icon: 'bus', set: 'ion', color: '#EA580C', label: 'Transporte' },
  Compras: { icon: 'bag-handle', set: 'ion', color: '#DB2777', label: 'Compras' },
  Passeios: { icon: 'ticket', set: 'ion', color: '#CA8A04', label: 'Passeios' },
  Extras: { icon: 'ellipsis-horizontal-circle', set: 'ion', color: '#64748B', label: 'Extras' },
};

/** Tipo visual de uma parada do roteiro, inferido de origem e nome (o modelo de dados não muda). */
export function stopStyle(it: Pick<Item, 'origin' | 'place'>): CatStyle {
  const n = it.place.name.toLowerCase();
  if (it.origin === 'voo' || /voo|aeroporto|airport|mco|lga|jfk/.test(n)) return EXPENSE_CATS.Voos;
  if (/hotel|check-in|descanso/.test(n)) return EXPENSE_CATS.Hospedagem;
  if (/outlet|mall|walmart|target|compras|macy|ross|century/.test(n)) return EXPENSE_CATS.Compras;
  if (/almoço|jantar|ceia|pizza|taco|chocolate|bakery|café|cheesecake|deli|restaurante/.test(n)) return EXPENSE_CATS['Alimentação'];
  if (/tramway|ferry|metrô|trem/.test(n)) return EXPENSE_CATS.Transporte;
  return { icon: 'map-marker-star', set: 'mci', color: '#0F5E73', label: 'Passeio' };
}

export const SAVED_KIND: Record<SavedPost['kind'], CatStyle> = {
  lugar: { icon: 'location', set: 'ion', color: '#0F5E73', label: 'Lugar' },
  restaurante: EXPENSE_CATS['Alimentação'],
  compras: EXPENSE_CATS.Compras,
  passeio: EXPENSE_CATS.Passeios,
  dica: { icon: 'bulb', set: 'ion', color: '#D97706', label: 'Dica' },
};
export const SUGGESTION_KIND: Record<Suggestion['kind'], CatStyle> = {
  comer: EXPENSE_CATS['Alimentação'], comprar: EXPENSE_CATS.Compras, viver: EXPENSE_CATS.Passeios,
};
