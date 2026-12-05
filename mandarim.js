// Mandarim: estudo diário com fases, métodos, Anki e marcos. Só lógica (sem tela), para testar fora do navegador.
// Guardado no lastSets (vai para a nuvem chave a chave):
//   '~zc'            config { ini 'AAAA-MM-DD', base palavras que já sabia, meta 'min'|'pad'|'turbo', t }
//   '~zh:AAAA-MM-DD' dia { m: { metodo: minutos }, rev revisões do Anki, nov palavras novas, xp nível já premiado (1 a 3), t }
//   '~zg:AAAA-MM'    gravação do mês feita { t }
export const K_CFG = '~zc', K_DIA = '~zh:', K_GRAV = '~zg:';

// Tamanhos de dia: o Mínimo é o compromisso; Padrão e Turbo dão mais XP.
export const NIVEIS = [
  { id: 'min', nome: 'Mínimo', min: 10, xp: 5 },
  { id: 'pad', nome: 'Padrão', min: 30, xp: 10 },
  { id: 'turbo', nome: 'Turbo', min: 60, xp: 10 },
];

// Grupos do ciclo: construir vocabulário, input, ativação (fala) e pronúncia.
export const GRUPOS = {
  voc: { nome: 'Vocabulário', cor: 'var(--a-for)' },
  inp: { nome: 'Input', cor: 'var(--info)' },
  fala: { nome: 'Fala', cor: 'var(--a-foc)' },
  pron: { nome: 'Pronúncia', cor: 'var(--a-nut)' },
};
export const METODOS = [
  { id: 'anki', g: 'voc', nome: 'Revisões no Anki', ic: 'refresh', dica: 'Todas as vencidas, lendo as frases em voz alta' },
  { id: 'novos', g: 'voc', nome: 'Palavras novas', ic: 'sparkle', dica: 'Com imagem mental e frase de exemplo' },
  { id: 'audio', g: 'inp', nome: 'Ouvir e repetir / shadowing', ic: 'health', dica: 'Frases úteis, 5 vezes cada, falando junto' },
  { id: 'leitura', g: 'inp', nome: 'Leitura graduada', ic: 'book', dica: 'Du Chinese: ler, ouvir, ler em voz alta' },
  { id: 'video', g: 'inp', nome: 'Vídeo ou podcast', ic: 'tv', dica: 'Conteúdo que você entende quase todo' },
  { id: 'fala', g: 'fala', nome: 'Fala: IA, professor, sozinho', ic: 'users', dica: 'Português → chinês em voz alta, narrar o dia' },
  { id: 'pron', g: 'pron', nome: 'Pronúncia e tons', ic: 'pulse', dica: 'Pares de tons, posições da língua' },
];
const MET = new Map(METODOS.map((m) => [m.id, m]));

// Fases: a fase vem das palavras que você sabe (a semana 1 é sempre de pronúncia).
export const FASES = [
  { n: 0, nome: 'Pronúncia', de: 0, ate: 0, cota: 0, alvo: { pron: 0.7, inp: 0.3 },
    faz: ['Assistir o vídeo de pronúncia em 2 ou 3 sessões, repetindo em voz alta', 'Tons com "ma" e os 20 pares de tons', 'As 3 posições da língua: j q x, zh ch sh r, z c s', 'Instalar Pleco e Anki e escolher o horário fixo'] },
  { n: 1, nome: 'Fundação', de: 0, ate: 500, cota: 10, alvo: { voc: 0.7, inp: 0.3 },
    faz: ['70% vocabulário com caracteres, 30% ouvir e repetir', 'Cada palavra nova com uma imagem e uma frase de exemplo', 'Sem regras de gramática, séries ou professor ainda'] },
  { n: 2, nome: 'Tração', de: 500, ate: 1000, cota: 10, alvo: { voc: 0.5, inp: 0.35, fala: 0.15 },
    faz: ['Shadowing: 10 a 20 frases da semana, 5 vezes cada', 'Uma história curta graduada por dia', 'Cartões português → chinês falado nas palavras mais úteis', 'Professor ou IA 2 vezes por mês para "apresentar"'] },
  { n: 3, nome: 'Mundo real', de: 1000, ate: 2000, cota: 12, alvo: { voc: 0.35, inp: 0.45, fala: 0.2 },
    faz: ['Minerar frases de vídeos e pôr no Anki com áudio', 'Professor 1 vez por semana, diário falado 3 vezes', 'Prova HSK 3 como meta com data, se quiser'] },
  { n: 4, nome: 'Fluência', de: 2000, ate: 3600, cota: 12, alvo: { voc: 0.25, inp: 0.5, fala: 0.25 },
    faz: ['Mais fundo, não mais largo: as 2.000 a 3.000 palavras comuns em muitos contextos', 'Conteúdo nativo como base do input', 'Conversa 1 a 2 vezes por semana'] },
];
export const MARCOS_PAL = [[100, ''], [300, 'HSK 1'], [500, 'HSK 2'], [1000, 'HSK 3'], [2000, 'HSK 4'], [3600, 'HSK 5'], [5400, 'HSK 6']];
export const MARCOS_H = [10, 25, 50, 100, 250, 500, 1000];

const isoOk = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const int = (v, max) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };
const dia0 = (iso) => new Date(`${iso}T12:00`);
const isoDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const somaDias = (iso, n) => { const d = dia0(iso); d.setDate(d.getDate() + n); return isoDe(d); };
export const entre = (a, b) => Math.round((dia0(b) - dia0(a)) / 864e5);

