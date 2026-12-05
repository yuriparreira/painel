// Treino de tons: sílabas, pares de tons e aspiração, para ouvir com a voz chinesa do aparelho e escolher a resposta.
// Só caracteres e palavras comuns de leitura única (nada de 好/hào, 地/de, 长/zhǎng), para a voz não ler outro tom.
// Tom 5 = neutro. Nos pares 3 + 3 a fala muda o primeiro para 2 (sandhi): vale responder 3 + 3 ou 2 + 3.

// [caractere, pinyin, tom, significado]
export const SILABAS = [
  ['妈', 'mā', 1, 'mãe'], ['八', 'bā', 1, 'oito'], ['书', 'shū', 1, 'livro'], ['天', 'tiān', 1, 'céu, dia'], ['飞', 'fēi', 1, 'voar'], ['车', 'chē', 1, 'carro'],
  ['花', 'huā', 1, 'flor'], ['三', 'sān', 1, 'três'], ['杯', 'bēi', 1, 'copo'], ['吃', 'chī', 1, 'comer'], ['开', 'kāi', 1, 'abrir'], ['听', 'tīng', 1, 'ouvir'],
  ['麻', 'má', 2, 'cânhamo'], ['来', 'lái', 2, 'vir'], ['学', 'xué', 2, 'estudar'], ['人', 'rén', 2, 'pessoa'], ['茶', 'chá', 2, 'chá'], ['钱', 'qián', 2, 'dinheiro'],
  ['年', 'nián', 2, 'ano'], ['白', 'bái', 2, 'branco'], ['鱼', 'yú', 2, 'peixe'], ['门', 'mén', 2, 'porta'], ['十', 'shí', 2, 'dez'], ['牛', 'niú', 2, 'boi'],
  ['马', 'mǎ', 3, 'cavalo'], ['我', 'wǒ', 3, 'eu'], ['你', 'nǐ', 3, 'você'], ['水', 'shuǐ', 3, 'água'], ['米', 'mǐ', 3, 'arroz (cru)'], ['狗', 'gǒu', 3, 'cachorro'],
  ['手', 'shǒu', 3, 'mão'], ['走', 'zǒu', 3, 'andar'], ['写', 'xiě', 3, 'escrever'], ['买', 'mǎi', 3, 'comprar'], ['九', 'jiǔ', 3, 'nove'], ['五', 'wǔ', 3, 'cinco'],
  ['骂', 'mà', 4, 'xingar'], ['爸', 'bà', 4, 'pai'], ['去', 'qù', 4, 'ir'], ['是', 'shì', 4, 'ser'], ['大', 'dà', 4, 'grande'], ['四', 'sì', 4, 'quatro'],
  ['六', 'liù', 4, 'seis'], ['饭', 'fàn', 4, 'refeição'], ['看', 'kàn', 4, 'olhar'], ['字', 'zì', 4, 'caractere'], ['爱', 'ài', 4, 'amar'], ['卖', 'mài', 4, 'vender'],
];

