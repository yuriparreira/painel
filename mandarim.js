// Mandarim: estudo diário com fases, métodos, flashcards e marcos. Só lógica (sem tela), para testar fora do navegador.
// Guardado no lastSets (vai para a nuvem chave a chave):
//   '~zc'            config { ini 'AAAA-MM-DD', base palavras que já sabia, meta 'min'|'pad'|'turbo', t }
//   '~zh:AAAA-MM-DD' dia { m: { metodo: minutos }, rev revisões (flashcards do app ou Anki), nov palavras novas, xp nível já premiado (1 a 3),
//                    ses passos da sessão guiada já feitos (os métodos deles), t }
//   '~zg:AAAA-MM'    gravação do mês { f 1 feita | 0 desmarcada, xp 1 já premiada, t } (o antigo { t } conta como feita)
//   '~zk:AAAA-MM-DD' missão de cultura da semana, pela segunda-feira { f 1 feita | 0 desmarcada, xp 1 já premiada, t }
export const K_CFG = '~zc', K_DIA = '~zh:', K_GRAV = '~zg:', K_CULT = '~zk:';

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
  { id: 'anki', g: 'voc', nome: 'Revisões de flashcards', ic: 'refresh', dica: 'No app ou no Anki: todas as vencidas, em voz alta' },
  { id: 'novos', g: 'voc', nome: 'Palavras novas', ic: 'sparkle', dica: 'Com imagem mental e frase de exemplo' },
  { id: 'audio', g: 'inp', nome: 'Ouvir e repetir / shadowing', ic: 'health', dica: 'Frases úteis, 5 vezes cada, falando junto' },
  // A escuta nas brechas (academia, cardio, caminho) soma horas, mas fica fora do nível do dia e da divisão do foco.
  { id: 'brecha', g: 'inp', nome: 'Escuta nas brechas', ic: 'walk', dica: 'Academia, cardio, caminho: soma horas, não conta no nível do dia', foco: false },
  { id: 'leitura', g: 'inp', nome: 'Leitura graduada', ic: 'book', dica: 'Du Chinese: ler, ouvir, ler em voz alta' },
  { id: 'video', g: 'inp', nome: 'Vídeo ou podcast', ic: 'tv', dica: 'Conteúdo que você entende quase todo' },
  { id: 'fala', g: 'fala', nome: 'Fala: IA, professor, sozinho', ic: 'users', dica: 'Português → chinês em voz alta, narrar o dia' },
  { id: 'pron', g: 'pron', nome: 'Pronúncia e tons', ic: 'pulse', dica: 'Pares de tons, posições da língua' },
];
const MET = new Map(METODOS.map((m) => [m.id, m]));
const FOCO = new Set(METODOS.filter((m) => m.foco !== false).map((m) => m.id));