export function cfgValida(v) {
  const o = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  return { ini: isoOk(o.ini) ? o.ini : null, base: int(o.base, 20000), meta: ['min', 'pad', 'turbo'].includes(o.meta) ? o.meta : 'pad' };
}
export function diaValido(v) {
  const o = v && typeof v === 'object' && !Array.isArray(v) ? v : {}, m = {};
  const mm = o.m && typeof o.m === 'object' && !Array.isArray(o.m) ? o.m : {};
  for (const k of Object.keys(mm)) if (MET.has(k)) { const x = int(mm[k], 600); if (x) m[k] = x; }
  return { m, rev: int(o.rev, 5000), nov: int(o.nov, 500), xp: int(o.xp, 3) };
}
export const minutos = (d) => Object.values(d.m).reduce((a, x) => a + x, 0);
export function nivelDe(min) { let n = null; for (const x of NIVEIS) if (min >= x.min) n = x; return n; }

// Todos os dias registrados, do lastSets: Map iso → dia válido.
export function dias(LS) {
  const out = new Map();
  for (const k of Object.keys(LS || {})) if (k.startsWith(K_DIA) && isoOk(k.slice(K_DIA.length))) out.set(k.slice(K_DIA.length), diaValido(LS[k]));
  return out;
}

export function faseDe(pal, diasDesdeIni) {
  if (diasDesdeIni != null && diasDesdeIni < 7 && pal < 50) return FASES[0];
  return FASES.slice(1).find((f) => pal < f.ate) || FASES[FASES.length - 1];
}
const proxMarco = (v, L) => L.find((x) => (Array.isArray(x) ? x[0] : x) > v) || null;

// Resumo para a tela: hoje, totais, sequência, divisão por grupo nos últimos 7 dias, marcos.
export function resumo(LS, hoje) {
  const cfg = cfgValida(LS && LS[K_CFG]), D = dias(LS), h = D.get(hoje) || diaValido(null);
  const datas = [...D.keys()].filter((d) => d <= hoje).sort();
  const ini = cfg.ini || datas[0] || hoje;
  let totMin = 0, totNov = 0, diasEst = 0;
  for (const [d, x] of D) { if (d > hoje) continue; totMin += minutos(x); totNov += x.nov; if (minutos(x) >= NIVEIS[0].min) diasEst++; }
  const pal = cfg.base + totNov, desde = Math.max(0, entre(ini, hoje));
  const fase = faseDe(pal, desde);
  // Sequência: dias seguidos com o Mínimo; hoje ainda em aberto não quebra.
  const ok = (d) => { const x = D.get(d); return !!x && minutos(x) >= NIVEIS[0].min; };
  let seq = 0, d = ok(hoje) ? hoje : somaDias(hoje, -1);
  while (ok(d)) { seq++; d = somaDias(d, -1); }
  // "Nunca falhar dois dias seguidos": quantas vezes isso aconteceu nos últimos 30 dias (desde o início).
  let duplas = 0;
  for (let i = 1; i < 30; i++) { const a = somaDias(hoje, -i), b = somaDias(hoje, -i - 1); if (b < ini) break; if (!ok(a) && !ok(b)) { duplas++; i++; } }
  const ontemFalhou = somaDias(hoje, -1) >= ini && !ok(somaDias(hoje, -1));
  // Últimos 14 dias para os pontinhos.
  const ult = Array.from({ length: 14 }, (_, i) => { const di = somaDias(hoje, i - 13), x = D.get(di); const mi = x ? minutos(x) : 0; return { d: di, min: mi, nv: nivelDe(mi), antes: di < ini }; });
  // Divisão por grupo nos últimos 7 dias contra o alvo da fase.
  const g7 = { voc: 0, inp: 0, fala: 0, pron: 0 }; let m7 = 0, rev7 = 0, nov7 = 0;
  for (let i = 0; i < 7; i++) { const x = D.get(somaDias(hoje, -i)); if (!x) continue; for (const [k, v] of Object.entries(x.m)) { g7[MET.get(k).g] += v; m7 += v; } rev7 += x.rev; nov7 += x.nov; }
  const porMetodo = {}; for (const [dd, x] of D) if (dd <= hoje) for (const [k, v] of Object.entries(x.m)) porMetodo[k] = (porMetodo[k] || 0) + v;
  const meta = NIVEIS.find((n) => n.id === cfg.meta) || NIVEIS[1];
  return {
    cfg, hoje: h, minHoje: minutos(h), nivelHoje: nivelDe(minutos(h)), meta, ini, desde, fase, pal, totMin, totNov, diasEst, seq, duplas, ontemFalhou, ult,
    g7, m7, rev7, nov7, porMetodo, proxPal: proxMarco(pal, MARCOS_PAL), proxH: proxMarco(totMin / 60, MARCOS_H),
    ankiPesado: (h.m.anki || 0) >= 35,
  };
}

// Um dia com o tempo de um método somado (pode ser negativo para tirar); nunca abaixo de zero.
export function comMinutos(v, metodo, delta) {
  const x = diaValido(v); if (!MET.has(metodo)) return x;
  const n = Math.max(0, Math.min(600, (x.m[metodo] || 0) + delta));
  if (n) x.m[metodo] = n; else delete x.m[metodo];
  return x;
}
// O que guardar no lastSets: só os campos usados, sem zeros.
export function paraGuardar(x, t = Date.now()) {
  const o = { m: x.m, t }; if (x.rev) o.rev = x.rev; if (x.nov) o.nov = x.nov; if (x.xp) o.xp = x.xp; return o;
}
