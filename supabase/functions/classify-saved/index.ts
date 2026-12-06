// Edge Function (Deno): classifica posts salvos do Instagram por destino e tipo usando Claude.
// Segredo: `supabase secrets set ANTHROPIC_API_KEY=...`. A chave nunca vai para o app.
import Anthropic from 'npm:@anthropic-ai/sdk';
import { zodOutputFormat } from 'npm:@anthropic-ai/sdk/helpers/zod';
import { z } from 'npm:zod';
import { createClient } from 'npm:@supabase/supabase-js@2';

const Result = z.object({
  items: z.array(z.object({
    id: z.string(),
    city: z.enum(['ORL', 'NYC']).nullable(),
    kind: z.enum(['lugar', 'restaurante', 'compras', 'passeio', 'dica']),
    summary: z.string(),
    place_name: z.string().nullable(),
  })),
});
const Body = z.object({ posts: z.array(z.object({ id: z.string(), author: z.string(), url: z.string(), summary: z.string() })).max(100), destinations: z.array(z.string()).max(10) });
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const anthropic = new Anthropic();

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  // Só usuários autenticados: evita que a função vire um proxy aberto (e uma conta aberta) para a API.
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ error: 'não autenticado' }, { status: 401, headers: cors });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'payload inválido' }, { status: 400, headers: cors });

  try {
    const res = await anthropic.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      output_config: { effort: 'low', format: zodOutputFormat(Result) },
      system: 'Você organiza posts salvos do Instagram para um app de roteiro de viagem em pt-BR. Para cada post, use o autor, o link e o texto disponível para inferir o destino (ORL = Orlando, NYC = Nova York, ou null se não der para saber), o tipo e um resumo de até 80 caracteres. Não invente lugares: place_name só quando o texto citar um estabelecimento.',
      messages: [{ role: 'user', content: `Destinos da viagem: ${parsed.data.destinations.join(', ')}\n\nPosts (JSON):\n${JSON.stringify(parsed.data.posts)}` }],
    });
    if (res.stop_reason === 'refusal' || !res.parsed_output) return Response.json({ error: 'sem classificação' }, { status: 422, headers: cors });
    return Response.json(res.parsed_output, { headers: cors });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return Response.json({ error: 'limite de uso; tente em instantes' }, { status: 429, headers: cors });
    if (e instanceof Anthropic.APIError) return Response.json({ error: 'falha na IA' }, { status: 502, headers: cors });
    throw e;
  }
});
