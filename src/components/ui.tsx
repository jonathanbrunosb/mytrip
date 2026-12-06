import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CatStyle } from '../lib/categories.ts';
import { font, radius, space, useTheme } from '../theme.ts';

const MAX = 760; // largura de leitura: no computador o app vira uma coluna central, como no celular.

export function Icon({ name, set = 'ion', size = 20, color }: { name: string; set?: 'ion' | 'mci'; size?: number; color: string }) {
  return set === 'mci' ? <MaterialCommunityIcons name={name as never} size={size} color={color} /> : <Ionicons name={name as never} size={size} color={color} />;
}

/** Ícone de categoria: círculo com a cor da categoria a 14% e o ícone na cor cheia. */
export function CatIcon({ cat, size = 40 }: { cat: CatStyle; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: cat.color + '24', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={cat.icon} set={cat.set} size={size * 0.5} color={cat.color} />
    </View>
  );
}

/** Valor grande com centavos menores, como em extrato bancário. */
export function Money({ value, prefix = 'R$', size = font.kpi, color }: { value: number; prefix?: string; size?: number; color: string }) {
  const neg = value < 0, abs = Math.abs(value);
  const [int, dec] = abs.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(',');
  return (
    <Text style={{ color, fontVariant: ['tabular-nums'] }} numberOfLines={1} adjustsFontSizeToFit>
      <Text style={{ fontSize: size * 0.42, fontWeight: '600' }}>{neg ? '−' : ''}{prefix} </Text>
      <Text style={{ fontSize: size, fontWeight: '300', letterSpacing: -1 }}>{int}</Text>
      <Text style={{ fontSize: size * 0.42, fontWeight: '600' }}>,{dec}</Text>
    </Text>
  );
}

export function Progress({ value, max, color, track }: { value: number; max: number; color: string; track: string }) {
  const p = max > 0 ? Math.min(value / max, 1) : 0;
  return <View style={{ height: 4, borderRadius: 2, backgroundColor: track, overflow: 'hidden' }}><View style={{ width: `${p * 100}%`, height: '100%', backgroundColor: color }} /></View>;
}

/** Cabeçalho colorido da marca: título, ações e área de KPIs. */
export function Header({ title, children, right, below }: { title: string; children?: ReactNode; right?: ReactNode; below?: ReactNode }) {
  const t = useTheme(), ins = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: t.brand, paddingTop: ins.top + space(3) }}>
      <View style={{ maxWidth: MAX, width: '100%', alignSelf: 'center', paddingHorizontal: space(5), paddingBottom: below ? space(3) : space(5) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
          <Text style={{ color: t.onBrand, fontSize: font.h1, fontWeight: '700' }} numberOfLines={1}>{title}</Text>
          <View style={{ flexDirection: 'row', gap: space(1) }}>{right}</View>
        </View>
        {children ? <View style={{ marginTop: space(4) }}>{children}</View> : null}
        {below ? <View style={{ marginTop: space(4) }}>{below}</View> : null}
      </View>
    </View>
  );
}

export function HeaderButton({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  const t = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8} style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}><Icon name={icon} size={24} color={t.onBrand} /></Pressable>;
}

/** Bloco de KPI do cabeçalho: rótulo, valor e barra + "sobra". */
export function Kpi({ label, value, prefix, max, footLeft, footRight }: { label: string; value: number; prefix?: string; max?: number; footLeft?: string; footRight?: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, gap: space(1.5) }}>
      <Text style={{ color: t.onBrandMuted, fontSize: font.tiny, fontWeight: '700', letterSpacing: 0.6 }}>{label.toUpperCase()}</Text>
      <Money value={value} prefix={prefix} color={t.onBrand} size={34} />
      {max != null && <Progress value={value} max={max} color={value > max ? '#FCA5A5' : '#7DD3FC'} track="rgba(255,255,255,0.25)" />}
      {(footLeft || footRight) && <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: t.onBrandMuted, fontSize: font.tiny, fontWeight: '600' }}>{footLeft}</Text><Text style={{ color: t.onBrandMuted, fontSize: font.tiny, fontWeight: '600' }}>{footRight}</Text></View>}
    </View>
  );
}

/** Corpo rolável com largura de leitura e espaço para o botão flutuante. */
export function Body({ children, pad = true }: { children: ReactNode; pad?: boolean }) {
  const t = useTheme();
  return <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ maxWidth: MAX, width: '100%', alignSelf: 'center', paddingBottom: 120, paddingTop: pad ? space(4) : 0, gap: pad ? space(4) : 0 }}>{children}</ScrollView>;
}

export function Page({ children }: { children: ReactNode }) { const t = useTheme(); return <View style={{ flex: 1, backgroundColor: t.bg }}>{children}</View>; }

