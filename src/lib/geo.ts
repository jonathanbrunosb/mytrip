import type { CityCode, Place } from '../types.ts';

/** Distância em km (aproximação equiretangular, suficiente para trechos urbanos). */
export function distanceKm(a: Pick<Place, 'lat' | 'lng'>, b: Pick<Place, 'lat' | 'lng'>): number {
  const r = Math.PI / 180;
  const x = (b.lng - a.lng) * r * Math.cos(((a.lat + b.lat) / 2) * r);
  const y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371;
}

export interface Leg { mode: 'mesmo local' | 'a pé' | 'carro' | 'metrô' | 'Uber'; minutes: number; costUsd: number; label: string }

/** Tarifas de referência por cidade. Estimativas: não existe API pública de preço do Uber. */
export const FARES = { subwayUsd: 2.9, uberBaseUsd: 8, uberPerKmUsd: 2.6, walkKmh: 4.8, carKmh: 40, subwayKmh: 22, uberKmh: 18 } as const;

export function recommendLeg(km: number, city: CityCode, pax: number): Leg {
  if (km < 0.15) return { mode: 'mesmo local', minutes: 0, costUsd: 0, label: 'mesmo local' };
  if (km < 1.2) { const m = Math.round((km / FARES.walkKmh) * 60); return { mode: 'a pé', minutes: m, costUsd: 0, label: `a pé · ${m} min` }; }
  if (city === 'ORL') { const m = Math.round((km / FARES.carKmh) * 60 + 5); return { mode: 'carro', minutes: m, costUsd: 0, label: `carro alugado · ${m} min` }; }
  const subway = { min: Math.round((km / FARES.subwayKmh) * 60 + 12), cost: FARES.subwayUsd * pax };
  const uber = { min: Math.round((km / FARES.uberKmh) * 60 + 5), cost: Math.round(FARES.uberBaseUsd + km * FARES.uberPerKmUsd) };
  // Uber só vence se custar até 60% a mais que o metrô do grupo e economizar ao menos 10 min.
  if (uber.cost <= subway.cost * 1.6 && subway.min - uber.min >= 10)
    return { mode: 'Uber', minutes: uber.min, costUsd: uber.cost, label: `Uber · ${uber.min} min · ~US$ ${uber.cost} (compensa para ${pax})` };
  return { mode: 'metrô', minutes: subway.min, costUsd: subway.cost, label: `metrô · ${subway.min} min · US$ ${subway.cost.toFixed(2)} (${pax}×US$ ${FARES.subwayUsd.toFixed(2)})` };
}

export const mapsUrl = (p: Pick<Place, 'lat' | 'lng'>) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
export const wazeUrl = (p: Pick<Place, 'lat' | 'lng'>) => `https://waze.com/ul?ll=${p.lat},${p.lng}&navigate=yes`;