// [palavra, pinyin, 'tom-tom', significado]: os 20 pares (4 × 4 e cada tom seguido de neutro), 4 palavras cada.
export const PARES = [
  ['飞机', 'fēijī', '1-1', 'avião'], ['今天', 'jīntiān', '1-1', 'hoje'], ['咖啡', 'kāfēi', '1-1', 'café'], ['星期', 'xīngqī', '1-1', 'semana'],
  ['中国', 'Zhōngguó', '1-2', 'China'], ['欢迎', 'huānyíng', '1-2', 'bem-vindo'], ['今年', 'jīnnián', '1-2', 'este ano'], ['公园', 'gōngyuán', '1-2', 'parque'],
  ['黑板', 'hēibǎn', '1-3', 'quadro-negro'], ['铅笔', 'qiānbǐ', '1-3', 'lápis'], ['身体', 'shēntǐ', '1-3', 'corpo'], ['开始', 'kāishǐ', '1-3', 'começar'],
  ['音乐', 'yīnyuè', '1-4', 'música'], ['商店', 'shāngdiàn', '1-4', 'loja'], ['工作', 'gōngzuò', '1-4', 'trabalho'], ['车站', 'chēzhàn', '1-4', 'estação'],
  ['妈妈', 'māma', '1-5', 'mãe'], ['东西', 'dōngxi', '1-5', 'coisa'], ['桌子', 'zhuōzi', '1-5', 'mesa'], ['先生', 'xiānsheng', '1-5', 'senhor'],
  ['明天', 'míngtiān', '2-1', 'amanhã'], ['房间', 'fángjiān', '2-1', 'quarto'], ['毛巾', 'máojīn', '2-1', 'toalha'], ['时间', 'shíjiān', '2-1', 'tempo'],
  ['学习', 'xuéxí', '2-2', 'estudar'], ['银行', 'yínháng', '2-2', 'banco'], ['同学', 'tóngxué', '2-2', 'colega de classe'], ['人民', 'rénmín', '2-2', 'povo'],
  ['游泳', 'yóuyǒng', '2-3', 'nadar'], ['苹果', 'píngguǒ', '2-3', 'maçã'], ['牛奶', 'niúnǎi', '2-3', 'leite'], ['词典', 'cídiǎn', '2-3', 'dicionário'],
  ['学校', 'xuéxiào', '2-4', 'escola'], ['同事', 'tóngshì', '2-4', 'colega de trabalho'], ['节日', 'jiérì', '2-4', 'feriado, festa'], ['白菜', 'báicài', '2-4', 'acelga chinesa'],
  ['朋友', 'péngyou', '2-5', 'amigo'], ['孩子', 'háizi', '2-5', 'criança'], ['爷爷', 'yéye', '2-5', 'avô (paterno)'], ['名字', 'míngzi', '2-5', 'nome'],
  ['老师', 'lǎoshī', '3-1', 'professor'], ['北京', 'Běijīng', '3-1', 'Pequim'], ['首都', 'shǒudū', '3-1', 'capital'], ['雨衣', 'yǔyī', '3-1', 'capa de chuva'],
  ['美国', 'Měiguó', '3-2', 'Estados Unidos'], ['旅游', 'lǚyóu', '3-2', 'viajar'], ['小学', 'xiǎoxué', '3-2', 'escola primária'], ['女儿', "nǚ'ér", '3-2', 'filha'],
  ['你好', 'nǐ hǎo', '3-3', 'olá'], ['水果', 'shuǐguǒ', '3-3', 'fruta'], ['可以', 'kěyǐ', '3-3', 'poder'], ['雨伞', 'yǔsǎn', '3-3', 'guarda-chuva'],
  ['考试', 'kǎoshì', '3-4', 'prova'], ['晚饭', 'wǎnfàn', '3-4', 'jantar'], ['米饭', 'mǐfàn', '3-4', 'arroz'], ['礼物', 'lǐwù', '3-4', 'presente'],
  ['姐姐', 'jiějie', '3-5', 'irmã mais velha'], ['椅子', 'yǐzi', '3-5', 'cadeira'], ['耳朵', 'ěrduo', '3-5', 'orelha'], ['我们', 'wǒmen', '3-5', 'nós'],
  ['汽车', 'qìchē', '4-1', 'carro'], ['面包', 'miànbāo', '4-1', 'pão'], ['上班', 'shàngbān', '4-1', 'ir trabalhar'], ['唱歌', 'chànggē', '4-1', 'cantar'],
  ['问题', 'wèntí', '4-2', 'pergunta, problema'], ['大学', 'dàxué', '4-2', 'universidade'], ['去年', 'qùnián', '4-2', 'ano passado'], ['练习', 'liànxí', '4-2', 'praticar'],
  ['电脑', 'diànnǎo', '4-3', 'computador'], ['汉语', 'Hànyǔ', '4-3', 'língua chinesa'], ['下雨', 'xiàyǔ', '4-3', 'chover'], ['报纸', 'bàozhǐ', '4-3', 'jornal'],
  ['再见', 'zàijiàn', '4-4', 'tchau'], ['电视', 'diànshì', '4-4', 'televisão'], ['现在', 'xiànzài', '4-4', 'agora'], ['饭店', 'fàndiàn', '4-4', 'restaurante, hotel'],
  ['爸爸', 'bàba', '4-5', 'pai'], ['谢谢', 'xièxie', '4-5', 'obrigado'], ['弟弟', 'dìdi', '4-5', 'irmão mais novo'], ['妹妹', 'mèimei', '4-5', 'irmã mais nova'],
];

