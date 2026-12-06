import { Tabs } from 'expo-router';
import { Icon } from '../../components/ui.tsx';
import { useTheme } from '../../theme.ts';

const TABS: [string, string, string, string][] = [
  ['index', 'Roteiro', 'map', 'map-outline'],
  ['salvos', 'Salvos', 'bookmark', 'bookmark-outline'],
  ['sugestoes', 'Sugestões', 'star', 'star-outline'],
  ['gastos', 'Gastos', 'wallet', 'wallet-outline'],
  ['viagem', 'Viagem', 'airplane', 'airplane-outline'],
];

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: t.brand, tabBarInactiveTintColor: t.muted, tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.line }, tabBarLabelStyle: { fontSize: 11, fontWeight: '600' } }}>
      {TABS.map(([name, title, on, off]) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ focused, color }) => <Icon name={focused ? on : off} size={24} color={String(color ?? t.muted)} /> }} />
      ))}
    </Tabs>
  );
}
