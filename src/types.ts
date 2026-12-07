export type CityCode = 'ORL' | 'NYC';
export type Origin = 'gerado' | 'instagram' | 'sugestao' | 'manual' | 'voo';
export type Category = 'Voos' | 'Hospedagem' | 'Alimentação' | 'Transporte' | 'Compras' | 'Passeios' | 'Extras';
export type Currency = 'USD' | 'BRL';

export interface Place { name: string; lat: number; lng: number; address?: string; rating?: number }
export interface Item { id: string; time: string; durationMin: number; costUsd: number; place: Place; origin: Origin; note?: string }
export interface Day { date: string; city: CityCode; items: Item[] }
export interface City { code: CityCode; name: string; hotel: Place; mode: 'carro' | 'transporte' }
export interface SavedPost { id: string; author: string; summary: string; url: string; tip?: string; address?: string; priceUsd?: string; note?: string; city?: CityCode; kind: 'lugar' | 'restaurante' | 'compras' | 'passeio' | 'dica'; place?: Place; usedInDay?: string }
export interface Suggestion { id: string; city: CityCode; kind: 'comer' | 'comprar' | 'viver'; name: string; rating: number; price: 1 | 2 | 3; costUsd: number; why: string; place: Place; source?: string; url?: string; approx?: boolean; priceText?: string; note?: string }
export type SuggestionStatus = 'quero' | 'fui' | 'descartada';
export interface Expense { id: string; date: string; description: string; category: Category; person: string; amount: number; currency: Currency; fxRate: number }
export interface Flight { id: string; date: string; route: string; times: string; flightNo?: string; locator?: string }