// Aspiração, o erro mais comum de quem fala português: o par só muda o sopro (o tom é o mesmo).
// [[caractere, pinyin, significado] sem sopro, [..] com sopro]
export const ASPIRA = [
  [['爸', 'bà', 'pai'], ['怕', 'pà', 'ter medo']],
  [['搭', 'dā', 'montar, pegar carona'], ['他', 'tā', 'ele']],
  [['哥', 'gē', 'irmão mais velho'], ['科', 'kē', 'matéria, ramo']],
  [['鸡', 'jī', 'galinha'], ['七', 'qī', 'sete']],
  [['字', 'zì', 'caractere'], ['次', 'cì', 'vez']],
  [['知', 'zhī', 'saber'], ['吃', 'chī', 'comer']],
];

export const MODOS = [
  { id: 'um', nome: 'Um tom', dica: 'Ouça a sílaba e escolha o tom' },
  { id: 'par', nome: 'Pares', dica: 'Ouça a palavra e escolha os dois tons' },
  { id: 'asp', nome: 'Aspiração', dica: 'Ouça e escolha: com sopro ou sem' },
];
export const TOM_NOME = { 1: '1º, alto e reto', 2: '2º, sobe', 3: '3º, desce e sobe', 4: '4º, cai', 5: 'neutro, curto' };

// Sorteio sem repetir e sem depender de Math.random nos testes (rnd injetável).
function embaralha(L, rnd) { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Uma rodada de n itens: { txt (o que a voz lê), certo (resposta), aceita (respostas aceitas), py, sig, extra }.
export function rodada(modo, n = 10, rnd = Math.random) {
  if (modo === 'par') {
    // Um de cada par de tons antes de repetir combinação.
    const por = new Map(); for (const p of embaralha(PARES, rnd)) if (!por.has(p[2])) por.set(p[2], p);
    return embaralha([...por.values()], rnd).slice(0, n).map(([h, py, t, sig]) => ({ txt: h, h, py, sig, certo: t, aceita: t === '3-3' ? ['3-3', '2-3'] : [t], extra: t === '3-3' ? 'Escrito 3 + 3, soa 2 + 3: o primeiro 3º tom sobe (sandhi).' : '' }));
  }
  if (modo === 'asp') {
    return embaralha(ASPIRA.flatMap(([a, b]) => [[a, b, 0], [a, b, 1]]), rnd).slice(0, n).map(([a, b, k]) => {
      const it = k ? b : a;
      return { txt: it[0], h: it[0], py: it[1], sig: it[2], certo: it[1], aceita: [it[1]], opc: [a[1], b[1]], extra: `${a[1]} sem sopro, ${b[1]} com sopro: a folha de papel na frente da boca só mexe no segundo.` };
    });
  }
  // Um tom: o mesmo número de cada tom.
  const porTom = [1, 2, 3, 4].map((t) => embaralha(SILABAS.filter((s) => s[2] === t), rnd));
  const out = []; for (let i = 0; out.length < n; i++) { const s = porTom[i % 4][Math.floor(i / 4) % porTom[i % 4].length]; out.push(s); }
  return embaralha(out, rnd).map(([h, py, t, sig]) => ({ txt: h, h, py, sig, certo: String(t), aceita: [String(t)], extra: '' }));
}
export const acertou = (item, resp) => item.aceita.includes(resp);
