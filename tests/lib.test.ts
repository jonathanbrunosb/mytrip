import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ptaxDate, settle, toBrl, fetchPtax } from '../src/lib/fx.ts';
import { distanceKm, recommendLeg } from '../src/lib/geo.ts';
import { isInstagramUrl, parseSavedExport } from '../src/lib/instagram.ts';
import type { Expense } from '../src/types.ts';

test('distância Times Square → Central Park entre 2,6 e 3,2 km', () => {
  const d = distanceKm({ lat: 40.758, lng: -73.9855 }, { lat: 40.7794, lng: -73.9632 });
  assert.ok(d > 2.6 && d < 3.2, String(d));
});
test('transporte: perto é a pé; Orlando é carro; NYC longe é metrô para 4', () => {
  assert.equal(recommendLeg(0.8, 'NYC', 4).mode, 'a pé');
  assert.equal(recommendLeg(10, 'ORL', 4).mode, 'carro');
  assert.equal(recommendLeg(15, 'NYC', 4).mode, 'metrô');
  assert.equal(recommendLeg(3, 'NYC', 4).mode, 'metrô');
});
test('gasto usa a cotação gravada, não a atual', () => {
  assert.equal(toBrl({ amount: 100, currency: 'USD', fxRate: 5.5 }), 550);
  assert.equal(toBrl({ amount: 100, currency: 'BRL', fxRate: 5.5 }), 100);
});
test('acerto do grupo fecha em zero', () => {
  const e = (person: string, amount: number): Expense => ({ id: person, date: '', description: '', category: 'Extras', person, amount, currency: 'BRL', fxRate: 1 });
  const b = settle([e('A', 300), e('B', 100)], ['A', 'B', 'C', 'D']);
  assert.deepEqual(b, { A: 200, B: 0, C: -100, D: -100 });
  assert.equal(Object.values(b).reduce((x, y) => x + y, 0), 0);
});
test('PTAX: formato de data e recuo no fim de semana', async () => {
  assert.equal(ptaxDate(new Date(2026, 11, 6)), '12-06-2026');
  let calls = 0;
  const fake = (async () => { calls++; return { ok: true, json: async () => ({ value: calls < 3 ? [] : [{ cotacaoVenda: 5.4321 }] }) }; }) as unknown as typeof fetch;
  const r = await fetchPtax(new Date(2026, 11, 6), fake);
  assert.deepEqual(r, { rate: 5.4321, date: '12-04-2026' });
});
test('export do Instagram: lê, ignora inválidos e deduplica', () => {
  const json = { saved_saved_media: [
    { title: 'nycbarato', string_map_data: { 'Saved on': { href: 'https://www.instagram.com/reel/ABC123/', timestamp: 1 } } },
    { title: 'nycbarato', string_map_data: { 'Saved on': { href: 'https://www.instagram.com/reel/ABC123/' } } },
    { title: 'x', string_map_data: { 'Saved on': { href: 'https://evil.example/p/1' } } },
    { title: 'vidaemorlando', string_map_data: { 'Saved on': { href: 'https://www.instagram.com/p/XYZ_9/' } } },
  ] };
  const r = parseSavedExport(json);
  assert.equal(r.length, 2);
  assert.equal(r[0].author, '@nycbarato');
  assert.ok(isInstagramUrl('https://instagram.com/p/abc'));
  assert.equal(parseSavedExport(null).length, 0);
});

test('backup: exporta e importa sem perda; rejeita arquivos inválidos', async () => {
  const { exportTrip, parseBackup } = await import('../src/lib/backup.ts');
  const { seedDays, seedExpenses, seedSaved, BUDGET } = await import('../src/data/seed.ts');
  const data = { days: seedDays(), archived: [], saved: seedSaved, suggestionStatus: { s1: 'quero' as const }, expenses: seedExpenses, budget: { ...BUDGET }, fxRate: 5.42, fxDate: '12-04-2026', checked: ['x'] };
  const back = parseBackup(exportTrip(data, new Date('2026-12-06T12:00:00Z')));
  assert.deepEqual(back.data, JSON.parse(JSON.stringify(data))); // campos undefined não existem em JSON
  assert.equal(back.exportedAt, '2026-12-06T12:00:00.000Z');
  assert.throws(() => parseBackup('não é json'), /JSON/);
  assert.throws(() => parseBackup('{"app":"outro"}'), /não é um backup/);
  const bad = JSON.parse(exportTrip(data)); bad.data.expenses[0].fxRate = 0;
  assert.throws(() => parseBackup(JSON.stringify(bad)), /Gastos inválidos/);
});

test('busca de endereço: monta a consulta e converte o resultado', async () => {
  const { searchPlaces } = await import('../src/lib/geocode.ts');
  let url = '';
  const fake = (async (u: string) => { url = u; return { ok: true, json: async () => [{ name: 'Levain Bakery', display_name: 'Levain Bakery, 167 W 74th St, New York', lat: '40.7799', lon: '-73.9803' }, { display_name: 'X', lat: 'nan', lon: '1' }] }; }) as unknown as typeof fetch;
  const r = await searchPlaces('Levain Bakery', { lat: 40.75, lng: -73.98 }, fake);
  assert.equal(r.length, 1);
  assert.deepEqual(r[0], { name: 'Levain Bakery', address: 'Levain Bakery, 167 W 74th St, New York', lat: 40.7799, lng: -73.9803 });
  assert.match(url, /nominatim\.openstreetmap\.org\/search\?q=Levain\+Bakery/);
  assert.match(url, /viewbox=/);
  assert.deepEqual(await searchPlaces('ab', undefined, fake), []);
});

