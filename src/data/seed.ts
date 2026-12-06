import type { City, Day, Expense, Flight, Item, Place, SavedPost, Suggestion } from '../types.ts';

// Dados do caso-teste. Endereços e coordenadas reais; avaliações, posts e horários de voo são ilustrativos.
const P = (name: string, lat: number, lng: number, address?: string): Place => ({ name, lat, lng, address });
let n = 0;
const I = (time: string, place: Place, durationMin: number, costUsd = 0, origin: Item['origin'] = 'gerado'): Item => ({ id: `seed-${++n}`, time, place, durationMin, costUsd, origin });

export const CITIES: Record<'ORL' | 'NYC', City> = {
  ORL: { code: 'ORL', name: 'Orlando', mode: 'carro', hotel: P('Hotel · Lake Buena Vista', 28.3772, -81.5107) },
  NYC: { code: 'NYC', name: 'Nova York', mode: 'transporte', hotel: P('Hotel · Midtown', 40.7549, -73.984) },
};
export const TRAVELERS = ['Jonathan', 'Pessoa 2', 'Pessoa 3', 'Pessoa 4'];

export const seedDays = (): Day[] => [
  { date: '2026-12-18', city: 'ORL', items: [I('14:00', P('Chegada MCO + retirada do carro', 28.4312, -81.3081, 'Orlando International Airport'), 90, 0, 'voo'), I('17:00', P('Check-in no hotel', 28.3772, -81.5107), 30), I('19:00', P('Disney Springs', 28.3706, -81.5197, '1486 E Buena Vista Dr'), 150, 120, 'instagram')] },
  { date: '2026-12-19', city: 'ORL', items: [I('09:30', P('Orlando Vineland Premium Outlets', 28.3889, -81.4906, '8200 Vineland Ave'), 240, 0, 'instagram'), I('14:00', P('Almoço · The Cheesecake Factory', 28.4851, -81.4316, 'Mall at Millenia'), 60, 110), I('15:30', P('Mall at Millenia', 28.4851, -81.4316, '4200 Conroy Rd'), 180)] },
  { date: '2026-12-20', city: 'ORL', items: [I('09:30', P('Orlando International Premium Outlets', 28.4741, -81.4517, '4951 International Dr'), 240, 0, 'instagram'), I('14:30', P('Walmart Supercenter (malas e mercado)', 28.4497, -81.4806), 90), I('19:00', P('ICON Park', 28.4434, -81.4682, '8375 International Dr'), 120, 90, 'instagram')] },
  { date: '2026-12-21', city: 'NYC', items: [I('08:00', P('Voo MCO → LGA', 40.7769, -73.874, 'LaGuardia Airport'), 160, 0, 'voo'), I('13:00', P('Check-in no hotel', 40.7549, -73.984), 30), I('15:00', P('Rockefeller Center', 40.7587, -73.9787), 90, 0, 'instagram'), I('17:00', P('Jacques Torres · chocolate quente', 40.7609, -73.9776), 40, 10, 'instagram')] },
  { date: '2026-12-22', city: 'NYC', items: [I('09:00', P('Central Park · Bow Bridge', 40.7756, -73.9719), 150), I('12:30', P('Los Tacos No.1 · Chelsea Market', 40.7424, -74.0061, '75 9th Ave'), 45, 15, 'instagram'), I('14:00', P('High Line', 40.7423, -74.0048), 120), I('17:00', P('Bryant Park Winter Village', 40.7536, -73.9832), 90, 0, 'instagram')] },
  { date: '2026-12-23', city: 'NYC', items: [I('09:00', P('Estátua da Liberdade · ferry no Battery Park', 40.7033, -74.017), 240, 25), I('14:00', P("Joe's Pizza · Broadway", 40.7548, -73.9875, '1435 Broadway'), 30, 5, 'instagram'), I('15:30', P('Roosevelt Island Tramway', 40.7612, -73.9644), 60, 3)] },
  { date: '2026-12-24', city: 'NYC', items: [I('10:00', P("5ª Avenida + Macy's Herald Square", 40.7508, -73.9892), 180), I('15:00', P('Serendipity 3 · chocolate quente', 40.7618, -73.9654, '225 E 60th St'), 60, 20, 'instagram'), I('19:00', P('Ceia de Natal (reservar)', 40.7549, -73.984), 150, 80)] },
  { date: '2026-12-25', city: 'NYC', items: [I('10:30', P('Manhã livre / descanso', 40.7549, -73.984), 120), I('17:00', P('Dyker Heights · luzes de Natal', 40.6215, -74.0153, 'Brooklyn'), 120, 0, 'instagram')] },
];

