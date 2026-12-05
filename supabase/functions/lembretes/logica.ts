// O que avisar, a partir do estado do app na nuvem (painel_estado.doc, o formato do nuvem.js): cada valor é uma
// entrada [quando, aparelho, JSON ou null, dia] na chave "campo|chave". Sem dependências, para testar no Node.
type Doc = { e?: Record<string, unknown> } | null | undefined;
export type Aviso = { title: string; body: string; tag: string; url: string };

// O dia do Painel em Brasília (UTC−3, sem horário de verão), que vira às 03:00 como no app.
export const diaApp = (agora: number) => new Date(agora - 6 * 36e5).toISOString().slice(0, 10);
const somaDias = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export function valor(doc: Doc, k: string): any {
  const e = doc && doc.e ? doc.e[k] : null;
  if (!Array.isArray(e) || typeof e[2] !== 'string') return null;
  try { return JSON.parse(e[2]); } catch { return null; }
}

// Mandarim (mandarim.js): '~zh:AAAA-MM-DD' = { m: { método: minutos } }; o Mínimo (10 min de foco) mantém a sequência.
// A escuta nas brechas (academia, caminho) soma horas, mas não conta para o Mínimo, como o foco() do mandarim.js.
const FORA_DO_FOCO = new Set(['brecha']);
export const MINIMO = 10;
export function minutos(doc: Doc, dia: string) {
  const v = valor(doc, `lastSets|~zh:${dia}`);
  if (!v || typeof v.m !== 'object' || !v.m || Array.isArray(v.m)) return 0;
  return Object.entries(v.m).reduce((a: number, [k, x]) => { if (FORA_DO_FOCO.has(k)) return a; const n = Number(x); return a + (Number.isFinite(n) && n > 0 ? Math.min(Math.round(n), 600) : 0); }, 0);
}

// Às 21h: se hoje ainda não teve o Mínimo, um aviso. Mais forte se ontem também passou em branco
// ("nunca falhar dois dias"). Nada se o Mandarim ainda não começou ou o Modo Pausa está ligado.
export function avisoMandarim(doc: Doc, hoje: string): Aviso | null {
  if (valor(doc, 'pausa') === true) return null;
  const cfg = valor(doc, 'lastSets|~zc');
  const comeco = Object.keys((doc && doc.e) || {}).some((k) => k.startsWith('lastSets|~zh:') && valor(doc, k));
  if (!cfg && !comeco) return null;
  const h = minutos(doc, hoje);
  if (h >= MINIMO) return null;
  const ini = cfg && typeof cfg.ini === 'string' ? cfg.ini : null;
  const ontem = somaDias(hoje, -1);
  const falhouOntem = (!ini || ontem >= ini) && minutos(doc, ontem) < MINIMO;
  let seq = 0; for (let d = ontem; minutos(doc, d) >= MINIMO && seq < 3650; d = somaDias(d, -1)) seq++;
  const falta = MINIMO - h, base = { tag: 'mandarim', url: './#/aprendizado/mandarim' };
  if (falhouOntem) return { ...base, title: 'Mandarim: hoje não pode passar', body: `Ontem ficou sem estudo. ${falta} min hoje mantêm a regra de nunca falhar dois dias.` };
  if (seq) return { ...base, title: 'Mandarim', body: `Ainda dá tempo: ${h ? `mais ${falta} min` : `${falta} min`} mantêm a sequência de ${seq} ${seq === 1 ? 'dia' : 'dias'}.` };
  return { ...base, title: 'Mandarim', body: `Ainda dá tempo: ${falta} min hoje começam uma sequência nova.` };
}
