// Prontidão do dia: Esforço, Recuperação e Sono de 0 a 100, e a faixa normal de cada medida do Apple Health.
// São contas simples feitas no aparelho, comparando o dia com a sua própria média dos 30 dias anteriores.
// Servem para orientar o dia; não são diagnóstico e não têm a precisão de uma pulseira dedicada.

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const MIN_DIAS = 5; // dias com a medida na janela para haver uma base

// Base de uma medida: os dias anteriores a `dia` (até 30 dias antes) que têm o valor.
export function base(diario, key, dia, janela = 30) {
  const ini = addIso(dia, -janela);
  const v = (Array.isArray(diario) ? diario : []).filter((r) => r && r.d < dia && r.d >= ini).map((r) => fin(r[key])).filter((x) => x != null && x > 0);
  if (v.length < MIN_DIAS) return { n: v.length };
  const s = [...v].sort((a, b) => a - b), n = s.length, mean = s.reduce((a, x) => a + x, 0) / n;
  const sd = Math.sqrt(s.reduce((a, x) => a + (x - mean) ** 2, 0) / n);
  const q = (p) => s[Math.min(n - 1, Math.max(0, Math.round(p * (n - 1))))];
  return { n, mean, sd, min: s[0], max: s[n - 1], p25: q(0.25), p75: q(0.75) };
}
const linha = (diario, dia) => (Array.isArray(diario) ? diario : []).find((r) => r && r.d === dia) || null;

// Recuperação: VFC acima da sua média sobe, FC de repouso acima da média desce, e o sono da noite pesa junto.
// Sem VFC nem FC no dia (ou sem base), fica só o sono, e a nota diz isso.
export function recuperacao(diario, dia, sono, metaSono = 7) {
  const r = linha(diario, dia), partes = [];
  const hv = r && fin(r.hrv), fc = r && fin(r.fc);
  if (hv != null && hv > 0) { const b = base(diario, 'hrv', dia); if (b.mean) partes.push([0.5, 65 + 18 * clamp((hv - b.mean) / Math.max(b.sd, b.mean * 0.08), -3, 2)]); }
  if (fc != null && fc > 0) { const b = base(diario, 'fc', dia); if (b.mean) partes.push([0.2, 65 + 18 * clamp((b.mean - fc) / Math.max(b.sd, 1.5), -3, 2)]); }
  const so = fin(sono);
  if (so != null) partes.push([0.3, sonoPct(so, metaSono)]);
  if (!partes.length) return null;
  const w = partes.reduce((a, [p]) => a + p, 0), v = partes.reduce((a, [p, x]) => a + p * x, 0) / w;
  return { v: Math.round(clamp(v, 1, 99)), soSono: partes.length === 1 && so != null };
}

// Sono: horas dormidas sobre a meta de sono (100 na meta ou acima).
export function sonoPct(h, meta = 7) {
  const x = fin(h), m = fin(meta) && meta > 0 ? meta : 7;
  return x == null ? null : Math.round(clamp((x / m) * 100, 0, 100));
}

// Esforço: o maior entre a energia ativa do dia (1,6 × a sua média vale 100) e o treino marcado.
// Treino de força marcado vale pelo menos 60; cardio, 50; recuperação ou descanso, 20.
export function esforco(diario, dia, treino = null) {
  const r = linha(diario, dia), kc = r && fin(r.kcalAtiva), b = base(diario, 'kcalAtiva', dia);
  const ref = b.mean ? b.mean * 1.6 : 800;
  const k = kc != null ? clamp((kc / ref) * 100, 0, 100) : null;
  const t = treino === 'forca' ? 60 : treino === 'cardio' ? 50 : treino === 'leve' ? 20 : null;
  if (k == null && t == null) return null;
  return Math.round(Math.max(k ?? 0, t ?? 0));
}

// Onde o valor de hoje fica na sua faixa (0 = embaixo, 100 = em cima), e a faixa do meio (25% a 75% dos dias).
export function faixa(diario, key, dia, v) {
  const b = base(diario, key, dia), x = fin(v);
  if (!b.mean || x == null) return null;
  const lo = Math.min(b.min, x), hi = Math.max(b.max, x), span = hi - lo || 1;
  const p = (y) => Math.round(((y - lo) / span) * 100);
  return { pos: p(x), de: p(b.p25), ate: p(b.p75), delta: x - b.mean, mean: b.mean };
}

function addIso(iso, k) {
  const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + k);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const ontem = (iso) => addIso(iso, -1);
