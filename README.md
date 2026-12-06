# MyTrip — app de viagem (Expo + Supabase)

Versão web: https://jonathanbrunosb.github.io/mytrip/ (publicada pelo GitHub Actions a cada push na `main`).

Caso-teste: Orlando (18–20/12/2026) + Nova York (21–25/12/2026), 4 viajantes.

## Rodar
```bash
npm install
npx expo start          # abrir no celular pelo Expo Go (QR code) ou "w" para web
npm test                # regras de negócio: rota/transporte, câmbio, acerto do grupo, import do Instagram
npm run typecheck
```

## O que está pronto (fase 1)
| Tela | Funciona hoje |
|---|---|
| Roteiro | 8 dias, mover ↑↓ (troca horários), editar, mudar de dia, duplicar, arquivar/restaurar, "Dia livre" redistribui; distância e transporte recomendado por trecho; Google Maps/Waze; mapa nativo (iOS/Android) ou esquemático (web) |
| Salvos | Importa `saved_posts.json` do export oficial do Instagram ou link colado; destino/tipo; manda para o dia mais leve da cidade; classificação por IA (opcional, via Supabase) |
| Sugestões | Comer/comprar/viver por cidade, "bom e barato", quero ir (entra no roteiro) / já fui / descartar (vai para arquivadas) |
| Gastos | US$ ou R$, cotação PTAX do Banco Central do dia (gravada por lançamento), previsto x realizado por categoria, acerto entre os 4 |
| Viagem | Voos, hospedagem, checklist |

Funciona **offline-first**: tudo fica no aparelho (AsyncStorage). Sem Supabase configurado, o app roda 100% local.

## Ligar o backend (Supabase)
1. Criar projeto e rodar `supabase/migrations/0001_init.sql` (tabelas, RLS por membro da viagem, auditoria de gastos).
2. `.env`: `EXPO_PUBLIC_SUPABASE_URL=...` e `EXPO_PUBLIC_SUPABASE_ANON_KEY=...`
3. IA dos salvos: `supabase secrets set ANTHROPIC_API_KEY=...` e `supabase functions deploy classify-saved`. A chave fica só no servidor; a função exige usuário autenticado.

## Decisões e limites (conscientes)
- **Instagram**: a API não dá acesso aos salvos; o export JSON é o único caminho legítimo. Ele não traz legenda nem localização — por isso a etapa de classificação.
- **Preço de Uber**: não há API pública; usamos fórmula por cidade (`src/lib/geo.ts`, `FARES`), sempre rotulada como estimativa.
- **Notas do Google**: os termos do Places não permitem armazená-las; o banco guarda só `google_place_id`. As notas atuais são ilustrativas.
- **Reordenação**: botões ↑↓ em vez de arrastar — a lib de drag não é compatível com o gesture-handler 3 do Expo SDK 58.
- **Voos**: horários do caso-teste são ilustrativos.

## Fase 2 (sugerida)
Sincronização com Supabase (login + compartilhar a viagem), Google Places (busca de endereço, nota e fotos, com teto de custo), Routes API, leitura do e-mail da reserva por IA, busca de voos (Duffel), geração do roteiro com ordenação de paradas (VROOM).

## Estrutura
```
src/app/(tabs)/   telas: index (Roteiro), salvos, sugestoes, gastos, viagem
src/lib/          geo (distância/transporte), fx (PTAX/câmbio/acerto), instagram (parser), supabase
src/store.ts      estado persistido (zustand)
src/data/seed.ts  dados do caso-teste
supabase/         migração SQL e Edge Function classify-saved
tests/            testes das regras de negócio
```
