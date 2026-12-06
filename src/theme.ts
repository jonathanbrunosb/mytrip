import { useColorScheme } from 'react-native';
const light = { bg: '#F6F4EF', surface: '#FFFFFF', ink: '#13203A', muted: '#5D6676', line: '#E4DFD4', accent: '#E8641B', accentInk: '#FFFFFF', navy: '#13203A', ok: '#1F8A5B', bad: '#C2402F', ig: '#B0306F', igSoft: '#F9E6EF', soft: '#FBEBDF' };
const dark: typeof light = { bg: '#0C1426', surface: '#16213A', ink: '#EEF1F6', muted: '#A3ACBD', line: '#27334F', accent: '#F27A35', accentInk: '#1A0C02', navy: '#0A1122', ok: '#43B883', bad: '#E36A5A', ig: '#F08CBB', igSoft: '#3A1830', soft: '#3A2414' };
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
export const space = (n: number) => n * 4;
export const font = { h1: 28, h2: 20, h3: 16, body: 15, small: 13 };
