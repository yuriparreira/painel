// Cartões do Mandarim: as palavras do plano com repetição espaçada, como no Anki, só com dois botões (Errei e Acertei).
// Só lógica (sem tela), para testar fora do navegador. Uma chave por palavra no lastSets (vai para a nuvem chave a chave):
//   '~zw:<palavra>' { d 'AAAA-MM-DD' próxima revisão, i intervalo em dias (0 = aprendendo: volta no mesmo dia),
//                    e facilidade em % (250 no começo, 20 a menos a cada erro depois de aprendida, mínimo 130),
//                    r acertos seguidos, l erros depois de aprendida, f dia em que entrou, k 1 se você já conhecia,
//                    m imagem mental, t }
import { PALAVRAS } from './palavras.js';
import { somaDias } from './mandarim.js';

export const K_W = '~zw:';
export const POR_LICAO = 10;
export const MAX_I = 365;
export const LISTA = PALAVRAS.map(([h, py, pt, fz, fp, ft], n) => ({ h, py, pt, fz, fp, ft, n }));
export const PAL = new Map(LISTA.map((p) => [p.h, p]));
export const licao = (n) => Math.floor(n / POR_LICAO) + 1;
export const LICOES = Math.ceil(LISTA.length / POR_LICAO);

const isoOk = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const int = (v, min, max, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d; };

export function valida(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v) || !isoOk(v.d)) return null;
  const o = { d: v.d, i: int(v.i, 0, MAX_I, 0), e: int(v.e, 130, 300, 250), r: int(v.r, 0, 9999, 0), l: int(v.l, 0, 9999, 0), f: isoOk(v.f) ? v.f : v.d };
  if (v.k === 1) o.k = 1;
  if (typeof v.m === 'string' && v.m.trim()) o.m = v.m.trim().slice(0, 200);
  return o;
}
export const estado = (LS, h) => (PAL.has(h) ? valida(LS && LS[K_W + h]) : null);

// Intervalo depois de um acerto: 1 dia para quem está aprendendo; depois, o intervalo vezes a facilidade.
export function proxIntervalo(s) {
  if (!s || s.i === 0) return 1;
  return Math.min(MAX_I, Math.max(s.i + 1, Math.round((s.i * s.e) / 100)));
}
export function responde(s, certo, hoje) {
  const o = { ...s };
  if (certo) { o.i = proxIntervalo(s); o.d = somaDias(hoje, o.i); o.r = s.r + 1; return o; }
  if (s.i > 0) { o.l = s.l + 1; o.e = Math.max(130, s.e - 20); }
  o.i = 0; o.d = hoje; o.r = 0;
  return o;
}
// Palavra nova: entra aprendendo (volta hoje). "Já conhecia": vai direto para daqui a 30 dias.
export const nova = (hoje, jaSabia = false) => (jaSabia ? { d: somaDias(hoje, 30), i: 30, e: 250, r: 1, l: 0, f: hoje, k: 1 } : { d: hoje, i: 0, e: 250, r: 0, l: 0, f: hoje });

// O baralho hoje: a fila (vencidas pela data, mais antigas primeiro; as aprendendo no fim), as próximas novas e contas.
export function painel(LS, hoje) {
  const fila = [], amanha = somaDias(hoje, 1);
  let vencidas = 0, aprendendo = 0, novasHoje = 0, vistas = 0, sabidas = 0, proxDia = 0, ultima = -1;
  const proximas = [];
  for (const p of LISTA) {
    const s = estado(LS, p.h);
    if (!s) { proximas.push(p.h); continue; }
    vistas++; ultima = p.n;
    if (s.f === hoje && !s.k) novasHoje++;
    if (s.i > 0) sabidas++;
    if (s.d <= hoje) { fila.push([p, s]); if (s.i === 0) aprendendo++; else vencidas++; } else if (s.d === amanha) proxDia++;
  }
  fila.sort(([a, x], [b, y]) => (x.i === 0) - (y.i === 0) || (x.d < y.d ? -1 : x.d > y.d ? 1 : 0) || a.n - b.n);
  return { fila: fila.map(([p]) => p.h), vencidas, aprendendo, novasHoje, vistas, sabidas, amanha: proxDia, proximas, total: LISTA.length,
    licao: licao(Math.max(0, proximas.length ? PAL.get(proximas[0]).n : ultima)) };
}
// Cota de palavras novas do dia: a da fase (na semana 1, os 10 caracteres do 5º e do 6º dia).
export const cota = (fase) => (fase && fase.cota) || 10;

// Pinyin para mostrar: palavras com as sílabas juntas e o tom de cada sílaba (1 a 4, 5 = neutro), para colorir.
export function tom(s) {
  const n = String(s).normalize('NFD');
  return /̄/.test(n) ? 1 : /́/.test(n) ? 2 : /̌/.test(n) ? 3 : /̀/.test(n) ? 4 : 5;
}
export const silabas = (py) => String(py).split('/').map((w) => w.split(' ').filter(Boolean)
  .map((s, i) => ({ s: (i && /^[aeo]/i.test(s.normalize('NFD')) ? "'" : '') + s, t: tom(s) })));
export const pinyinTexto = (py) => silabas(py).map((w) => w.map((x) => x.s).join('')).join(' ');
