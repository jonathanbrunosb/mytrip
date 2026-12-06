import { useColorScheme } from 'react-native';

// Marca: petróleo profundo no cabeçalho (confiança, viagem) + coral no botão de ação. Cores de categoria saturadas e distintas.
const light = {
  bg: '#F2F4F7', surface: '#FFFFFF', ink: '#111827', muted: '#6B7280', line: '#E5E7EB', section: '#F2F4F7',
  brand: '#0F5E73', brandDark: '#0B4A5B', onBrand: '#FFFFFF', onBrandMuted: 'rgba(255,255,255,0.72)',
  accent: '#FF6B3D', accentInk: '#FFFFFF', ok: '#16A34A', bad: '#DC2626', warn: '#D97706', ig: '#C13584', igSoft: '#FBE7F2', soft: '#FFF1EB',
  navy: '#0F5E73',
};
const dark: typeof light = {
  bg: '#0B1220', surface: '#121A2B', ink: '#F3F4F6', muted: '#9CA3AF', line: '#1F2A3D', section: '#0B1220',
  brand: '#0C4A5B', brandDark: '#083845', onBrand: '#FFFFFF', onBrandMuted: 'rgba(255,255,255,0.7)',
  accent: '#FF7A50', accentInk: '#1A0A04', ok: '#22C55E', bad: '#F87171', warn: '#FBBF24', ig: '#F472B6', igSoft: '#3B1530', soft: '#3A1E14',
  navy: '#0C4A5B',
};
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
export const space = (n: number) => n * 4;
export const font = { kpi: 40, h1: 22, h2: 18, h3: 16, body: 15, small: 13, tiny: 11 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 24 };
