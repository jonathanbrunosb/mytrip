import { Tabs } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../theme.ts';

// Ícones de traço simples, desenhados à mão: sem emoji e sem pacote extra de fontes.
const ICONS: Record<string, string> = {
  index: 'M4 6h16M4 12h16M4 18h10',
  salvos: 'M6 3h12v18l-6-4-6 4z',
  sugestoes: 'M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6L3.3 9.2l6.1-.6z',
  gastos: 'M3 7h18v12H3zM3 11h18M7 15h4',
  viagem: 'M2 16l20-8-6 12-3-5zM13 15l-3 5',
};
const Icon = ({ name, color }: { name: string; color: string }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24"><Path d={ICONS[name]} stroke={color} strokeWidth={1.8} fill="none" strokeLinejoin="round" strokeLinecap="round" /></Svg>
);

export default function TabsLayout() {
  const t = useTheme();
  const tab = (name: string, title: string) => ({ name, options: { title, tabBarIcon: ({ color }: { color: unknown }) => <Icon name={name} color={String(color ?? t.muted)} /> } });
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: t.accent, tabBarInactiveTintColor: t.muted, tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.line }, tabBarLabelStyle: { fontWeight: '700' } }}>
      {[tab('index', 'Roteiro'), tab('salvos', 'Salvos'), tab('sugestoes', 'Sugestões'), tab('gastos', 'Gastos'), tab('viagem', 'Viagem')].map(s => <Tabs.Screen key={s.name} {...s} />)}
    </Tabs>
  );
}
