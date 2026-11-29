// Relatório mensal da B3 (Área do Investidor › Relatórios › Mensal, em Excel), lido no próprio aparelho: nada sai dele.
// O .xlsx é um zip de XMLs; aqui só o necessário para ler as abas "Posição - …" e "Proventos Recebidos", sem biblioteca.

// ---------- zip (só o que um .xlsx usa: guardado ou deflate) ----------
async function inflar(bytes) {
  const ds = new DecompressionStream('deflate-raw');
  const out = new Blob([bytes]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(out).arrayBuffer());
}
async function unzip(buf) {
  const b = new Uint8Array(buf), v = new DataView(buf), files = new Map();
  // Fim do diretório central: procura de trás para frente (o comentário do zip pode ter até 64 KB).
  let e = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65558); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('não é um arquivo .xlsx');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true);
  const dec = new TextDecoder();
  for (let k = 0; k < n; k++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('arquivo .xlsx com defeito');
    const metodo = v.getUint16(p + 10, true), tam = v.getUint32(p + 20, true), ln = v.getUint16(p + 28, true), lx = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), loc = v.getUint32(p + 42, true);
    const nome = dec.decode(b.subarray(p + 46, p + 46 + ln));
    const ini = loc + 30 + v.getUint16(loc + 26, true) + v.getUint16(loc + 28, true), dados = b.subarray(ini, ini + tam);
    files.set(nome, { metodo, dados });
    p += 46 + ln + lx + lc;
  }
  return { ler: async (nome) => { const f = files.get(nome); if (!f) return null; const u = f.metodo === 0 ? f.dados : f.metodo === 8 ? await inflar(f.dados) : null; if (!u) throw new Error('compressão não suportada'); return dec.decode(u); } };
}

// ---------- planilha → linhas ----------
const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
const filhos = (el, nome) => [...el.getElementsByTagName(nome)];
const col = (ref) => { let c = 0; for (const ch of ref.replace(/\d+$/, '')) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
export async function lerXlsx(buf) {
  const z = await unzip(buf);
  const wb = await z.ler('xl/workbook.xml'); if (!wb) throw new Error('não é uma planilha do Excel');
  const rels = xml((await z.ler('xl/_rels/workbook.xml.rels')) || '<r/>'), alvo = {};
  filhos(rels.documentElement, 'Relationship').forEach((r) => { alvo[r.getAttribute('Id')] = r.getAttribute('Target'); });
  const ssTxt = await z.ler('xl/sharedStrings.xml');
  const ss = ssTxt ? filhos(xml(ssTxt).documentElement, 'si').map((si) => filhos(si, 't').map((t) => t.textContent).join('')) : [];
  const abas = [];
  for (const sh of filhos(xml(wb).documentElement, 'sheet')) {
    const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    let t = alvo[rid] || ''; t = t.startsWith('/') ? t.slice(1) : `xl/${t.replace(/^\.\//, '')}`;
    const s = await z.ler(t); if (!s) continue;
    const linhas = filhos(xml(s).documentElement, 'row').map((row) => {
      const L = [];
      filhos(row, 'c').forEach((c) => {
        const tp = c.getAttribute('t'), vEl = c.getElementsByTagName('v')[0], vv = vEl ? vEl.textContent : '';
        const val = tp === 's' ? ss[+vv] ?? '' : tp === 'inlineStr' ? filhos(c, 't').map((x) => x.textContent).join('') : tp === 'str' || tp === 'e' ? vv : tp === 'b' ? vv === '1' : vv === '' ? null : Number(vv);
        L[col(c.getAttribute('r') || 'A1')] = val;
      });
      return L;
    }).filter((L) => L.some((x) => x !== null && x !== undefined && x !== ''));
    abas.push({ nome: sh.getAttribute('name') || '', linhas });
  }
  return abas;
}

// ---------- relatório da B3 ----------
const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const sem = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const num = (v) => { if (typeof v === 'number') return Number.isFinite(v) ? v : 0; const t = String(v ?? '').replace(/[^\d,.-]/g, ''); if (!t || t === '-') return 0; const n = Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); return Number.isFinite(n) ? n : 0; };
const r2 = (v) => Math.round(v * 100) / 100;
// Nome da aba → tipo no balanço.
const TIPO = (aba) => { const a = sem(aba.replace(/^posi[cç][aã]o\s*-\s*/i, '')); return /acoes|acao/.test(a) ? 'Ações' : /etf/.test(a) ? 'ETFs' : /fundo|fii|imobili/.test(a) ? 'FIIs' : /tesouro/.test(a) ? 'Tesouro Direto' : /renda fixa|cdb|lci|lca|debentur|cri|cra/.test(a) ? 'Renda fixa' : /bdr/.test(a) ? 'BDRs' : aba.replace(/^posi[cç][aã]o\s*-\s*/i, '').trim() || 'Outros'; };
// O mês do relatório pelo nome do arquivo ("relatorio-consolidado-mensal-2026-setembro.xlsx"); senão o mês passado.
export function mesDoArquivo(nome, hoje = new Date()) {
  const s = sem(nome), m = /(\d{4})[-_ ]([a-z]+)/.exec(s) || /([a-z]+)[-_ ](\d{4})/.exec(s);
  if (m) { const [ano, mes] = /\d{4}/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]]; const i = MESES.findIndex((x) => mes.startsWith(x.slice(0, 3))); if (i >= 0) return `${ano}-${String(i + 1).padStart(2, '0')}`; }
  const n = /(\d{4})[-_](\d{2})/.exec(s); if (n && +n[2] >= 1 && +n[2] <= 12) return `${n[1]}-${n[2]}`;
  const d = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
