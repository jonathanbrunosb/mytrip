import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { SavedPost } from '../types.ts';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL, key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
/** Null enquanto o projeto Supabase não estiver configurado: o app funciona 100% local (offline-first). */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key, { auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true } }) : null;

export interface Classification { id: string; city: 'ORL' | 'NYC' | null; kind: SavedPost['kind']; summary: string; place_name: string | null }

/** Classifica salvos pela Edge Function classify-saved (Claude). A chave da Anthropic fica só no servidor. */
export async function classifySaved(posts: Pick<SavedPost, 'id' | 'author' | 'url' | 'summary'>[], destinations: string[]): Promise<Classification[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.functions.invoke<{ items: Classification[] }>('classify-saved', { body: { posts, destinations } });
  return error ? null : data?.items ?? null;
}
