import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, space, useTheme } from '../theme.ts';

export function Screen({ title, subtitle, children, right }: { title: string; subtitle?: string; children: ReactNode; right?: ReactNode }) {
  const t = useTheme(), ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ backgroundColor: t.navy, paddingTop: ins.top + space(4), paddingBottom: space(5), paddingHorizontal: space(5) }}>
        <View style={{ maxWidth: 1100, width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: space(3) }}>
          <View style={{ flexShrink: 1 }}>
            <Text style={{ color: '#fff', fontSize: font.h1, fontWeight: '800', letterSpacing: -0.5 }}>{title}</Text>
            {subtitle ? <Text style={{ color: '#B9C2D3', fontSize: font.small, marginTop: 4 }}>{subtitle}</Text> : null}
          </View>
          {right}
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: space(4), paddingBottom: space(16), maxWidth: 1100, width: '100%', alignSelf: 'center', gap: space(4) }}>{children}</ScrollView>
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.surface, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: t.line, padding: space(4) }, style]}>{children}</View>;
}

export function H2({ children }: { children: ReactNode }) { const t = useTheme(); return <Text style={{ color: t.ink, fontSize: font.h2, fontWeight: '800', marginBottom: space(2) }}>{children}</Text>; }
export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: object }) { const t = useTheme(); return <Text style={[{ color: muted ? t.muted : t.ink, fontSize: muted ? font.small : font.body, lineHeight: muted ? 18 : 21 }, style]}>{children}</Text>; }

export function Button({ label, onPress, kind = 'primary', small, disabled, accessibilityLabel }: { label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger'; small?: boolean; disabled?: boolean; accessibilityLabel?: string }) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.accent : 'transparent', fg = kind === 'primary' ? t.accentInk : kind === 'danger' ? t.bad : t.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} disabled={disabled} onPress={onPress}
      style={({ pressed }) => ({ backgroundColor: bg, borderColor: kind === 'primary' ? bg : t.line, borderWidth: 1, borderRadius: 10, minHeight: small ? 36 : 44, minWidth: small ? 36 : 44, paddingHorizontal: small ? space(2.5) : space(4), alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : pressed ? 0.75 : 1 })}>
      <Text style={{ color: fg, fontWeight: '700', fontSize: small ? font.small : font.body }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, tone }: { label: string; active?: boolean; onPress?: () => void; tone?: 'ig' | 'accent' }) {
  const t = useTheme();
  const bg = tone === 'ig' ? t.igSoft : active ? t.ink : tone === 'accent' ? t.soft : 'transparent', fg = tone === 'ig' ? t.ig : active ? t.bg : tone === 'accent' ? t.accent : t.muted;
  const body = <Text style={{ color: fg, fontSize: 12, fontWeight: '700' }}>{label}</Text>;
  const style = { backgroundColor: bg, borderRadius: 99, paddingHorizontal: 10, paddingVertical: onPress ? 8 : 3, borderWidth: onPress && !active ? 1 : 0, borderColor: t.line, alignSelf: 'flex-start' as const };
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={style}>{body}</Pressable> : <View style={style}>{body}</View>;
}

export function Field({ label, ...p }: TextInputProps & { label: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4, flexGrow: 1, minWidth: 120 }}>
      <Text style={{ color: t.muted, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
      <TextInput placeholderTextColor={t.muted} {...p} style={{ minHeight: 44, borderWidth: 1, borderColor: t.line, borderRadius: 10, paddingHorizontal: 12, fontSize: 16, color: t.ink, backgroundColor: t.bg }} />
    </View>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{options.map(o => <Chip key={o.value} label={o.label} active={o.value === value} onPress={() => onChange(o.value)} />)}</View>;
}

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) { return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space(2) }, style]}>{children}</View>; }

export function Meter({ value, max }: { value: number; max: number }) {
  const t = useTheme(), p = max ? value / max : 0;
  return <View style={{ height: 8, borderRadius: 99, backgroundColor: t.line, overflow: 'hidden' }}><View style={{ width: `${Math.min(p, 1) * 100}%`, height: '100%', backgroundColor: p > 1 ? t.bad : p > 0.85 ? t.accent : t.ok }} /></View>;
}

export function LinkText({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  const t = useTheme();
  return <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8} style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 6 }}><Text style={{ color: danger ? t.bad : t.accent, fontWeight: '700', fontSize: font.small }}>{label}</Text></Pressable>;
}