// Fases: a fase vem das palavras que você sabe (a semana 1 é sempre de pronúncia).
export const FASES = [
  { n: 0, nome: 'Pronúncia', de: 0, ate: 0, cota: 0, horas: 0, alvo: { pron: 0.7, inp: 0.3 },
    faz: ['Assistir o vídeo de pronúncia em 2 ou 3 sessões, repetindo em voz alta', 'Pinyin pelo áudio, não pela grafia: as 3 posições da língua (j q x, zh ch sh r, z c s)', 'Aspiração: a folha de papel na frente da boca mexe em pà, tà, kē e fica parada em bà, dà, gē', 'Tons com "ma", os 20 pares e identificar tons com várias vozes: até a 6ª semana', 'Instalar o Pleco e escolher o horário fixo (os flashcards ficam aqui no app)'] },
  { n: 1, nome: 'Fundação', de: 0, ate: 500, cota: 10, horas: 100, alvo: { voc: 0.7, inp: 0.3 },
    faz: ['Foco de 30 min: flashcards, palavras novas, frases de exemplo em voz alta', 'Cada palavra nova com uma imagem e uma frase de exemplo', 'Tons 5 a 10 min por dia até a 6ª semana', 'Escuta nas brechas: Lazy Chinese e Chinese Around You', 'Sem regras de gramática; séries só depois do 1º mês, e leves'] },
  { n: 2, nome: 'Tração', de: 500, ate: 1000, cota: 10, horas: 250, alvo: { voc: 0.5, inp: 0.35, fala: 0.15 },
    faz: ['Shadowing nas brechas: 10 a 20 frases da semana, 5 vezes cada', 'Uma história graduada por dia, sem pinyin completo', 'Séries com as 3 passadas: legenda em português, só em chinês, sem legenda', 'IA por voz 2 vezes por semana; troca de idioma ou professor 2 vezes por mês'] },
  { n: 3, nome: 'Mundo real', de: 1000, ate: 2000, cota: 12, horas: 500, alvo: { voc: 0.35, inp: 0.45, fala: 0.2 },
    faz: ['Troque de fonte antes do teto: Mandarin Corner com legenda em chinês', 'Minerar frases de vídeos e pôr no Anki com áudio', 'Professor 1 vez por semana; 1 min de áudio transcrito por semana', 'HSK 3 com data, se quiser: 210 pontos abrem a bolsa de 1 ano na China'] },
  { n: 4, nome: 'Fluência', de: 2000, ate: 3600, cota: 12, horas: 1000, alvo: { voc: 0.25, inp: 0.5, fala: 0.25 },
    faz: ['Mais fundo, não mais largo: as 2.000 a 3.000 palavras comuns em muitos contextos', 'Material nativo como base: podcasts, dramas, um romance', 'Conversa 1 a 2 vezes por semana'] },
];
// Materiais da fase, poucos e bons (o plano tem a lista completa). yt: busca no YouTube.
export const MATERIAIS = [
  [{ t: 'Tons', txt: 'Tone Pair Drills e Pinyin Trainer, com várias vozes' },
    { t: 'Pronúncia', txt: 'Pré-fase de pronúncia da Mandarin Blueprint (~6 h)' },
    { t: 'Escuta', txt: 'Lazy Chinese, Complete Beginner', yt: 'Lazy Chinese complete beginner' }],
  [{ t: 'Escuta', txt: 'Lazy Chinese Beginner; podcast Chinese Around You (HSK 1 e 2)', yt: 'Lazy Chinese beginner' },
    { t: 'Leitura', txt: 'Du Chinese Newbie; Mandarin Companion Breakthrough' },
    { t: 'Flashcards', txt: 'As 500 palavras do plano aqui no app, com frase e áudio (ou o Anki, se preferir)' },
    { t: 'Tela e música', txt: '熊出没 e 小猪佩奇 dublado; 《月亮代表我的心》', yt: '熊出没' }],
  [{ t: 'Escuta', txt: 'Lazy Chinese intermediário; Story Learning Chinese with Annie; Learning Chinese through Stories; Xiaogua', yt: 'Story Learning Chinese with Annie' },
    { t: 'Leitura', txt: 'Mandarin Companion Level 1; Chinese Breeze 2 e 3; maayot' },
    { t: 'Séries', txt: '快把我哥带走; 以家人之名; 热辣滚烫' },
    { t: 'Música', txt: '《唯一》, de Leehom Wang; 《我愿意》, de Faye Wong' }],
  [{ t: 'Escuta', txt: 'Mandarin Corner com legenda em chinês; TeaTime Chinese', yt: 'Mandarin Corner' },
    { t: 'Leitura', txt: "Mandarin Companion Level 2; Chinese Breeze 4 e 5; The Chairman's Bao" },
    { t: 'Tela', txt: '家有儿女; 去有风的地方; 向往的生活; 流浪地球' },
    { t: 'Música', txt: 'Jay Chou e G.E.M.' }],
  [{ t: 'Escuta', txt: '故事FM; 日谈公园; Dashu Mandarin', yt: 'Dashu Mandarin' },
    { t: 'Leitura', txt: 'Readibu; o romance 活着 (leia antes Viver, em português)' },
    { t: 'Tela', txt: '狂飙; 漫长的季节; 繁花 em mandarim' }],
];
export const MARCOS_PAL = [[100, ''], [300, 'HSK 1'], [500, 'HSK 2'], [1000, 'HSK 3'], [2000, 'HSK 4'], [3600, 'HSK 5'], [5400, 'HSK 6']];
export const MARCOS_H = [10, 25, 50, 100, 250, 500, 1000];
// Marcos de horas do Hacking Chinese: o que cada um costuma permitir.
export const HORAS_ROT = [[100, 'pronúncia básica e as frases mais comuns'], [500, 'conversar sobre o cotidiano'], [1000, 'falar da própria vida']];