/** Faixa cinza de seção, com total à direita (ex.: dia + subtotal). */
export function SectionHeader({ title, right }: { title: string; right?: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space(5), paddingTop: space(5), paddingBottom: space(2) }}>
      <Text style={{ color: t.muted, fontSize: font.small, fontWeight: '600' }}>{title}</Text>
      {right ? <Text style={{ color: t.muted, fontSize: font.small, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{right}</Text> : null}
    </View>
  );
}

/** Grupo de linhas em cartão branco, com divisórias recuadas após o ícone. */
export function Group({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.surface, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: t.line }, style]}>{children}</View>;
}

export function ListRow({ left, title, subtitle, right, onPress, last, accessibilityLabel }: { left?: ReactNode; title: string; subtitle?: ReactNode; right?: ReactNode; onPress?: () => void; last?: boolean; accessibilityLabel?: string }) {
  const t = useTheme();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4), paddingLeft: space(5), minHeight: 64 }}>
      {left}
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: space(3), paddingRight: space(5), borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: t.line, gap: space(3), alignSelf: 'stretch' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: t.ink, fontSize: font.h3, fontWeight: '500' }} numberOfLines={2}>{title}</Text>
          {typeof subtitle === 'string' ? <Text style={{ color: t.muted, fontSize: font.small }} numberOfLines={2}>{subtitle}</Text> : subtitle}
        </View>
        {right}
      </View>
    </View>
  );
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title} onPress={onPress} style={({ pressed }) => ({ backgroundColor: pressed ? t.bg : 'transparent' })}>{body}</Pressable> : body;
}

/** Valor à direita de uma linha: inteiro normal, centavos menores. */
export function RowAmount({ value, prefix, color }: { value: number; prefix?: string; color?: string }) {
  const t = useTheme(), [int, dec] = Math.abs(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(',');
  return <Text style={{ color: color ?? t.ink, fontVariant: ['tabular-nums'] }}>{prefix ? <Text style={{ fontSize: 12, color: t.muted }}>{prefix} </Text> : null}<Text style={{ fontSize: 18 }}>{int}</Text><Text style={{ fontSize: 12 }}>,{dec}</Text></Text>;
}

export function Fab({ onPress, label }: { onPress: () => void; label: string }) {
  const t = useTheme(), ins = useSafeAreaInsets();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => ({ position: 'absolute', right: space(5), bottom: space(5) + ins.bottom * 0, width: 60, height: 60, borderRadius: 30, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.94 : 1 }],
        shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 })}>
      <Icon name="add" size={32} color={t.accentInk} />
    </Pressable>
  );
}

/** Painel inferior (bottom sheet) com Cancelar / título / ação, como os formulários nativos de iOS. */
export function Sheet({ visible, title, onClose, action, children }: { visible: boolean; title: string; onClose: () => void; action?: { label: string; onPress: () => void; disabled?: boolean }; children: ReactNode }) {
  const t = useTheme(), ins = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Fechar" onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '92%' }}>
        <View style={{ backgroundColor: t.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingBottom: ins.bottom + space(4), maxWidth: MAX, width: '100%', alignSelf: 'center' }}>
          <View style={{ alignItems: 'center', paddingTop: space(2) }}><View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: t.line }} /></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space(5), minHeight: 52 }}>
            <Pressable accessibilityRole="button" onPress={onClose} hitSlop={8}><Text style={{ color: t.brand, fontSize: 17 }}>Cancelar</Text></Pressable>
            <Text style={{ color: t.ink, fontSize: 17, fontWeight: '600' }}>{title}</Text>
            {action ? <Pressable accessibilityRole="button" disabled={action.disabled} onPress={action.onPress} hitSlop={8}><Text style={{ color: action.disabled ? t.muted : t.brand, fontSize: 17, fontWeight: '700' }}>{action.label}</Text></Pressable> : <View style={{ width: 64 }} />}
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: space(5), paddingTop: space(2), gap: space(4) }}>{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Linha de formulário com ícone à esquerda (padrão do benchmark). */
export function FormRow({ icon, children }: { icon: string; children: ReactNode }) {
  const t = useTheme();
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: 48 }}><Icon name={icon} size={22} color={t.accent} /><View style={{ flex: 1 }}>{children}</View></View>;
}

export function Input(p: TextInputProps & { big?: boolean }) {
  const t = useTheme();
  return <TextInput placeholderTextColor={t.muted} {...p} style={[{ fontSize: p.big ? 28 : 17, color: t.ink, minHeight: 44, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.line }, Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null, p.style as object]} />;
}

