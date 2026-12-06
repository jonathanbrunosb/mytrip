import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import { CITIES } from '../data/seed.ts';
import { useTrip } from '../store.ts';
import { space, useTheme } from '../theme.ts';
import type { CityCode } from '../types.ts';
import { ActionList, Icon, Sheet } from './ui.tsx';

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const STATE: Record<CityCode, string> = { ORL: 'Orlando, FL', NYC: 'Nova York, NY' };
// Capas ilustradas (sem foto): pôr do sol na Flórida, noite de inverno em Nova York.
const ART: Record<CityCode, { colors: [string, string, string]; icon: string; tag: string }> = {
  ORL: { colors: ['#FF8A4C', '#E0457B', '#5B2A86'], icon: 'sunny', tag: 'parques · compras · sol' },
  NYC: { colors: ['#9CC9E0', '#2F6E8E', '#0B2E44'], icon: 'snow', tag: 'Natal · luzes · inverno' },
};

const day = (iso: string) => Number(iso.slice(8, 10));
const mon = (iso: string) => Number(iso.slice(5, 7)) - 1;

/** Redimensiona para 1200 px e JPEG (cabe no armazenamento local do navegador). */
async function shrink(uri: string): Promise<string> {
  if (Platform.OS !== 'web') return uri;
  const img = new (globalThis as any).Image() as HTMLImageElement;
  await new Promise((ok, err) => { img.onload = ok; img.onerror = err; img.src = uri; });
  const w = Math.min(1200, img.width), h = Math.round(img.height * (w / img.width));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d')!.drawImage(img, 0, 0, w, h);
  return c.toDataURL('image/jpeg', 0.72);
}

export default function TripOverview() {
  const t = useTheme(), s = useTrip();
  const [edit, setEdit] = useState<CityCode | null>(null);
  const first = s.days[0].date, last = s.days[s.days.length - 1].date;
  const legs = (['ORL', 'NYC'] as CityCode[]).map(c => { const ds = s.days.filter(d => d.city === c); return { c, from: ds[0]?.date, to: ds[ds.length - 1]?.date, n: ds.length }; }).filter(l => l.n);
  const estUsd = s.days.reduce((a, d) => a + d.items.reduce((b, i) => b + i.costUsd, 0), 0);
  const spentBrl = s.expenses.reduce((a, e) => a + e.amount * e.fxRate, 0);
  const left = Math.ceil((new Date(`${first}T00:00`).getTime() - Date.now()) / 86400000);
  const range = mon(first) === mon(last) ? `${day(first)} A ${day(last)} DE ${MONTHS[mon(first)].toUpperCase()}` : `${day(first)}/${mon(first) + 1} A ${day(last)}/${mon(last) + 1}`;

  const pick = async (c: CityCode) => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [16, 9], quality: 0.7, base64: Platform.OS !== 'web' });
    const a = r.assets?.[0]; if (r.canceled || !a) return;
    s.setCover(c, a.base64 ? `data:image/jpeg;base64,${a.base64}` : await shrink(a.uri));
    setEdit(null);
  };

  const kpi = (big: string, small: string, size = 22) => (
    <View style={{ flex: 1, backgroundColor: t.bg, borderRadius: 14, padding: space(3), gap: 2 }}>
      <Text style={{ color: t.ink, fontSize: size, lineHeight: 28, fontWeight: '700' }}>{big}</Text>
      <Text style={{ color: t.muted, fontSize: 12, lineHeight: 16 }}>{small}</Text>
    </View>
  );

  return (
    <View style={{ margin: space(4), borderRadius: 20, overflow: 'hidden', backgroundColor: t.surface, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}>
      {legs.map(l => {
        const art = ART[l.c], cover = s.covers[l.c];
        return (
          <Pressable key={l.c} onPress={() => setEdit(l.c)} accessibilityRole="button" accessibilityLabel={`Capa de ${CITIES[l.c].name}: trocar foto`} style={{ height: 170 }}>
            {cover ? <Image source={{ uri: cover }} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' } as any} resizeMode="cover" />
              : <LinearGradient colors={art.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'flex-end', justifyContent: 'center', paddingRight: space(6) }}>
                  <Icon name={art.icon} size={96} color="rgba(255,255,255,0.28)" />
                  <Text style={{ position: 'absolute', left: space(4), top: space(4), color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600' }}>{art.tag}</Text>
                </LinearGradient>}
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.45)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 70 }} />
            <View style={{ position: 'absolute', left: space(4), bottom: space(3), backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 999, paddingHorizontal: space(3), paddingVertical: 6 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{day(l.from!)}–{day(l.to!)} {SHORT[mon(l.to!)]} · {STATE[l.c]}</Text>
            </View>
            <View style={{ position: 'absolute', right: space(3), top: space(3), backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 999, padding: 6 }}><Icon name="camera-outline" size={16} color="#fff" /></View>
          </Pressable>
        );
      })}

      <View style={{ padding: space(5), gap: space(3) }}>
        <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700', letterSpacing: 0.6 }}>VIAGEM · {range}</Text>
        <Text style={{ color: t.ink, fontSize: 28, fontWeight: '800', lineHeight: 32 }}>{legs.map(l => CITIES[l.c].name).join(' + ')}{mon(last) === 11 && day(last) >= 24 ? ' no Natal' : ''}</Text>
        <Text style={{ color: t.muted, fontSize: 15, lineHeight: 22 }}>
          {s.days.length} dias, {legs.length} cidades. Em dezembro Orlando fica perto de 22 °C e Nova York perto de 0 °C: leve roupa para os dois climas. Roteiro dia a dia, gastos em dólar convertidos para real e rotas saindo do hotel.
        </Text>
        <View style={{ flexDirection: 'row', gap: space(2) }}>
          {legs.map(l => kpi(`${l.n} ${l.n === 1 ? 'dia' : 'dias'}`, `${CITIES[l.c].name}`))}
          {kpi(`US$ ${Math.round(estUsd).toLocaleString('pt-BR')}`, 'ingressos e passeios no roteiro', estUsd >= 1000 ? 17 : 20)}
        </View>
        <View style={{ backgroundColor: left > 0 ? t.soft : t.bg, borderRadius: 14, padding: space(3), flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
          <Icon name={left > 0 ? 'hourglass-outline' : 'airplane'} size={20} color={t.accent} />
          <Text style={{ color: t.ink, fontSize: 15, flex: 1 }}>
            {left > 0 ? <>Faltam <Text style={{ color: t.accent, fontWeight: '700' }}>{left} dias</Text> para embarcar, em {day(first)} de {MONTHS[mon(first)]}.</> : left === 0 ? 'Embarque hoje. Boa viagem!' : 'Viagem em curso.'}
            {spentBrl > 0 ? ` Já lançados: R$ ${Math.round(spentBrl).toLocaleString('pt-BR')}.` : ''}
          </Text>
        </View>
      </View>

      {edit && (
        <Sheet visible title={`Capa · ${CITIES[edit].name}`} onClose={() => setEdit(null)}>
          <ActionList actions={[
            { icon: 'image-outline', label: 'Escolher foto da galeria', onPress: () => pick(edit) },
            { icon: 'color-palette-outline', label: 'Usar capa ilustrada', onPress: () => { s.setCover(edit); setEdit(null); }, disabled: !s.covers[edit] },
          ]} />
          <Text style={{ color: t.muted, fontSize: 13 }}>A foto fica salva só neste aparelho e entra no backup.</Text>
        </Sheet>
      )}
    </View>
  );
}