// Cultura: festas do calendário oficial de 2027 (aviso do Conselho de Estado de 5/11/2026); calc = cálculo pelo
// calendário lunar, fora do aviso. ini e fim: o feriado, quando passa de um dia.
export const FESTAS = [
  { d: '2027-01-01', fim: '2027-01-03', zh: '元旦', nome: 'Ano Novo civil', dica: 'diga 新年快乐 (xīnnián kuàilè).' },
  { d: '2027-02-06', ini: '2027-02-05', fim: '2027-02-13', zh: '春节', nome: 'Ano Novo Chinês, ano da Cabra', dica: '红包, 春联, 拜年, 饺子, 年夜饭; diga 新年快乐 e 恭喜发财, e veja os presentes a evitar.' },
  { d: '2027-02-20', calc: true, zh: '元宵节', nome: 'Festival das Lanternas', dica: 'os 汤圆 e as lanternas.' },
  { d: '2027-04-05', ini: '2027-04-03', zh: '清明节', nome: 'Festa da Claridade', dica: '扫墓, a memória dos antepassados.' },
  { d: '2027-05-01', fim: '2027-05-05', zh: '劳动节', nome: 'Dia do Trabalho', dica: 'o país viaja: 假期, 旅游.' },
  { d: '2027-06-09', zh: '端午节', nome: 'Festa dos Barcos-Dragão', dica: 'a lenda de 屈原 e os 粽子.' },
  { d: '2027-08-08', calc: true, zh: '七夕', nome: 'dia dos namorados chinês', dica: 'a lenda de 牛郎 e 织女.' },
  { d: '2027-09-15', zh: '中秋节', nome: 'Festival do Meio do Outono', dica: 'os 月饼 e o poema 静夜思.' },
  { d: '2027-10-01', fim: '2027-10-07', zh: '国庆节', nome: 'Dia Nacional', dica: '黄金周, a "semana de ouro".' },
  { d: '2028-01-26', calc: true, zh: '春节', nome: 'Ano Novo Chinês, ano do Macaco', dica: '红包, 春联, 拜年; diga 新年快乐 e 恭喜发财.' },
];
// Missões de cultura, uma por semana, na ordem da trilha do plano (primeiro contato, mesa, história, comida, telas).
export const MISSOES = [
  { tema: 'Tratamento', txt: 'Como chamar alguém: 师傅 (taxista), 老师, 阿姨 e 叔叔, e 请问 para começar uma pergunta.' },
  { tema: 'Recusas', txt: 'A recusa ritual: 不用了, 我吃饱了, 太客气了. Na China, recusa-se uma ou duas vezes antes de aceitar.' },
  { tema: 'Zodíaco', txt: 'O ano do Cavalo (马) vira o da Cabra (羊) em 6/2/2027. Descubra o seu signo e pergunte o de alguém: 你属什么？' },
  { tema: 'Comida', txt: 'Uma receita no Chinese Cooking Demystified e a mesma com o chef 王刚: 切, 炒, 蒸, 煮.' },
  { tema: 'À mesa', txt: 'Banquete: o lugar do anfitrião, o brinde com as duas mãos, 干杯, e o copo mais baixo no 碰杯.' },
  { tema: 'Presentes', txt: 'Presentes proibidos são aula de tons: 钟, 梨, 伞, 四. Descubra o som de cada um.' },
  { tema: 'História', txt: 'Um episódio do China History Podcast ou um capítulo de Em Busca da China Moderna.' },
  { tema: 'Sabores', txt: 'Os 5 sabores: 酸, 甜, 苦, 辣, 咸. Prove um prato chinês e descreva-o com eles.' },
  { tema: 'Música', txt: '《月亮代表我的心》 com a letra. Confira no Pleco o tom de 3 palavras: na canção, a melodia esconde o tom.' },
  { tema: 'Documentário', txt: 'Um episódio de 舌尖上的中国 (A Bite of China). Anote 3 comidas e os nomes delas.' },
  { tema: 'Face', txt: '面子 e 关系: o que é fazer alguém perder a face, e como evitar.' },
  { tema: 'Filme', txt: '流浪地球 (Netflix) ou um episódio de 熊出没, com legenda em chinês.' },
  { tema: 'Livro', txt: 'Um capítulo de China in Ten Words, de Yu Hua, e a palavra do título em chinês.' },
  { tema: 'Gírias', txt: '躺平, 破防 e YYDS: o que significam e quando se usam.' },
  { tema: 'Perto de você', txt: 'Uma troca de idioma ou um evento chinês: a Liberdade em São Paulo, Chinatown em Londres.' },
  { tema: 'Redes', txt: 'No Xiaohongshu (RedNote), siga 3 perfis de comida ou viagem e leia as legendas.' },
];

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
  const ses = Array.isArray(o.ses) ? [...new Set(o.ses.filter((k) => MET.has(k)))] : [];
  return { m, rev: int(o.rev, 5000), nov: int(o.nov, 500), xp: int(o.xp, 3), ses };
}
// minutos: tudo, brechas incluídas (são as horas). foco: o que conta para o nível do dia e para a sequência.
export const minutos = (d) => Object.values(d.m).reduce((a, x) => a + x, 0);
export const foco = (d) => Object.entries(d.m).reduce((a, [k, x]) => a + (FOCO.has(k) ? x : 0), 0);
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
  for (const [d, x] of D) { if (d > hoje) continue; totMin += minutos(x); totNov += x.nov; if (foco(x) >= NIVEIS[0].min) diasEst++; }
  const pal = cfg.base + totNov, desde = Math.max(0, entre(ini, hoje));
  const fase = faseDe(pal, desde);
  // Sequência: dias seguidos com o Mínimo; hoje ainda em aberto não quebra.
  const ok = (d) => { const x = D.get(d); return !!x && foco(x) >= NIVEIS[0].min; };
  let seq = 0, d = ok(hoje) ? hoje : somaDias(hoje, -1);
  while (ok(d)) { seq++; d = somaDias(d, -1); }
  // "Nunca falhar dois dias seguidos": quantas vezes isso aconteceu nos últimos 30 dias (desde o início).
  let duplas = 0;
  for (let i = 1; i < 30; i++) { const a = somaDias(hoje, -i), b = somaDias(hoje, -i - 1); if (b < ini) break; if (!ok(a) && !ok(b)) { duplas++; i++; } }
  const ontemFalhou = somaDias(hoje, -1) >= ini && !ok(somaDias(hoje, -1));
  // Últimos 14 dias para os pontinhos.
  const ult = Array.from({ length: 14 }, (_, i) => { const di = somaDias(hoje, i - 13), x = D.get(di); const mi = x ? foco(x) : 0; return { d: di, min: mi, nv: nivelDe(mi), antes: di < ini }; });
  // Divisão do foco por grupo nos últimos 7 dias contra o alvo da fase; as brechas somam à parte (b7).
  const g7 = { voc: 0, inp: 0, fala: 0, pron: 0 }; let m7 = 0, b7 = 0, rev7 = 0, nov7 = 0;
  for (let i = 0; i < 7; i++) {
    const x = D.get(somaDias(hoje, -i)); if (!x) continue;
    for (const [k, v] of Object.entries(x.m)) if (FOCO.has(k)) { g7[MET.get(k).g] += v; m7 += v; } else b7 += v;
    rev7 += x.rev; nov7 += x.nov;
  }
  const porMetodo = {}; for (const [dd, x] of D) if (dd <= hoje) for (const [k, v] of Object.entries(x.m)) porMetodo[k] = (porMetodo[k] || 0) + v;
  const meta = NIVEIS.find((n) => n.id === cfg.meta) || NIVEIS[1];
  // Ritmo: minutos por dia (brechas incluídas) nos últimos 30 dias, para prever o próximo marco de horas.
  const janela = Math.min(30, desde + 1);
  let mJan = 0; for (let i = 0; i < janela; i++) { const x = D.get(somaDias(hoje, -i)); if (x) mJan += minutos(x); }
  const ritmo = janela >= 7 ? mJan / janela : null, alvoH = HORAS_ROT.find(([n]) => n > totMin / 60) || null;
  const eta = ritmo > 0 && alvoH ? Math.ceil((alvoH[0] * 60 - totMin) / ritmo) : null;
  return {
    cfg, hoje: h, minHoje: foco(h), brechaHoje: h.m.brecha || 0, nivelHoje: nivelDe(foco(h)), meta, ini, desde, fase, pal, totMin, totNov, diasEst, seq, duplas, ontemFalhou, ult,
    g7, m7, b7, rev7, nov7, porMetodo, proxPal: proxMarco(pal, MARCOS_PAL), proxH: proxMarco(totMin / 60, MARCOS_H),
    janela, ritmo, alvoH, eta, ankiPesado: (h.m.anki || 0) >= 35,
  };
}