// Posições e proventos das abas. Cada aba começa pelo cabeçalho; linhas de total (sem código nem produto) ficam de fora.
export function lerRelatorio(abas) {
  const posicoes = [], proventos = [];
  abas.forEach(({ nome, linhas }) => {
    const n = sem(nome); if (!linhas.length) return;
    const h = linhas[0].map((x) => sem(x)), ix = (...ks) => h.findIndex((x) => ks.some((k) => x === k || x.startsWith(k)));
    if (n.startsWith('posicao')) {
      const iCod = ix('codigo de negociacao'), iProd = ix('produto'), iVal = ix('valor atualizado'), iQtd = ix('quantidade'), iPre = ix('preco de fechamento', 'preco unitario'), iInst = ix('instituicao');
      if (iVal < 0) return;
      linhas.slice(1).forEach((L) => {
        const cod = iCod >= 0 ? String(L[iCod] ?? '').trim() : '', prod = iProd >= 0 ? String(L[iProd] ?? '').trim() : '';
        if ((!cod && !prod) || /^total/i.test(cod || prod)) return;
        const valor = num(L[iVal]); if (!(valor > 0)) return;
        posicoes.push({ ativo: (cod || prod.split(' - ')[0]).slice(0, 40), nome: (prod.split(' - ').slice(1).join(' - ') || prod).slice(0, 80), tipo: TIPO(nome), qtd: iQtd >= 0 ? num(L[iQtd]) : null, preco: iPre >= 0 ? num(L[iPre]) : null, valor: r2(valor), inst: iInst >= 0 ? String(L[iInst] ?? '').trim().replace(/\.$/, '').slice(0, 60) : '' });
      });
    } else if (n.startsWith('proventos')) {
      const iProd = ix('produto'), iVal = ix('valor liquido'), iTipo = ix('tipo de evento'), iPag = ix('pagamento');
      if (iVal < 0) return;
      linhas.slice(1).forEach((L) => {
        const prod = String(L[iProd] ?? '').split(' - ')[0].trim(); if (!prod || /^total/i.test(prod)) return;
        const v = num(L[iVal]); if (!(v > 0)) return;
        proventos.push({ ativo: prod.slice(0, 40), tipo: String(L[iTipo] ?? '').trim().slice(0, 40), v: r2(v), d: String(L[iPag] ?? '').trim().slice(0, 10) });
      });
    }
  });
  if (!posicoes.length) throw new Error('Não achei as abas “Posição” do relatório da B3. Use o relatório mensal em Excel.');
  const porTipo = {}; posicoes.forEach((p) => { porTipo[p.tipo] = r2((porTipo[p.tipo] || 0) + p.valor); });
  return { posicoes: posicoes.sort((a, b) => b.valor - a.valor).slice(0, 300), porTipo, total: r2(posicoes.reduce((a, p) => a + p.valor, 0)), proventos: r2(proventos.reduce((a, p) => a + p.v, 0)), nProv: proventos.length };
}
export async function importar(arquivo) {
  const buf = await arquivo.arrayBuffer();
  if (buf.byteLength > 15e6) throw new Error('Arquivo grande demais para um relatório da B3.');
  return lerRelatorio(await lerXlsx(buf));
}
// Confere o que está guardado (pode ter vindo de outro aparelho).
export function valida(x) {
  if (!x || typeof x !== 'object' || !/^\d{4}-\d{2}$/.test(x.mes) || !x.porTipo || typeof x.porTipo !== 'object') return null;
  const porTipo = {}; Object.entries(x.porTipo).forEach(([k, v]) => { if (typeof k === 'string' && Number(v) > 0) porTipo[k.slice(0, 40)] = r2(Number(v)); });
  if (!Object.keys(porTipo).length) return null;
  const posicoes = (Array.isArray(x.posicoes) ? x.posicoes : []).filter((p) => p && typeof p.ativo === 'string' && Number(p.valor) > 0).slice(0, 300);
  return { mes: x.mes, porTipo, total: r2(Object.values(porTipo).reduce((a, v) => a + v, 0)), posicoes, proventos: Number(x.proventos) > 0 ? r2(Number(x.proventos)) : 0, t: Number(x.t) || 0 };
}
