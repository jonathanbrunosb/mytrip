import type { Place } from '../types.ts';

/**
 * Busca de endereço pelo Nominatim (OpenStreetMap): gratuito e sem chave.
 * Política de uso: no máximo 1 requisição por segundo; por isso a busca só roda quando o usuário toca em "Buscar".
 */
export async function searchPlaces(query: string, near?: Pick<Place, 'lat' | 'lng'>, fetchFn: typeof fetch = fetch): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 3) return [];
  const p = new URLSearchParams({ q, format: 'jsonv2', limit: '6', addressdetails: '0', 'accept-language': 'pt-BR' });
  if (near) { const d = 0.6; p.set('viewbox', `${near.lng - d},${near.lat + d},${near.lng + d},${near.lat - d}`); } // prioriza a região da cidade, sem excluir o resto
  const r = await fetchFn(`https://nominatim.openstreetmap.org/search?${p}`, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(`busca indisponível (${r.status})`);
  const rows = (await r.json()) as { name?: string; display_name: string; lat: string; lon: string }[];
  return rows.map(x => ({ name: x.name || x.display_name.split(',')[0], address: x.display_name, lat: Number(x.lat), lng: Number(x.lon) })).filter(x => Number.isFinite(x.lat) && Number.isFinite(x.lng));
}