// Segunda-feira da semana de um dia (a missão de cultura vale de segunda a domingo).
export const segunda = (iso) => somaDias(iso, -((dia0(iso).getDay() + 6) % 7));
const ddmm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
// Registro de "feito" (gravação do mês, missão da semana): { f, xp }. O antigo { t } conta como feito e premiado.
export function feito(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return { f: false, xp: false };
  return { f: v.f !== 0, xp: v.xp === 1 || v.f === undefined };
}
// Cultura: a próxima festa (ou a de agora, durante o feriado) e a missão da semana. A missão é a festa que cai
// nas duas semanas a partir da segunda; senão, a trilha na ordem, contada desde a semana em que você começou.
export function cultura(LS, hoje, ini) {
  const seg = segunda(hoje), k = K_CULT + seg, r = feito(LS && LS[k]);
  const festa = FESTAS.find((f) => (f.fim || f.d) >= hoje) || null;
  const agora = !!festa && (festa.ini || festa.d) <= hoje;
  const emDias = festa ? entre(hoje, festa.d) : null;
  const fs = FESTAS.find((f) => { const e = entre(seg, f.d); return e >= 0 && e <= 13; });
  const n = Math.max(0, Math.floor(entre(segunda(isoOk(ini) ? ini : hoje), seg) / 7));
  const missao = fs ? { tema: fs.zh, txt: `Prepare o ${fs.zh} (${fs.nome}, ${ddmm(fs.d)}): ${fs.dica}`, festa: true } : MISSOES[n % MISSOES.length];
  return { k, seg, festa, agora, emDias, missao, feita: r.f, paga: r.xp, dataFesta: festa ? ddmm(festa.d) : '', fimFesta: festa && festa.fim ? ddmm(festa.fim) : '' };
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
  const o = { m: x.m, t }; if (x.rev) o.rev = x.rev; if (x.nov) o.nov = x.nov; if (x.xp) o.xp = x.xp; if (x.ses && x.ses.length) o.ses = x.ses; return o;
}

