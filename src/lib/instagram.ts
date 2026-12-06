import type { SavedPost } from '../types.ts';

/**
 * Lê o saved_posts.json do export oficial do Instagram (Central de Contas → Baixar suas informações → JSON).
 * A Graph API não dá acesso aos salvos; o export é o único caminho legítimo. O arquivo traz autor e link, sem legenda
 * nem localização: destino e tipo são definidos depois (IA via função classify-saved, ou o usuário).
 */
export function parseSavedExport(json: unknown): SavedPost[] {
  const root = json as { saved_saved_media?: unknown[] } | unknown[];
  const list = Array.isArray(root) ? root : root?.saved_saved_media ?? [];
  const out: SavedPost[] = [];
  for (const raw of list) {
    const x = raw as { title?: string; string_map_data?: Record<string, { href?: string }> };
    const href = Object.values(x.string_map_data ?? {}).find(v => v?.href)?.href;
    if (!href || !isInstagramUrl(href)) continue;
    const author = x.title ? `@${x.title}` : '@desconhecido';
    out.push({ id: postId(href), author, summary: `Post salvo de ${author}`, url: href, kind: 'lugar' });
  }
  return dedupe(out);
}

export const isInstagramUrl = (u: string) => /^https:\/\/(www\.)?instagram\.com\/(p|reel|reels|tv)\/[\w-]+/.test(u.trim());
export const postId = (u: string) => u.match(/instagram\.com\/(?:p|reels?|tv)\/([\w-]+)/)?.[1] ?? u;
export const dedupe = (a: SavedPost[]) => [...new Map(a.map(p => [p.id, p])).values()];
