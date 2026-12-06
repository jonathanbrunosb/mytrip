// Exigências de entrada e regras locais para viajantes com passaporte BRASILEIRO.
// Base curada (sem serviço pago): cada regra aponta a fonte oficial para conferência.
// Regras mudam — o app mostra a data de revisão e pede conferência na fonte antes de embarcar.

export type Severity = 'bloqueia' | 'obrigatorio' | 'recomendado' | 'lei';
export type Audience = 'todos' | 'menores' | 'motorista' | 'remedios';

export interface Requirement {
  id: string;
  title: string;
  detail: string;
  severity: Severity;
  /** Prazo sugerido: fazer até N dias antes do embarque. */
  leadDays?: number;
  audience?: Audience;
  source: { label: string; url: string };
}

export interface Country { code: string; name: string; flag: string; reviewed: string; rules: Requirement[] }

export const SEVERITY: Record<Severity, { label: string; order: number }> = {
  bloqueia: { label: 'Sem isto não embarca', order: 0 },
  obrigatorio: { label: 'Obrigatório', order: 1 },
  lei: { label: 'Leis e regras locais', order: 2 },
  recomendado: { label: 'Recomendado', order: 3 },
};

// Vale para qualquer viagem internacional saindo do Brasil.
const BRASIL: Requirement[] = [
  { id: 'br-menor', severity: 'bloqueia', audience: 'menores', leadDays: 30, title: 'Autorização de viagem para menor de 18 anos',
    detail: 'Menor que viaja com só um dos pais, ou sem eles, precisa de autorização do outro (ou de ambos) com firma reconhecida, ou constar no passaporte. Sem isso a Polícia Federal impede o embarque.',
    source: { label: 'CNJ · Resolução 295/2019', url: 'https://www.gov.br/pf/pt-br/assuntos/passaporte/autorizacao-de-viagem-para-menor' } },
  { id: 'br-cota', severity: 'lei', title: 'Cota de compras na volta: US$ 1.000 por pessoa',
    detail: 'Bens comprados no exterior acima de US$ 1.000 (via aérea) pagam 50% sobre o excedente e devem ser declarados na e-DBV. O free shop da chegada tem cota separada de US$ 1.000. Guarde as notas.',
    source: { label: 'Receita Federal · viajantes', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/viajantes' } },
  { id: 'br-dinheiro', severity: 'lei', title: 'Dinheiro vivo acima de R$ 10.000 (ou equivalente) deve ser declarado',
    detail: 'Na saída e na volta, declare na e-DBV valores em espécie acima de R$ 10 mil por pessoa.',
    source: { label: 'Receita Federal · e-DBV', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/viajantes' } },
];

export const COUNTRIES: Country[] = [
  { code: 'US', name: 'Estados Unidos', flag: '🇺🇸', reviewed: '2026-12', rules: [
    { id: 'us-visto', severity: 'bloqueia', leadDays: 120, title: 'Visto B1/B2 válido para cada viajante',
      detail: 'Brasileiro não pode usar ESTA. O visto precisa estar dentro da validade na data de entrada. Visto válido em passaporte vencido continua valendo: leve os dois passaportes.',
      source: { label: 'Embaixada dos EUA no Brasil', url: 'https://br.usembassy.gov/pt/visas-pt/' } },
    { id: 'us-passaporte', severity: 'bloqueia', leadDays: 90, title: 'Passaporte válido durante toda a estadia',
      detail: 'O Brasil tem acordo que dispensa os 6 meses extras, mas companhias aéreas às vezes exigem. Recomendado: validade de 6 meses após a volta.',
      source: { label: 'U.S. CBP', url: 'https://www.cbp.gov/travel/international-visitors' } },
    { id: 'us-alfandega', severity: 'lei', title: 'Alimentos, carnes e frutas: declarar ou não levar',
      detail: 'Carnes, embutidos, frutas, sementes e produtos de origem animal são proibidos ou exigem declaração. Não declarar gera multa de até US$ 1.000.',
      source: { label: 'U.S. CBP · o que levar', url: 'https://www.cbp.gov/travel/us-citizens/know-before-you-go/prohibited-and-restricted-items' } },
    { id: 'us-dinheiro', severity: 'lei', title: 'Acima de US$ 10.000 em espécie: declarar na entrada',
      detail: 'Somando dinheiro e cheques de viagem do grupo familiar. Não declarar pode levar à apreensão.',
      source: { label: 'U.S. CBP · FinCEN 105', url: 'https://www.cbp.gov/travel/international-visitors/money-and-other-monetary-instruments' } },
    { id: 'us-remedios', severity: 'obrigatorio', audience: 'remedios', leadDays: 15, title: 'Remédios controlados com receita em inglês',
      detail: 'Leve na embalagem original, na bagagem de mão, com receita ou relatório médico traduzido. Quantidade compatível com a viagem.',
      source: { label: 'U.S. CBP · medicamentos', url: 'https://www.cbp.gov/travel/international-visitors/kbyg/medication-drugs' } },
    { id: 'us-alcool', severity: 'lei', title: 'Álcool só a partir de 21 anos e nunca em via pública',
      detail: 'Pedem documento com foto para comprar bebida. Beber na rua (open container) é proibido em Nova York e na maior parte da Flórida.',
      source: { label: 'NYC · regras', url: 'https://www.nyc.gov/site/nypd/about/about-nypd/about-nypd-landing.page' } },
    { id: 'us-cnh', severity: 'recomendado', audience: 'motorista', leadDays: 20, title: 'CNH física + Permissão Internacional (PID)',
      detail: 'Flórida aceita a CNH brasileira para turista; locadoras e policiais podem pedir a PID. Emita no Detran antes da viagem.',
      source: { label: 'Senatran · PID', url: 'https://www.gov.br/pt-br/servicos/obter-permissao-internacional-para-dirigir' } },
    { id: 'us-seguro', severity: 'recomendado', leadDays: 7, title: 'Seguro viagem com cobertura alta',
      detail: 'Não é exigido na imigração, mas atendimento médico nos EUA é caríssimo. Referência: cobertura de US$ 100 mil ou mais por pessoa.',
      source: { label: 'Itamaraty · Portal Consular', url: 'https://www.gov.br/mre/pt-br/assuntos/portal-consular' } },
    { id: 'us-gorjeta', severity: 'recomendado', title: 'Preço não inclui imposto e gorjeta',
      detail: 'Sales tax é somado no caixa (cerca de 6,5% em Orlando e 8,9% em NYC). Em restaurante a gorjeta usual é de 18 a 20%.',
      source: { label: 'NY State · sales tax', url: 'https://www.tax.ny.gov/pubs_and_bulls/tg_bulletins/st/quick_reference_guide_for_taxable_and_exempt_property_and_services.htm' } },
  ] },
  { code: 'SCHENGEN', name: 'Europa (Schengen: Portugal, Espanha, França, Itália…)', flag: '🇪🇺', reviewed: '2026-12', rules: [
    { id: 'eu-passaporte', severity: 'bloqueia', leadDays: 90, title: 'Passaporte válido 3 meses após a saída e emitido há menos de 10 anos',
      detail: 'Brasileiro entra sem visto para turismo por até 90 dias a cada 180.',
      source: { label: 'Comissão Europeia', url: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en' } },
    { id: 'eu-seguro', severity: 'obrigatorio', leadDays: 7, title: 'Seguro viagem com cobertura mínima de € 30.000',
      detail: 'Pode ser pedido na imigração, com apólice impressa ou no celular.',
      source: { label: 'Itamaraty · Portal Consular', url: 'https://www.gov.br/mre/pt-br/assuntos/portal-consular' } },
    { id: 'eu-etias', severity: 'obrigatorio', leadDays: 30, title: 'ETIAS: autorização eletrônica (entrada em vigor prevista)',
      detail: 'A UE prevê exigir o ETIAS de brasileiros a partir do último trimestre de 2026. Confira no site oficial se já está valendo na data da viagem.',
      source: { label: 'ETIAS · site oficial da UE', url: 'https://travel-europe.europa.eu/etias_en' } },
    { id: 'eu-ees', severity: 'lei', title: 'Registro biométrico na fronteira (EES)',
      detail: 'Na primeira entrada coletam digitais e foto. Reserve mais tempo na imigração.',
      source: { label: 'EES · site oficial da UE', url: 'https://travel-europe.europa.eu/ees_en' } },
    { id: 'eu-comprovantes', severity: 'obrigatorio', title: 'Comprovantes: hospedagem, passagem de volta e meios financeiros',
      detail: 'A imigração pode pedir reservas, roteiro e prova de recursos para a estadia.',
      source: { label: 'Comissão Europeia', url: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/border-crossing_en' } },
  ] },
  { code: 'UK', name: 'Reino Unido', flag: '🇬🇧', reviewed: '2026-12', rules: [
    { id: 'uk-eta', severity: 'bloqueia', leadDays: 15, title: 'ETA (autorização eletrônica) para cada viajante',
      detail: 'Exigida de brasileiros, inclusive crianças. Pedido pelo app oficial UK ETA ou gov.uk.',
      source: { label: 'GOV.UK · ETA', url: 'https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta' } },
    { id: 'uk-passaporte', severity: 'bloqueia', leadDays: 90, title: 'Passaporte válido durante toda a estadia',
      detail: 'O mesmo passaporte usado no pedido da ETA.', source: { label: 'GOV.UK', url: 'https://www.gov.uk/standard-visitor' } },
    { id: 'uk-maodireita', severity: 'lei', audience: 'motorista', title: 'Mão inglesa: dirige-se pela esquerda',
      detail: 'CNH brasileira vale por até 12 meses para visitante.', source: { label: 'GOV.UK · dirigir', url: 'https://www.gov.uk/driving-nongb-licence' } },
  ] },
  { code: 'CA', name: 'Canadá', flag: '🇨🇦', reviewed: '2026-12', rules: [
    { id: 'ca-eta', severity: 'bloqueia', leadDays: 30, title: 'eTA ou visto canadense',
      detail: 'Chegando de avião, brasileiro com visto americano válido ou visto canadense nos últimos 10 anos pode pedir eTA. Os demais precisam de visto.',
      source: { label: 'Governo do Canadá · eTA', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta.html' } },
  ] },
  { code: 'MX', name: 'México', flag: '🇲🇽', reviewed: '2026-12', rules: [
    { id: 'mx-visto', severity: 'bloqueia', leadDays: 60, title: 'Visto mexicano, ou visto válido de EUA, Canadá, Reino Unido, Japão ou Schengen',
      detail: 'Desde 2022 o brasileiro precisa de visto, salvo se tiver um desses vistos ou residência válidos.',
      source: { label: 'Embaixada do México', url: 'https://embamex.sre.gob.mx/brasil/' } },
  ] },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', reviewed: '2026-12', rules: [
    { id: 'ar-doc', severity: 'bloqueia', title: 'Passaporte ou RG (bom estado); CNH não vale',
      detail: 'Pelo acordo do Mercosul entra com RG ou passaporte válidos.', source: { label: 'Itamaraty · Mercosul', url: 'https://www.gov.br/mre/pt-br/assuntos/portal-consular/vistos/documentos-de-viagem-para-o-mercosul' } },
  ] },
  { code: 'CL', name: 'Chile', flag: '🇨🇱', reviewed: '2026-12', rules: [
    { id: 'cl-doc', severity: 'bloqueia', title: 'Passaporte ou RG emitido há menos de 10 anos; CNH não vale',
      detail: 'RG antigo ou danificado é recusado no embarque.', source: { label: 'Itamaraty · Mercosul', url: 'https://www.gov.br/mre/pt-br/assuntos/portal-consular/vistos/documentos-de-viagem-para-o-mercosul' } },
  ] },
];

export interface Profile { menores: boolean; motorista: boolean; remedios: boolean }
export interface RuleView extends Requirement { country: string; due?: string; overdue: boolean }

const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Regras que se aplicam aos destinos marcados e ao perfil do grupo, com prazo calculado e ordenadas por gravidade e prazo. */
export function rulesFor(codes: string[], profile: Profile, departure: string, today: string): RuleView[] {
  const applies = (r: Requirement) => !r.audience || r.audience === 'todos' || profile[r.audience];
  const list: RuleView[] = [];
  const push = (r: Requirement, country: string) => {
    if (!applies(r)) return;
    const due = r.leadDays != null ? addDays(departure, -r.leadDays) : undefined;
    list.push({ ...r, country, due, overdue: !!due && due < today });
  };
  if (codes.length) BRASIL.forEach(r => push(r, 'Brasil'));
  COUNTRIES.filter(c => codes.includes(c.code)).forEach(c => c.rules.forEach(r => push(r, c.name)));
  return list.sort((a, b) => SEVERITY[a.severity].order - SEVERITY[b.severity].order || (a.due ?? '9').localeCompare(b.due ?? '9'));
}

export const ALL_RULES = [...BRASIL, ...COUNTRIES.flatMap(c => c.rules)];
