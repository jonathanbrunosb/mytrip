import type { Place, SavedPost, Suggestion } from '../types.ts';

const KIND: Partial<Record<SavedPost['kind'], Suggestion['kind']>> = { restaurante: 'comer', compras: 'comprar', passeio: 'viver', lugar: 'viver' };

/** Primeiro número do preço do post ("a partir de 4.99", "8-15", "12.45"). */
export const firstPrice = (s?: string) => { const m = s?.replace(',', '.').match(/\d+(\.\d+)?/); return m ? Number(m[0]) : 0; };

/** Locais salvos do Instagram viram sugestões (sem coordenada: posição aproximada do hotel até alguém buscar o endereço). */
export function savedToSuggestions(saved: SavedPost[], hotels: Record<string, Place>): Suggestion[] {
  return saved.filter(p => p.city && KIND[p.kind] && (p.tip || p.id.startsWith('loc-'))).map(p => {
    const usd = firstPrice(p.priceUsd), name = p.summary.split(' · ')[0];
    return {
      id: `ig-${p.id}`, city: p.city!, kind: KIND[p.kind]!, name, rating: 0,
      price: (usd === 0 ? 2 : usd <= 10 ? 1 : usd <= 25 ? 2 : 3) as 1 | 2 | 3, costUsd: usd,
      why: p.tip ?? p.summary, source: p.author, url: p.url, note: p.note, priceText: p.priceUsd,
      place: p.place ?? { ...hotels[p.city!], name, address: p.address }, approx: !p.place,
    };
  });
}