// ---------- Sessão guiada ("Estudar agora") ----------
// Os passos do dia, montados pelo plano. Um passo por método: o tempo do passo vai para esse método, e o passo
// feito fica no dia (ses), igual nos aparelhos. A semana 1 segue "Os primeiros 7 dias" do plano; depois, os blocos
// do dia Padrão da fase (30 min), cortados no Mínimo (10) e estendidos no Turbo (60). Domingo e o 7º dia são leves:
// o Mínimo e, fora do tempo, a revisão da semana, a gravação do mês e a missão de cultura.
const LK = {
  pron: { n: 'Vídeo de pronúncia', url: 'https://www.youtube.com/watch?v=FlaJ12tmtu4' },
  lazy0: { n: 'Lazy Chinese, Complete Beginner', yt: 'Lazy Chinese complete beginner' },
  lazy1: { n: 'Lazy Chinese, Beginner', yt: 'Lazy Chinese beginner' },
  lazyp: { n: 'Lazy Chinese no Podcasts', url: 'https://podcasts.apple.com/podcast/id1610476816' },
  cay: { n: 'Chinese Around You no Podcasts', url: 'https://podcasts.apple.com/us/podcast/id1803751955' },
  tpd: { n: 'Tone Pair Drills', url: 'https://challenges.hackingchinese.com/resources/stories/164-mandarin-chinese-tone-pair-drills-sinosplice' },
  du: { n: 'Du Chinese', url: 'https://www.duchinese.net' },
  annie: { n: 'Story Learning Chinese with Annie', yt: 'Story Learning Chinese with Annie' },
  mc: { n: 'Mandarin Corner', yt: 'Mandarin Corner' },
  dashu: { n: 'Dashu Mandarin', yt: 'Dashu Mandarin' },
};
const P = (met, min, nome, lista, mat = []) => ({ met, min, nome, lista, mat });
export const SEMANA1 = [
  [P('pron', 20, 'Pronúncia: introdução e tons', ['Escolha o horário fixo e o gatilho: "depois do café, abro o Painel"', 'Instale o Pleco (dicionário) e o Pinyin Trainer. O Anki é opcional: os flashcards estão aqui no app', 'Vídeo de pronúncia: a introdução e os tons, repetindo em voz alta', 'Repita "ma" nos 4 tons, devagar: mā, má, mǎ, mà'], [LK.pron]),
    P('audio', 10, 'Escuta', ['Lazy Chinese, Complete Beginner, só para acostumar o ouvido. Entender pouco é normal'], [LK.lazy0, LK.lazyp])],
  [P('pron', 20, 'Pronúncia: iniciais e finais', ['Vídeo: finais simples e as iniciais difíceis', 'As 3 posições da língua, no espelho: j q x, zh ch sh r, z c s', 'Aspiração com uma folha de papel na frente da boca: bà e pà, dà e tà, gē e kē. Ela só mexe no segundo de cada par'], [LK.pron]),
    P('audio', 10, 'Escuta', ['Lazy Chinese, Complete Beginner: repita baixinho o que conseguir'], [LK.lazy0, LK.lazyp])],
  [P('pron', 20, 'Pronúncia: finais e tons', ['Vídeo: finais compostas e nasais (-n e -ng, sem virar "pã")', 'Leia em voz alta 20 sílabas da tabela de pinyin do Pleco', 'Diga o tom de 20 palavras ditas por várias vozes (Pinyin Trainer)'], [LK.pron]),
    P('audio', 10, 'Escuta', ['Lazy Chinese, Complete Beginner'], [LK.lazy0, LK.lazyp])],
  [P('pron', 15, 'Pares de tons', ['As 20 combinações de pares de tons, ouvindo e repetindo', 'Sandhi: 3º com 3º vira 2º e 3º (nǐ hǎo soa ní hǎo); 不 vira bú antes do 4º tom; 一 muda conforme o tom seguinte'], [LK.tpd]),
    P('audio', 15, 'Ouvir e repetir', ['Primeira lição do Speaking & Listening Kickstarter (Mandarin Blueprint, grátis): ouça, pause, repita em voz alta'])],
  [P('novos', 10, 'Primeiros caracteres', ['10 caracteres, cada um com uma imagem mental que junte forma, som e tom: 人 口 大 小 中 不 一 二 三 我', 'Cada um vira um flashcard aqui no app (ou no Anki)']),
    P('audio', 10, 'Ouvir e repetir', ['Lição 2 do Speaking & Listening Kickstarter']),
    P('pron', 10, 'Tons', ['1º tom alto e reto, mais alto do que parece natural', 'Pares de tons'], [LK.tpd])],
  [P('anki', 5, 'Revisões', ['Os 10 caracteres de ontem, em voz alta']),
    P('novos', 10, 'Palavras novas', ['Mais 10, com imagem mental e frase de exemplo']),
    P('fala', 5, 'Gravação do "antes"', ['Grave você lendo 10 sílabas e 3 frases e guarde: é o seu ponto de partida']),
    P('pron', 10, 'Tons', ['Pergunta com 吗 sem subir a voz no fim: 你好吗？', 'Pares de tons'], [LK.tpd])],
  [P('anki', 10, 'Revisões', ['Todas as vencidas, lendo em voz alta']),
    P('pron', 10, 'Tons', ['Pares de tons e o tom de palavras ditas por várias vozes'], [LK.tpd]),
    P('audio', 10, 'Escuta', ['Lazy Chinese, Complete Beginner'], [LK.lazy0, LK.lazyp])],
];
const REV = (txt = 'Todas as vencidas, lendo cada frase em voz alta') => P('anki', 10, 'Revisões', [txt, 'Diga o som e o significado em voz alta antes de virar o cartão']);
const MINIMO = [P('anki', 5, 'Revisões', ['Só as vencidas. Sem palavras novas hoje, se faltar tempo']), P('audio', 5, 'Uma frase em voz alta', ['Uma frase do áudio de hoje, 5 vezes, junto com o áudio'])];
function padrao(F, desde, turbo) {
  const tons = desde < 42;
  if (F.n === 1) return [
    REV(),
    P('novos', 10, 'Palavras novas', [`A cota da fase: ${F.cota} por dia`, 'Cada uma com imagem mental (componentes, som e tom) e frase de exemplo']),
    P('audio', tons ? 5 : 10, tons ? 'Frases em voz alta' : 'Frases e shadowing', ['As frases de exemplo de hoje junto com o áudio, imitando tom e ritmo, 5 vezes cada', ...(tons ? [] : ['Depois, shadowing com um episódio da fase'])], tons ? [] : [LK.lazy1]),
    ...(tons ? [P('pron', 5, 'Tons', ['Pares de tons e o tom de palavras ditas por várias vozes. Até a 6ª semana'], [LK.tpd])] : []),
    { ...P('leitura', 10, 'Leitura', ['Uma história do Du Chinese (Newbie): leia, ouça, leia em voz alta'], [LK.du]), extra: !turbo },
    ...(turbo ? [P('video', 20, 'Escuta extra', ['Um episódio de Lazy Chinese Beginner ou Chinese Around You, duas vezes'], [LK.lazy1, LK.cay])] : []),
  ];
  if (F.n === 2) return [
    REV(),
    P('novos', 5, 'Palavras novas', [`A cota da fase: ${F.cota} por dia, com imagem mental e frase`]),
    P('audio', 5, 'Shadowing', ['As 10 a 20 frases da semana, falando junto com o áudio']),
    P('leitura', 5, 'Uma história graduada', ['Du Chinese (Elementary): leia, ouça, leia em voz alta'], [LK.du]),
    turbo ? P('fala', 15, 'Conversa', ['IA por voz, troca de idioma ou professor. Use o roteiro da fase 2 do plano']) : P('fala', 5, 'Saída', ['1 a 3 frases suas sobre o dia, gravadas; ou 5 min com a IA por voz']),
    ...(turbo ? [P('video', 20, 'Série com as 3 passadas', ['Um episódio: legenda em português, depois só em chinês, depois sem legenda'], [LK.annie])] : []),
  ];
  if (F.n === 3) return [
    REV('Revisões e as frases mineradas, em voz alta'),
    P('leitura', 10, 'Leitura', ["Mandarin Companion 2, Chinese Breeze 4 ou The Chairman's Bao"], [LK.du]),
    P('audio', 5, 'Shadowing', ['Um trecho de 1 min do Mandarin Corner, até sair junto'], [LK.mc]),
    turbo ? P('fala', 15, 'Conversa', ['Professor, troca de idioma ou IA por voz']) : P('fala', 5, 'Saída', ['Conte o dia em 1 minuto, gravado']),
    ...(turbo ? [P('video', 20, 'Input nativo', ['Mandarin Corner com legenda em chinês, ou um episódio de série'], [LK.mc])] : []),
  ];
  return [
    REV('Revisões, em voz alta'),
    P('video', 10, 'Input nativo', ['Podcast, drama ou vídeo nativo, sem legenda em português'], [LK.dashu]),
    P('audio', 5, 'Shadowing', ['Um trecho de 1 min, até sair junto']),
    turbo ? P('fala', 15, 'Conversa', ['Professor ou troca de idioma']) : P('fala', 5, 'Saída', ['Conte o dia em 1 minuto, gravado']),
    ...(turbo ? [P('leitura', 20, 'Leitura', ['Um capítulo de livro graduado ou do romance da fase'])] : []),
  ];
}
// Dia leve: domingo, ou o 7º dia da semana de pronúncia.
export const diaLeve = (hoje, desde) => dia0(hoje).getDay() === 0 || desde === 6;
// tam: 'min' | 'pad' | 'turbo'. R: resumo(). Cada passo: { met, min, nome, lista, mat, extra? }.
export function sessao(R, tam, hoje) {
  const F = R.fase, leve = diaLeve(hoje, R.desde);
  let passos;
  if (F.n === 0) {
    const dia = SEMANA1[Math.min(Math.max(R.desde, 0), 6)];
    passos = tam === 'min' ? dia.slice(0, 2).map((p) => ({ ...p, min: 5 })) : tam === 'turbo' ? dia.map((p) => ({ ...p, min: p.min * 2 })) : dia;
  } else passos = tam === 'min' ? MINIMO : padrao(F, R.desde, tam === 'turbo');
  const total = passos.reduce((a, p) => a + (p.extra ? 0 : p.min), 0);
  return { tam, leve, passos, total };
}