export const seedSaved: SavedPost[] = [
  { id: 'ex1', author: '@exemplo.orlando', summary: 'Vineland x International: qual outlet vale mais', url: 'https://www.instagram.com/', city: 'ORL', kind: 'compras' },
  { id: 'ex2', author: '@exemplo.nyc', summary: '5 chocolates quentes de NY no inverno', url: 'https://www.instagram.com/', city: 'NYC', kind: 'restaurante' },
  { id: 'ex3', author: '@exemplo.familia', summary: 'Dyker Heights: as luzes de Natal mais bonitas', url: 'https://www.instagram.com/', city: 'NYC', kind: 'passeio' },
  { id: 'ex4', author: '@exemplo.orlando', summary: 'Ross e Marshalls: marca boa por US$ 10', url: 'https://www.instagram.com/', city: 'ORL', kind: 'compras', place: P('Ross Dress for Less · I-Drive', 28.4489, -81.4706) },
  { id: 'ex5', author: '@exemplo.nyc', summary: 'Levain Bakery: o cookie que vale a fila', url: 'https://www.instagram.com/', city: 'NYC', kind: 'restaurante', place: P('Levain Bakery', 40.7799, -73.9803, '167 W 74th St') },
];

const S = (id: string, city: 'ORL' | 'NYC', kind: Suggestion['kind'], name: string, rating: number, price: 1 | 2 | 3, costUsd: number, why: string, place: Place): Suggestion => ({ id, city, kind, name, rating, price, costUsd, why, place });
export const SUGGESTIONS: Suggestion[] = [
  S('s1', 'ORL', 'comer', "Chuy's Tex-Mex", 4.5, 2, 22, 'Porções grandes, bom para família', P("Chuy's", 28.4447, -81.4705)),
  S('s2', 'ORL', 'comer', 'Café Tu Tu Tango', 4.6, 2, 28, 'Tapas na International Drive', P('Café Tu Tu Tango', 28.4407, -81.4693)),
  S('s3', 'ORL', 'comprar', 'Target', 4.4, 1, 0, 'Eletrônicos e itens infantis com preço fixo', P('Target', 28.4521, -81.4812)),
  S('s4', 'ORL', 'viver', 'Kennedy Space Center', 4.8, 3, 75, 'Dia inteiro fora do circuito dos parques', P('Kennedy Space Center', 28.5729, -80.649)),
  S('s5', 'NYC', 'comer', "Katz's Delicatessen", 4.5, 2, 30, 'Pastrami clássico; a fila anda rápido', P("Katz's", 40.7223, -73.9874)),
  S('s6', 'NYC', 'comer', 'Levain Bakery', 4.7, 1, 6, 'Lanche barato e famoso', P('Levain Bakery', 40.7799, -73.9803)),
  S('s7', 'NYC', 'comprar', 'Century 21', 4.3, 2, 0, 'Off-price em Downtown', P('Century 21', 40.7105, -74.0103)),
  S('s8', 'NYC', 'viver', 'Summit One Vanderbilt', 4.7, 3, 45, 'Mirante mais novo, ao lado do hotel', P('Summit One Vanderbilt', 40.7527, -73.9787)),
  S('s9', 'NYC', 'viver', 'Patinação no Bryant Park', 4.5, 1, 0, 'Entrada grátis; aluguel de patins à parte', P('Bryant Park', 40.7536, -73.9832)),
];

export const seedExpenses: Expense[] = [
  { id: 'e1', date: '2026-11-10', description: 'Passagens (4 pessoas)', category: 'Voos', person: 'Jonathan', amount: 14800, currency: 'BRL', fxRate: 1 },
  { id: 'e2', date: '2026-11-12', description: 'Hotel Orlando · 3 noites', category: 'Hospedagem', person: 'Jonathan', amount: 540, currency: 'USD', fxRate: 5.42 },
  { id: 'e3', date: '2026-11-12', description: 'Hotel NYC · 4 noites', category: 'Hospedagem', person: 'Pessoa 2', amount: 1320, currency: 'USD', fxRate: 5.42 },
];
export const BUDGET = { Voos: 15000, Hospedagem: 11000, 'Alimentação': 6000, Transporte: 3000, Compras: 10000, Passeios: 3000, Extras: 1500 } as const;

export const FLIGHTS: Flight[] = [
  { id: 'f1', date: '2026-12-18', route: 'REC → MCO', times: 'chegada 14:00 (com conexão)' },
  { id: 'f2', date: '2026-12-21', route: 'MCO → LGA', times: '08:00 → 10:40' },
  { id: 'f3', date: '2026-12-26', route: 'JFK → REC', times: 'volta' },
];
export const CHECKLIST = ['Passaporte válido e visto B1/B2 de todos', 'Conferir exigências de entrada vigentes (CBP) 30 dias antes', 'Seguro viagem com cobertura nos EUA', 'eSIM ou chip americano', 'Adaptador de tomada tipo A', 'CNH + PID para alugar o carro', 'Reservar ceia de 24/12 e ferry da Estátua', 'Check-in online 24 h antes de cada voo'];
