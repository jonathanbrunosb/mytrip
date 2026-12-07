import type { CityCode, SavedPost } from '../types.ts';

// Converte a lista de locais extraída dos posts do Instagram (JSON) em salvos do app.
export interface Local { id: number | string; nome: string; cidade: string; categoria: string; tipo?: string | null; dica?: string | null; endereco?: string | null; preco_usd?: string | null; fonte_autor?: string | null; fonte_url?: string | null; observacao?: string | null }
export interface LocaisFile { locais: Local[]; [k: string]: unknown; hospedagem?: { nome: string; endereco?: string; anfitriao?: string; detalhes?: string; checkin?: string; checkout?: string; observacao?: string } }

const CITY: Record<string, CityCode> = { orlando: 'ORL', kissimmee: 'ORL', 'nova york': 'NYC', 'new york': 'NYC', nyc: 'NYC' };
const KIND: Record<string, SavedPost['kind']> = { comer: 'restaurante', comprar: 'compras', visitar: 'passeio', viver: 'passeio', dica: 'dica' };

export function parseLocais(text: string): LocaisFile {
  let raw: any;
  try { raw = JSON.parse(text); } catch { throw new Error('Arquivo não é um JSON válido.'); }
  if (!raw || !Array.isArray(raw.locais)) throw new Error('JSON sem a lista "locais".');
  return raw as LocaisFile;
}

export function locaisToSaved(f: LocaisFile): SavedPost[] {
  return f.locais.filter(l => l && l.nome).map(l => ({
    id: `loc-${l.id}`,
    author: (l.fonte_autor ?? 'instagram').split(/;\s*/).map(a => `@${a.replace(/^@/, '')}`).join(' · '),
    summary: l.tipo ? `${l.nome} · ${l.tipo}` : l.nome,
    url: l.fonte_url || 'https://www.instagram.com/',
    city: CITY[l.cidade?.toLowerCase().trim()],
    kind: KIND[l.categoria?.toLowerCase().trim()] ?? 'lugar',
    tip: l.dica ?? undefined,
    address: l.endereco ?? undefined,
    priceUsd: l.preco_usd ?? undefined,
    note: l.observacao ?? undefined,
  }));
}