test('backup leva voos e hotéis; backup antigo sem eles continua válido', async () => {
  const { exportTrip, parseBackup } = await import('../src/lib/backup.ts');
  const { seedDays, seedExpenses, seedSaved, BUDGET, FLIGHTS, CITIES } = await import('../src/data/seed.ts');
  const base = { days: seedDays(), archived: [], saved: seedSaved, suggestionStatus: {}, expenses: seedExpenses, budget: { ...BUDGET }, fxRate: 5.42, checked: [] };
  const hotels = { ORL: { ...CITIES.ORL.hotel, address: 'Rua A' }, NYC: CITIES.NYC.hotel };
  const full = parseBackup(exportTrip({ ...base, flights: [{ ...FLIGHTS[0], locator: 'XYZ9' }], hotels }));
  assert.equal(full.data.flights?.[0].locator, 'XYZ9');
  assert.equal(full.data.hotels?.ORL.address, 'Rua A');
  const old = parseBackup(exportTrip(base));
  assert.equal(old.data.flights, undefined);
  assert.equal(old.data.hotels, undefined);
});

import { ALL_RULES, COUNTRIES, rulesFor } from '../src/data/requirements.ts';
test('exigências: ids únicos, fonte https oficial e filtro por perfil/prazo', () => {
  const ids = ALL_RULES.map(r => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ALL_RULES.every(r => r.source.url.startsWith('https://')));
  assert.ok(COUNTRIES.every(c => c.rules.some(r => r.severity === 'bloqueia')));
  const base = { menores: false, motorista: false, remedios: false };
  const us = rulesFor(['US'], base, '2026-12-18', '2026-12-06');
  assert.ok(us.some(r => r.id === 'us-visto') && !us.some(r => r.id === 'br-menor' || r.id === 'us-cnh'));
  assert.equal(us[0].severity, 'bloqueia');
  assert.ok(us.find(r => r.id === 'us-visto')!.overdue); // 120 dias antes já passou
  const kids = rulesFor(['US'], { ...base, menores: true }, '2026-12-18', '2026-12-06');
  assert.ok(kids.some(r => r.id === 'br-menor'));
  assert.equal(rulesFor([], base, '2026-12-18', '2026-12-06').length, 0);
});

import { diffShared, isTripCode, newTripCode } from '../src/lib/syncModel.ts';
test('sync: diff só envia o que mudou e gastos um a um', () => {
  const e1 = { id: 'a', date: '2026-12-18', description: 'x', category: 'Extras', person: 'J', amount: 1, currency: 'USD', fxRate: 5 };
  const prev = { days: [1], checked: [], expenses: [e1], selectedDay: 0, covers: {} };
  const next = { days: [1], checked: ['k'], expenses: [{ ...e1, amount: 2 }, { ...e1, id: 'b' }], selectedDay: 3, covers: { ORL: 'data:' } };
  const d = diffShared(prev, next);
  assert.deepEqual(Object.keys(d.patch), ['checked']); // selectedDay e capas não sobem
  assert.deepEqual(d.upsert.map(e => e.id), ['a', 'b']);
  assert.deepEqual(diffShared(next, { ...next, expenses: [] }).remove, ['a', 'b']);
  assert.ok(diffShared(next, next).empty);
  const c = newTripCode(); assert.ok(isTripCode(c), c); assert.ok(!isTripCode('ABC'));
});

import { readFileSync } from 'node:fs';
import { locaisToSaved, parseLocais } from '../src/lib/locais.ts';
test('locais do Instagram: 66 itens, cidade e tipo mapeados', async () => {
  const f = parseLocais(JSON.stringify((await import('../src/data/locais-instagram-dez-2026.ts')).default));
  const s = locaisToSaved(f);
  assert.equal(s.length, 66);
  assert.ok(s.every(p => p.city === 'ORL' || p.city === 'NYC'));
  assert.equal(new Set(s.map(p => p.id)).size, 66);
  const tram = s.find(p => p.id === 'loc-66')!;
  assert.equal(tram.kind, 'passeio'); assert.equal(tram.priceUsd, '3');
  assert.equal(s.find(p => p.id === 'loc-9')!.author, '@lesliediazeats · @thenaughtyfork');
  assert.throws(() => parseLocais('{"x":1}'));
});

import { savedToSuggestions } from '../src/lib/savedSuggestions.ts';
test('salvos do Instagram aparecem nas sugestões', async () => {
  const saved = locaisToSaved((await import('../src/data/locais-instagram-dez-2026.ts')).default);
  const h = { ORL: { name: 'H', lat: 1, lng: 1 }, NYC: { name: 'H', lat: 2, lng: 2 } };
  const sg = savedToSuggestions(saved, h);
  assert.equal(sg.length, 66);
  assert.equal(sg.filter(x => x.city === 'NYC' && x.kind === 'comer').length, 54);
  assert.equal(sg.find(x => x.id === 'ig-loc-9')!.costUsd, 12.45);
  assert.ok(sg.every(x => x.approx));
});