/** Grade de categorias com ícone, como no benchmark: a selecionada ganha fundo na cor da categoria. */
export function CategoryGrid<K extends string>({ items, value, onChange }: { items: { key: K; cat: CatStyle }[]; value: K; onChange: (k: K) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2) }}>
      {items.map(({ key, cat }) => { const on = key === value; return (
        <Pressable key={key} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => onChange(key)}
          style={{ flexBasis: '31%', flexGrow: 1, minHeight: 64, borderRadius: radius.md, borderWidth: 1, borderColor: on ? cat.color : t.line, backgroundColor: on ? cat.color : t.surface, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: space(2) }}>
          <Icon name={cat.icon} set={cat.set} size={22} color={on ? '#fff' : cat.color} />
          <Text style={{ color: on ? '#fff' : cat.color, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 }}>{cat.label.toUpperCase()}</Text>
        </Pressable>
      ); })}
    </View>
  );
}

/** Controle segmentado estilo iOS (fundo cinza, opção ativa em cartão branco). */
export function Segmented<T extends string>({ value, options, onChange, onBrand }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; onBrand?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: onBrand ? 'rgba(0,0,0,0.18)' : t.bg, borderRadius: 10, padding: 3 }}>
      {options.map(o => { const on = o.value === value; return (
        <Pressable key={o.value} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onChange(o.value)}
          style={{ flex: 1, minHeight: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? (onBrand ? 'rgba(255,255,255,0.95)' : t.surface) : 'transparent' }}>
          <Text style={{ color: on ? (onBrand ? t.brand : t.ink) : onBrand ? t.onBrand : t.muted, fontWeight: on ? '700' : '500', fontSize: 14 }} numberOfLines={1}>{o.label}</Text>
        </Pressable>
      ); })}
    </View>
  );
}

const onWhite0 = (c: string) => c.toLowerCase() === '#ffffff';
export function Pill({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  const t = useTheme(), c = color ?? t.brand;
  const style = { paddingHorizontal: 12, minHeight: onPress ? 34 : 22, justifyContent: 'center' as const, borderRadius: 99, backgroundColor: active ? c : c + (onWhite0(c) ? '26' : '1A'), alignSelf: 'flex-start' as const };
  const onWhite = c.toLowerCase() === '#ffffff';
  const txt = <Text style={{ color: active ? (onWhite ? t.brand : '#fff') : c, fontSize: 12, fontWeight: '700' }}>{label}</Text>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityState={{ selected: !!active }} onPress={onPress} style={style}>{txt}</Pressable> : <View style={style}>{txt}</View>;
}

export function PrimaryButton({ label, onPress, disabled, kind = 'primary' }: { label: string; onPress: () => void; disabled?: boolean; kind?: 'primary' | 'ghost' | 'danger' }) {
  const t = useTheme(), bg = kind === 'primary' ? t.brand : 'transparent', fg = kind === 'primary' ? '#fff' : kind === 'danger' ? t.bad : t.brand;
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => ({ minHeight: 48, borderRadius: radius.md, backgroundColor: bg, borderWidth: kind === 'primary' ? 0 : 1, borderColor: kind === 'danger' ? t.bad + '55' : t.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space(5), opacity: disabled ? 0.4 : pressed ? 0.8 : 1 })}>
      <Text style={{ color: fg, fontSize: 16, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

/** Lista de ações para um item (menu do painel inferior). */
export function ActionList({ actions }: { actions: { icon: string; label: string; onPress: () => void; danger?: boolean; disabled?: boolean }[] }) {
  const t = useTheme();
  return (
    <View style={{ borderRadius: radius.md, overflow: 'hidden', backgroundColor: t.bg }}>
      {actions.map((a, i) => (
        <Pressable key={a.label} accessibilityRole="button" disabled={a.disabled} onPress={a.onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: 50, paddingHorizontal: space(4), borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: t.line, opacity: a.disabled ? 0.35 : 1, backgroundColor: pressed ? t.line : 'transparent' })}>
          <Icon name={a.icon} size={20} color={a.danger ? t.bad : t.brand} />
          <Text style={{ color: a.danger ? t.bad : t.ink, fontSize: 16 }}>{a.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Note({ children }: { children: ReactNode }) { const t = useTheme(); return <Text style={{ color: t.muted, fontSize: font.small, lineHeight: 18, paddingHorizontal: space(5), paddingTop: space(4) }}>{children}</Text>; }
export function Label({ children }: { children: ReactNode }) { const t = useTheme(); return <Text style={{ color: t.muted, fontSize: font.small, fontWeight: '600' }}>{children}</Text>; }
export function Empty({ icon, title, text }: { icon: string; title: string; text: string }) {
  const t = useTheme();
  return <View style={{ alignItems: 'center', padding: space(10), gap: space(2) }}><Icon name={icon} size={40} color={t.muted} /><Text style={{ color: t.ink, fontSize: font.h3, fontWeight: '600' }}>{title}</Text><Text style={{ color: t.muted, textAlign: 'center' }}>{text}</Text></View>;
}
