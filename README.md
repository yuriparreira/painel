# Painel

App pessoal (PWA): um painel diário em que você é o personagem principal, com saúde e treinos, dinheiro e tarefas.

**Abrir:** https://yuriparreira.github.io/painel/

No iPhone, abra no Safari e use Compartilhar → Adicionar à Tela de Início para usar como app instalado, inclusive offline.

## O que está aqui

Desde a versão 0.5.0 o app não tem nenhum dado de exemplo. Cada número vem de três lugares:

- **Dinheiro:** Open Finance pelo Supabase (depois do login) ou o arquivo `painel-dados.json` carregado à mão.
- **Saúde:** plano de treino, fichas, plano alimentar, medidas e exames, lidos do Supabase pela função `saude_painel()`.
- **O que você registra no app:** check-in de sono e peso, treinos, refeições, tarefas, gastos e contas pagas. Fica no aparelho e, depois do login, também na nuvem (Supabase), igual no celular e no computador.
- **Apple Health e agenda do iPhone:** pelo atalho “Painel Sync” do app Atalhos, que manda sono, passos, peso, VFC, frequência de repouso, energia ativa, minutos de exercício e os eventos do Calendário (iCloud e Google) para a função `atalho` do Supabase.

XP, Chama, atributos, conquistas e o chefe do mês começam do zero e são calculados só com esses registros. Sem dados, cada tela diz de onde eles vêm e qual é o próximo passo.

| Área | Telas |
| --- | --- |
| Hoje | check-in, missões do dia (Corpo, Combustível e Missão), linha do dia, resumo do dinheiro e da semana |
| Saúde | abas Resumo, Treino, Dieta, Medidas e Exames: energia pelo sono, treino com cronômetro de descanso, treinos seus e base de exercícios, plano de treino; dieta do dia com o que você comeu de verdade, plano alimentar editável ou pronto e banco de alimentos (tabela TACO e Open Food Facts); peso, medidas e exames |
| Dinheiro | quanto pode gastar, contas a pagar, cartões e faturas, patrimônio, sincronização |
| Agenda | Top 3 do dia, caixa de entrada com texto livre, próximos 7 dias |
| Ficha | nível, XP, atributos, missões da semana, conquistas, chefe do mês, ajustes |

Ainda não existem: lembretes automáticos e a leitura dos treinos do Apple Health (o app Atalhos não lê treinos). Ajustes mostra o estado de cada integração.

Ao abrir a 0.5.0 pela primeira vez, o aparelho zera o que a demonstração antiga tinha deixado (XP, Chama, histórico, peso e sono de exemplo) e mantém tema, contas marcadas como pagas, gastos anotados e tarefas próprias.

## Estrutura

```
index.html            casca do app, barra de abas e botão Registrar
app.js                telas, rotas, gamificação e interações
data.js               regras fixas do jogo e leitura dos dados (painel-financas/1 e painel-saude/1)
sync.js               login por código no e-mail (Supabase Auth) e leitura do banco
nuvem.js              seus registros na nuvem: junta o estado do celular e do computador
app.css               tokens de cor (claro e escuro) e componentes
icons.js              ícones de traço em SVG
alimentos.js          busca de alimentos (TACO no aparelho, Open Food Facts pela internet) e conta de calorias e macros
dieta.js              planos de dieta: modelos prontos (TACO), cópia do plano do Supabase e conferência dos planos seus
b3.js                 lê o relatório mensal da B3 (Excel) no próprio aparelho, sem biblioteca
mandarim.js           estudo de mandarim: fases, métodos, Anki, sequência e marcos (só lógica)
pagar.js              contas a pagar lançadas no app: uma vez, parceladas ou todo mês (vencimentos e parcelas)
taco.js               Tabela Brasileira de Composição de Alimentos (TACO, 4ª ed., NEPA/UNICAMP), 597 alimentos por 100 g
sw.js                 service worker: funciona offline após a primeira visita
manifest.webmanifest  instalação como PWA
icons/                ícones do app
supabase/             banco e funções: Open Finance e saúde (só estrutura, nenhum dado)
```

Sem build e sem dependências: JavaScript puro em módulos ES. Para rodar localmente, sirva a pasta com qualquer servidor estático, por exemplo `python3 -m http.server 8080`, e abra http://localhost:8080.

## Privacidade

O repositório é público para usar o GitHub Pages grátis, então **nenhum dado pessoal real entra aqui**: nada de extratos, valores, exames, endereços de agenda, segredos ou tokens. A única chave aqui é a publicável do Supabase, em `sync.js`: ela é feita para ficar no navegador, e quem protege os dados é o RLS do banco, que só deixa a conta dona ler. Os dados de verdade ficam no banco do Supabase, que só a conta dona lê, e na cópia do próprio aparelho. O token do atalho do iPhone também nunca entra aqui: ele aparece só no app, uma vez.

### Proteções no navegador (0.10.1)

- **Política de conteúdo (CSP)** no `index.html`: o navegador só roda scripts deste site (nada inline, nada de `eval`) e só conversa com o Supabase do Painel e o Open Food Facts. Se um texto de fora conseguisse virar código, ele não teria para onde mandar os dados. Um serviço novo precisa entrar no `connect-src`.
- **Sem referrer**: links para fora (YouTube) não levam o endereço do Painel.
- **Não abre em moldura** de outro site (clickjacking); o GitHub Pages não deixa mandar o cabeçalho `frame-ancestors`, então o `app.js` confere.
- **Sair de todos os aparelhos** (Dinheiro › Sincronizar): para celular perdido. Encerra as sessões da conta no Supabase; um aparelho que já tinha um token de acesso o usa até ele vencer (no máximo uma hora).
- Todo texto que vem de fora (banco, saúde, agenda, Open Food Facts, o que você digita) passa por `esc()` antes de virar HTML.

## Sincronização com o Open Finance

A pasta `supabase/` tem só a estrutura do banco e as funções; nenhum dado real.

- `migrations/`: tabelas `fin_*`, RLS em que só o dono lê, e a categorização dos lançamentos feita no próprio banco. As regras pessoais de categoria ficam só na tabela `fin_rules` do banco, nunca aqui.
- `functions/pluggy-sync`: busca contas, lançamentos, faturas e investimentos de cada conexão do Meu Pluggy. Roda todo dia pelo agendamento, pelo webhook e à mão.
- `functions/pluggy-webhook`: recebe os avisos da Pluggy e dispara a sincronização da conexão.
- `cron.example.sql`: modelo do agendamento diário, para rodar no SQL Editor com os valores reais.

### Categorias, plano de contas e lançamentos à mão (0.8.0)

- `migrations/20261106220000_reclassificar.sql`: plano de contas em `fin_plano` (nome "Grupo: detalhe", tipo, e as categorias do sistema que não mudam), lançamentos feitos à mão em `fin_manuais` (dinheiro vivo, conta fora do Open Finance), que entram na view `fin_lancamentos` com id `m<número>`, e as funções do dono: `fin_recategorizar`, `fin_parecidos`, `fin_regra_criar`, `fin_regra_apagar`, `fin_manual_salvar`, `fin_manual_apagar`, `fin_categoria_salvar` (criar, renomear, juntar, mudar o tipo) e `fin_categoria_apagar`. O `fin_painel()` passa a mandar o id de cada lançamento, o plano e as regras pessoais.
- No app: Dinheiro → Lançamentos (busca, filtros, tocar para trocar a categoria, só este ou também os parecidos, que vira regra no banco; + para lançar à mão) e Dinheiro → Plano de contas. O Gasto rápido usa as categorias do plano; em dinheiro, vira lançamento à mão no Supabase. Um Pix que o banco não soube classificar fica com a categoria do gasto rápido ligado a ele.
- Ícones (0.8.2), `migrations/20261107120000_categoria_icones.sql`: coluna `fin_plano.icone` (nome de um ícone do `icons.js`), sugerido pelo nome da categoria em `private.fin_icone_sugerido` (as que já existem e as novas), `fin_categoria_icone(nome, icone)` para trocar e o `fin_painel()` mandando `ic` em cada categoria. Renomear leva o ícone junto. No app, o ícone aparece nas barras de Dinheiro, nos lançamentos, no plano de contas (tocar na categoria para escolher outro) e no Gasto rápido; sem ícone próprio, vale o do grupo.

### Login no app

Em Dinheiro → Sincronizar, o dono entra com um código de 6 dígitos que chega no e-mail (Supabase Auth, sem senha). Depois disso o app chama a função `fin_painel()`, que monta numa chamada só o mesmo formato do arquivo `painel-dados.json`: contas, cartões, faturas e lançamentos do Open Finance, mais a foto manual (`fin_snapshots`) com o que não vem por lá. A última leitura fica no aparelho para abrir sem internet.

- Na primeira vez, `fin_reivindicar()` torna dona a conta cujo e-mail está em `private.fin_config` (gravado direto no banco, nunca aqui), e só enquanto não há dono. Só vale o login pelo código do e-mail: senha, provedor externo ou sessão anônima não reivindicam.
- Outra conta consegue entrar, mas não lê nada: o banco responde `nao_e_dono`.
- No painel do Supabase: em Authentication → Email Templates, os modelos **Magic Link** e **Confirm signup** precisam mostrar `{{ .Token }}`. O melhor é mostrar só o código, sem o link: o link e o código são o mesmo código, e abrir o link no navegador (fora do app instalado no iPhone) gasta o código. Sem SMTP próprio o Supabase não deixa mudar os modelos e o e-mail traz só o link: aí o login é pelo link, aberto no mesmo navegador em que o e-mail foi pedido, com o endereço do app no Site URL e em Redirect URLs (URL Configuration). No iPhone, o app da tela inicial não recebe o link; para ele, só com SMTP próprio e o código.
- Fatura paga: `fin_painel()` procura o pagamento com o valor da fatura, de 12 dias antes a 20 dias depois do vencimento, e manda a data em `pagoEm`. O débito na conta e o crédito no cartão do mesmo pagamento contam como um só. Cada pagamento quita uma fatura só e cada fatura fica com um pagamento só: da mais antiga para a mais nova, cada uma escolhe o de valor mais parecido e data mais perto do vencimento.
- Conta marcada como paga à mão: sai do saldo até o banco mostrar o pagamento, ou seja, até o extrato trazer um débito do mesmo valor ou até todos os bancos atualizarem (`atualizadoEm`, a atualização do próprio Pluggy) depois da marcação e do vencimento. O débito precisa ser de depois da marcação (desde o dia anterior) e não pode já estar ligado a outra conta. A marcação vale para aquela conta e aquele mês. Gasto registrado à mão sai da lista quando o extrato traz um lançamento novo do mesmo valor e do mesmo meio (cartão no cartão, Pix na conta; dinheiro nunca), que ainda não estava lá quando o gasto foi registrado e não foi ligado a outro gasto, ou quando os bancos atualizam depois dele.
- Sair sobe para a nuvem o que falta, apaga a sessão e a cópia dos dados do aparelho e depois encerra a sessão no Supabase; uma leitura ou renovação em andamento é descartada. Entre abas, a renovação do token é feita por uma de cada vez.
- Service worker: a página e os arquivos saem só da versão instalada, sem troca um a um. A versão nova chega inteira (o app oferece recarregar). Todo deploy precisa subir o `VERSION` de `sw.js`.

Os segredos (`PLUGGY_CLIENT_ID`, `PLUGGY_CLIENT_SECRET`, `PLUGGY_ITEM_IDS`, `PLUGGY_WEBHOOK_TOKEN`) ficam em Edge Functions → Secrets no Supabase.

## Treinos seus e base de exercícios

- No Treino, ao lado de A, B, C e Cardio, **Outros** abre os treinos seus: montar o treino de hoje buscando os exercícios, guardar para repetir, ou criar um treino fora do A, B e C. Contam como treino de força na semana.
- Cada exercício tem o botão de trocar: busca um substituto na base (só hoje ou sempre naquela ficha), com as mesmas séries. A carga fica guardada por exercício, então trocar, tirar ou reordenar não perde nada.
- **Editar a ficha** muda a sua versão de A, B ou C do bloco (tirar, pôr, trocar, reordenar, séries e repetições). A ficha no Supabase não muda, e dá para voltar à original.
- **Saúde → Exercícios** é a base: os exercícios das fichas, os dos seus treinos, os criados por você e os que já têm carga, com a última carga, o recorde estimado e o histórico dia a dia (400 dias).
- O catálogo (`catalogo.js`) traz cerca de 250 exercícios de musculação com os nomes usados nas academias do Brasil, em 14 grupos (peito, costas, ombros, bíceps, tríceps, antebraço, quadríceps, posteriores, glúteos, panturrilha, abdômen e core, lombar, corpo inteiro e mobilidade). Na busca, os seus vêm primeiro.
- “Ver como faz” abre a busca de vídeos do exercício no YouTube. O app não guarda vídeos nem GIFs.
- Tudo isso fica no mapa `lastSets` do estado, com chaves que começam com `~` (ou `exercício@dia` no histórico), para a cópia 0.6.0 do app, se ainda estiver aberta em outro aparelho, manter essas chaves na nuvem em vez de apagá-las.
- **+ Série** (0.9.1) acrescenta uma série só hoje a um exercício (até 8), e **Tirar** desfaz, apagando o que foi marcado nela. Fica no mapa do dia `sets` com a chave `~n:sessão-posição`. Ao concluir, todas as séries feitas entram no histórico e no recorde, mas a próxima sugestão de carga (progressão dupla) olha só as séries da ficha. Mudar a ordem da ficha, tirar um exercício ou voltar à original leva junto a série a mais, a troca e as séries marcadas de hoje.

## Dieta: sugerido x realizado (0.9.0)

- Em **Saúde → Dieta**, cada refeição do plano mostra o sugerido. O ✓ marca que você seguiu o plano; tocar na refeição abre o registro do que comeu de verdade: a porção do plano em vezes (½, 1, 1,5) e/ou alimentos com a quantidade em gramas. O total da refeição aparece contra o plano.
- **Comi fora do plano** cria uma refeição avulsa (lanche, jantar fora) com nome, hora e alimentos.
- Proteína, calorias, carboidrato e gordura do dia somam o que foi registrado; a missão Combustível marca sozinha quando a proteína chega a 90% da meta. O total do dia fica no registro do dia (`dias`, campo `n` = [kcal, P, C, G]) e aparece nos últimos 7 dias.
- Alimentos: a **tabela TACO** (`taco.js`, 597 alimentos, valores por 100 g) funciona sem internet; **produtos de marca** vêm do [Open Food Facts](https://world.openfoodfacts.org) (base aberta, ODbL) pelo nome ou código de barras, só quando você toca em Buscar (o limite deles é de 10 buscas por minuto). Dá para criar um alimento com os valores do rótulo. Os 60 alimentos usados por último ficam como recentes, nos dois aparelhos.
- No estado: o mapa do dia `meals` guarda `true` (seguiu o plano) ou `{ f: [itens] }`; refeições fora do plano têm chave `x~…`; os recentes ficam em `lastSets` com chave `~a:fonte`. Uma cópia antiga do app só vê a refeição como marcada.
- Fonte da TACO: NEPA/UNICAMP, Tabela Brasileira de Composição de Alimentos, 4ª edição revisada e ampliada, 2011 (CSV de github.com/raulfdm/taco-api).

## Saúde em abas, plano alimentar e banco de alimentos (0.10.0)

- **Saúde** tem abas no topo: **Resumo** (energia, treino e dieta de hoje, peso, Apple Health, sono), **Treino** (hoje, próximo treino de força, plano de treino, base de exercícios, histórico), **Dieta**, **Medidas** (peso e medidas do corpo) e **Exames**. Trocar de aba não empilha o voltar.
- **Dieta** tem três partes: **Hoje** (o registro do dia, como antes), **Plano** e **Alimentos**.
- **Plano**: mostra o plano em uso por tipo de dia (treino, descanso, refeed), com as metas. O plano do Supabase não muda pelo app: **Editar** cria uma cópia sua com as mesmas refeições (o que já foi marcado hoje continua valendo). Num plano seu dá para mudar nome, hora, os dias e os alimentos de cada refeição, adicionar e apagar refeições, e as metas (calorias por tipo de dia e proteína; o Combustível conta com 90% da proteína). **Trocar plano** volta ao do Supabase, escolhe outro seu, abre os **planos prontos** ou monta um do zero. Ao trocar, o que já foi registrado hoje numa refeição que não existe no plano novo vira refeição fora do plano, com os mesmos valores.
- **Planos prontos** (`dieta.js`): Equilibrado, Ganho de massa, Definição e Low carb moderado, montados com alimentos da TACO (e whey pela média dos rótulos) e ajustados à meta de calorias escolhida. São modelos gerais, não prescrição.
- **Alimentos**: busca em tudo (refeições prontas, meus alimentos, recentes, TACO e, ao tocar, Open Food Facts), a TACO por grupo, e cada alimento abre com os valores e as ações: registrar hoje numa refeição, salvar em meus alimentos, editar ou apagar um seu, tirar dos recentes. **Meus alimentos** ficam (não saem com os 60 recentes). **Refeições prontas** guardam uma refeição que você repete; entram inteiras com um toque na busca de alimentos. Uma refeição registrada vira pronta em **Guardar como refeição pronta**.
- Sem migração: tudo fica no estado do app (lastSets, chave a chave na nuvem): `~d:<id>` plano seu, `~d@` o plano em uso, `~m:<slug>` alimento seu, `~r:<id>` refeição pronta. A 0.9.3 ignora essas chaves e continua com o plano do Supabase.

## Revisão para o celular (0.9.1)

Comparando com apps de finanças (Nubank, Mobills, Organizze), de dieta (MyFitnessPal, Yazio, Lose It) e de treino (Strong, Hevy):

- **Lançamentos** agrupados por dia, como no extrato do banco: “Hoje”, “Ontem” ou o dia da semana em cima, com o total que saiu no dia inteiro; a página não parte um dia, as linhas não repetem a data e as entradas aparecem em verde. “Hoje” é o dia do banco (do calendário), também entre meia-noite e 3 h, quando o dia do app ainda não virou.
- **Dieta**: o resumo do dia mostra quanto resta da meta de calorias (ou quanto passou, em amarelo), a meta, o comido, quantas refeições do plano já foram, e barras de proteína, carboidrato e gordura. A refeição inteira, com o lápis, abre o registro; **Pronto** volta para a Dieta sem deixar a refeição no “voltar”; uma refeição fora do plano sem nenhum alimento não aparece na lista nem conta (fica como rascunho até o primeiro alimento), e nada a apaga sozinho, porque o outro aparelho ou outra aba pode estar preenchendo essa refeição e a exclusão iria para a nuvem. Cada aba fica com a refeição que abriu, também ao recarregar. Sem meta de calorias para o tipo de dia, o resumo mostra só o que foi comido.
- **Hoje**: a missão Combustível mostra a proteína já comida, o que falta para contar e as calorias do dia.
- Treino: **+ Série** (acima).
- Ajustes de tela: os números dos KPIs cabem em telas de 320 px, links no meio do texto com área de toque maior, “Falta 1 item” no singular.

## Saúde no Supabase

- `migrations/20261104200000_saude.sql`: tabelas `saude_*` (perfil com metas e plano de treino, fichas, refeições, diário, medidas, exames, treinos e histórico), com o mesmo RLS do dinheiro: só a conta dona lê, e nada grava pelo navegador (só direto no banco ou pelas funções).
- `migrations/20261104201000_saude_painel.sql`: `saude_painel()`, que monta numa chamada só o formato `painel-saude/1` das telas de Saúde. Roda com as permissões de quem chama, então o RLS continua valendo.
- Os dados foram copiados uma vez para essas tabelas, direto no banco. Medidas e exames novos ainda não entram pelo app.

## Seus registros na nuvem

- `migrations/20261104220000_nuvem.sql`: `painel_estado`, um documento só com tudo o que você registra no app, e as funções `estado_ler(p_rev)` e `estado_salvar(p_doc, p_base, p_aparelho)`. Só a conta dona lê, e grava só por `estado_salvar`. Gravar manda a versão em que o aparelho se baseou; se outra chegou antes, a função devolve a da nuvem e o aparelho junta as duas. As versões anteriores ficam em `private.painel_estado_hist` (uma por hora nos últimos 3 dias, uma por dia até 60 dias).
- `nuvem.js` junta entrada por entrada: ganha a mudança mais nova, com exceções (primeiro dia, dia atual, recordes, histórico e registro do dia). O XP é a soma das parcelas de cada aparelho, e o que é do dia (check-in, missões, séries) não passa para o dia seguinte: se só um aparelho tinha o dia que ficou para trás, o app fecha esse dia (histórico, noite boa, registro) ao juntar, e a Chama é refeita a partir do histórico juntado. Um aparelho que passa mais de 58 dias sem ver a nuvem descarta o que já tinha subido para a nuvem (senão o que foi apagado no outro aparelho voltaria) e junta só o que ainda não tinha subido. Tema, rascunhos, cronômetro e filtros ficam em cada aparelho.
- Com a nuvem, a virada do dia espera a leitura dela (até 4 s): o outro aparelho pode já ter virado. O dia só vira para frente. Ao sair da tela, o envio sai na hora, mesmo com uma leitura em andamento. Sair da conta sobe o que falta e apaga do aparelho a cópia dos registros; entrar de novo traz tudo de volta.

## Atalho do iPhone (Apple Health e agenda)

- `migrations/20261104221000_atalho.sql`: o token do atalho (só o SHA-256 dele, em `private.atalho_token`), as amostras do Apple Health (`private.saude_amostra`), a agenda (`agenda_eventos`), o registro de chamadas (`atalho_log`) e as funções `atalho_novo_token()` e `atalho_receber()`. O sono de cada noite sai das amostras: a fonte com estágios vence, e conta o tempo dormindo (essencial, profundo, REM), não o tempo na cama.
- `migrations/20261104222000_saude_painel_agenda.sql`: `saude_painel()` passa a mandar a agenda (de ontem até 15 dias) e quando o atalho mandou cada parte.
- `functions/atalho`: recebe o atalho (sem JWT do Supabase: confere o token no cabeçalho `x-painel-token` ou `Authorization: Bearer`), entende datas e números do iPhone em português e responde uma linha que o atalho mostra numa notificação, começando com OK, AVISO ou ERRO. A resposta mostra só valores que vieram na própria chamada; do banco vêm só as contagens. Sem token válido nada é gravado; com ele, uma chamada que não deu para ler anota só o motivo em `atalho_log` (90 dias). `ATALHO_BRUTO=1` nos segredos guarda também o corpo cru por 14 dias, para ajustar a leitura.
- O token é gerado em Sincronizar → Atalho do iPhone e aparece uma vez só. Gerar outro desliga o anterior. Quem tem o token consegue mandar dados de saúde e trocar a agenda que veio do atalho, nada mais.

## Gastos por mês iguais ao Extrato (0.11.1)

- Os gastos por mês são somados no app a partir dos lançamentos, pela data de cada um, como no Extrato: a compra no cartão entra no mês em que foi feita, não no mês em que a fatura vence. Mês que ainda não chegou (parcela com data futura) não aparece. Só despesas e dívidas contam; pagamento de fatura e transferências ficam de fora, para a compra não contar duas vezes. Sem o tipo nos lançamentos (arquivo antigo), vale o `gastosPorMes` do arquivo.
- Tocar num grupo abre o Extrato daquele mês, só com os gastos do grupo, e mostra o total, que é o mesmo do cartão de gastos.
- Extrato › **Repetidos**: lançamentos com o mesmo dia, valor, descrição e conta, para achar o que o banco mandou duas vezes.

## Dinheiro em abas e contas a pagar como num ERP (0.11.0)

- **Abas no topo**, como na Saúde: Resumo, Contas, Cartões, Extrato e Patrimônio. O ícone de link no canto leva ao Open Finance; Plano de contas e arquivo ficam no Resumo, em Mais.
- **Contas a pagar**: lista por vencimento (dia, dia da semana, status) ou calendário; total, pago e atrasado do mês; filtros A pagar, Atrasadas e Pagas. Meses que vêm (até 12): as contas fixas previstas com o valor de agora, a parcela do financiamento com o número dela e a fatura do mês que vem estimada pelo que o cartão já tem. Meses que passaram: só as contas lançadas aqui.
- **Conta a pagar lançada à mão** (`pagar.js`): uma vez, parcelada (2 a 360, valor da parcela ou total) ou todo mês, com forma de pagamento e categoria. Fica nos seus registros (`lastSets`, chave `~c:<id>`, vai para a nuvem com o login); nada muda no Supabase. Parcela não paga de um mês anterior aparece como atrasada no mês de agora. Marcada como paga, sai do saldo até o extrato mostrar o débito do mesmo valor, como as contas fixas. No cartão, entra na fatura e não soma de novo.
- **Gastos por mês**: abre no mês atual, que aparece como "até hoje" (desde a 0.15.2; antes abria no último mês fechado); se o mês atual ainda não tem gasto, abre no mais recente que tem. Os outros meses ficam nos chips; total, média dos 6 meses anteriores e cada grupo contra a média dele. Tocar num grupo abre o Extrato do mesmo mês.
- **Livre para gastar**: saldo das contas − contas não pagas até o fim do mês (fixas, faturas de todos os cartões, financiamento, lançadas aqui e atrasadas) − a fatura do cartão principal se vence até o fim do mês. Gasto à vista anotado sai do saldo; no cartão, aumenta a fatura. Fora do número, mas à vista: o que vence nos 10 dias depois do fim do mês ("logo depois").
- **Relatório da B3 no app** (`b3.js`): Patrimônio › Importar relatório da B3. Use o relatório mensal em Excel da Área do Investidor (Relatórios › Mensal). O arquivo é lido no aparelho e não vai para servidor nenhum; o app lê as abas "Posição" (ações, ETFs, fundos, Tesouro Direto, renda fixa) e "Proventos Recebidos", mostra o total por tipo e pede o mês (vem do nome do arquivo). Ao salvar, fica nos seus registros (`lastSets`, chave `~b3:AAAA-MM`, vai para a nuvem com o login) e os investimentos do patrimônio passam a vir dele, se o mês for igual ou mais novo que o da foto manual. Ver as posições e Apagar ficam no cartão; sem relatório, vale a foto manual.

## Contas fixas pelo app (0.9.3)

- Dinheiro → Contas a pagar: tocar numa conta fixa mostra **Editar** (nome, valor, dia do vencimento, forma de pagamento, valor fixo ou que muda todo mês, e a categoria do extrato que a quita, ou nenhuma) e **Não devo mais**, que tira a conta da lista. **Nova conta fixa** cadastra outra. A fatura do cartão continua vindo só do Open Finance, e a parcela de um financiamento sai da lista no mês seguinte ao da última parcela.
- Conta nova com o dia do vencimento já passado começa no mês que vem (dá para trocar para este mês). Até lá, ela fica em "Começam no mês que vem", fora das contas e do livre para gastar, e já pode ser editada ou tirada. Conta nova deste mês só fica paga por um débito do dia em que foi criada em diante (`criada`): o pagamento de uma conta tirada não a quita.
- Uma categoria do extrato quita uma conta só: a que já quita outra aparece sem poder escolher, e também a que quitou outra conta neste mês antes de ela ser editada (fica livre no mês que vem). O Plano de contas não apaga a categoria de uma conta e não junta duas categorias de contas diferentes; renomear leva a categoria junto.
- Editar uma conta no meio do mês não desfaz o pagamento que já saiu: o banco guarda os campos de antes de cada edição do mês (`antes`) e o app ainda acha o pagamento deste mês por eles. Uma conta marcada como paga à mão continua paga depois de editada, e a marcação de uma conta tirada continua saindo do saldo até o extrato mostrar o pagamento (um débito do mês na categoria dela também vale).
- Conta no cartão marcada como paga não sai do saldo do banco: entra na fatura. Conta paga por Pix e depois trocada para o cartão continua fora do saldo.
- Conta com `flex` ou sem valor não aparece no app e não prende categoria. O dia e o mês das contas viram às 3 h no horário de Brasília, no app e no banco.
- `migrations/20261119120000_contas_fixas.sql`: `fin_conta_salvar` e `fin_conta_apagar`, só para o dono, mudam a lista `contasFixas` da foto manual mais nova (`fin_snapshots`, kind `manual`), que o `fin_painel()` já junta às faturas. O app manda a conta como a viu: se outro aparelho mudou a conta nesse meio-tempo, o banco recusa e o app lê de novo. Um gatilho faz toda foto manual nova herdar a lista da foto anterior, com uma trava para não perder uma gravação do app feita ao mesmo tempo; para trocar a lista por SQL, use as funções ou um update depois do insert. Também troca `fin_categoria_apagar` e `fin_categoria_salvar`.
- Sem a migração, o app mostra os botões, e salvar avisa que falta colar o comando no SQL Editor.

## Teclado nas folhas (0.9.2)

- Folha que abre já com o cursor num campo (Adicionar exercício, Trocar exercício, Gasto rápido, Lançar à mão, nomes) aparece no lugar, sem subir de fora da tela. No iPhone, focar um campo que ainda estava abaixo da tela fazia o sistema rolar o app inteiro para mostrá-lo enquanto o teclado subia: a página e a barra de descanso apareciam por cima da folha e a folha pulava de posição.
- O contêiner do app nunca fica rolado (se o sistema rolar, volta para o topo) e a folha acompanha o teclado com uma transição curta, uma atualização por quadro.

- **Aprendizado e Mandarim** (`mandarim.js`, 0.12.0): aba Aprender (6ª aba; tela Aprendizado com um cartão por tema, pronta para outros temas na lista TEMAS) e a tela Mandarim em `#/aprendizado/mandarim` (também no cartão do Hoje e no Registrar). Minutos por método (Anki, palavras novas, ouvir e repetir, leitura, vídeo, fala, pronúncia) com dia Mínimo 10, Padrão 30 e Turbo 60 min de foco (XP uma vez por nível); a escuta nas brechas (academia, caminho) soma horas, mas não conta no nível, na sequência nem na divisão, revisões e palavras novas do Anki com a cota da fase, fase pelas palavras (500, 1.000, 2.000), barras de palavras, horas e fase, últimos 14 dias com a regra de nunca falhar dois seguidos, divisão dos métodos em 7 dias contra o alvo da fase, marcos (HSK e horas) com o ritmo até o próximo, "Para avançar" (palavras, horas e o teste das duas escutas), materiais da fase, gravação do mês e missão de cultura da semana com a próxima festa chinesa. Fica nos seus registros (`lastSets`: `~zc` ajustes, `~zh:AAAA-MM-DD` dia, `~zg:AAAA-MM` gravação e `~zk:AAAA-MM-DD` missão da semana, pela segunda-feira, ambas `{f, xp}` para o XP valer uma vez só) e vai para a nuvem com o login.

## Computador e lembretes por push (0.13.0)

- **Computador (1040 px ou mais)**: o app ocupa a tela, sem a moldura de celular. A lateral é a navegação (a barra de abas e o botão flutuante somem); **Registrar** fica no topo dela, e só a seção aberta mostra as subtelas, recuadas e sem ícone embaixo da linha dela (que não muda de lugar). O conteúdo fica numa coluna de leitura de 760 px; Hoje, Saúde e Dinheiro abrem em duas colunas a partir de 1280 px (`cols()` no app.js, `.cols` no app.css; no celular o invólucro não muda nada). As folhas viram um painel de 600 px no meio, os avisos ficam no canto de cima e as abas do topo não esticam.
- **Lembrete do Mandarim**: às 21h de Brasília, se o dia ainda não teve os 10 min de foco (a escuta nas brechas não conta), um push chega nos aparelhos inscritos; com o dia anterior em branco, o texto lembra a regra de nunca falhar dois dias. Nada com o Modo Pausa ou antes de começar o Mandarim. Ajustes → Notificações → **Ativar lembretes** pede a permissão (no iPhone, só com o Painel aberto pelo ícone da Tela de Início, iOS 16.4+), inscreve o aparelho com a chave pública do banco e guarda a inscrição; **Testar agora** pede à função um push de verdade. O app renova a inscrição uma vez por dia.
- `migrations/20261205120000_push.sql`: `push_inscricao` (até 10 aparelhos; 404/410 apaga, 5 falhas seguidas apagam), `push_salvar`/`push_apagar`/`push_chave` só para o dono, `push_dados`/`push_vez`/`push_resultado` só para a chave de serviço, e `private.push_cfg` com as chaves VAPID e o token do agendamento (preenchidos à parte, fora do repositório). `functions/lembretes` (sem verificação de JWT: confere o token do agendamento ou o login do dono): `webpush.ts` cifra (RFC 8291) e assina (VAPID) só com WebCrypto, sem bibliotecas; `logica.ts` decide o aviso a partir do `painel_estado`. Agendamento em `cron.example.sql`.

## Estudar agora: a sessão guiada do Mandarim (0.14.0)

- **Estudar agora** (`#/aprendizado/mandarim/estudar`, no topo do Mandarim, no cartão do Hoje enquanto a sessão do dia não acaba e na lateral do computador): o plano monta os passos do dia em `sessao()` do `mandarim.js`. A semana de pronúncia segue "Os primeiros 7 dias" do plano, dia a dia; depois vêm os blocos do dia Padrão da fase (30 min: revisões, palavras novas, frases em voz alta, tons até a 6ª semana, leitura se sobrar tempo; nas fases 2 a 4 entram leitura graduada, shadowing e saída), cortados no Mínimo (10 min: revisões e uma frase em voz alta) e estendidos no Turbo (60 min: escuta extra, série com as 3 passadas, conversa). Domingo e o 7º dia são leves: o Mínimo e, fora do tempo, a revisão da semana, a gravação do mês e a missão de cultura.
- Cada passo diz o que fazer, abre o material fora do Painel (vídeo de pronúncia, Lazy Chinese e Chinese Around You no Podcasts, Tone Pair Drills, Du Chinese, buscas no YouTube) e tem cronômetro. Ao concluir, os minutos vão para o método do passo (com o XP do nível do dia) e o passo fica feito no dia (`ses` em `~zh:AAAA-MM-DD`, igual nos aparelhos). "Já fiz" conta o tempo planejado; um cronômetro esquecido conta no máximo 3 vezes o tempo do passo. Revisões e palavras novas do Anki se digitam no próprio passo.
- O cronômetro é só deste aparelho (`S.zs`, fora da nuvem) e conta pelo relógio: segue com o app fechado, para estudar no Anki ou no Podcasts e voltar para concluir. Bipe uma vez ao chegar no tempo do passo; tela acesa enquanto ele roda. Pular deixa o passo para o fim.
- No Mandarim, a escuta nas brechas fica à vista e os outros métodos vão para "Registrar à mão" (estudo fora da sessão), que continua aberto quando a tela se redesenha.

## Estudar dentro do app: flashcards, palavras do plano e treino de tons (0.15.0)

- **Palavras do plano** (`palavras.js`): as 500 palavras da fase 1 em 50 lições de 10, na ordem do plano (a 1ª lição são os caracteres do 5º dia da semana 1). Cada uma com pinyin (tom neutro sem acento, 一 e 不 com a mudança de tom já escrita), significado em português, frase de exemplo com pinyin e tradução. O pinyin foi conferido com o pypinyin; significados e frases foram escritos para o Painel. `#/aprendizado/mandarim/palavras` lista as lições com o estado de cada palavra; tocar fala a palavra.
- **Flashcards** (`#/aprendizado/mandarim/flashcards`, `cartoes.js`): repetição espaçada como no Anki, só com Errei e Acertei. Palavra nova entra aprendendo e é testada na mesma rodada (5 por vez, até a cota da fase: 10 por dia); acertou vai para amanhã, depois o intervalo vezes a facilidade (2,5 no começo, 0,2 a menos a cada erro depois de aprendida, mínimo 1,3; até 365 dias). "Já conhecia" manda a palavra para daqui a 30 dias. Campo de imagem mental (forma, som e tom), mostrado no verso. Pinyin com as cores dos tons do Pleco. No computador: espaço vira, 1 = Errei, 2 = Acertei.
- Cada palavra fica em `~zw:<palavra>` no lastSets (vai para a nuvem chave a chave). Cada revisão soma 1 em `rev` e cada palavra nova soma 1 em `nov` no dia do Mandarim (`~zh:`), os mesmos campos que antes se digitavam do Anki: as palavras que você sabe, a fase e a cota seguem funcionando. Quem usar o Anki ainda pode somar os números dele à mão.
- **Treino de tons** (`#/aprendizado/mandarim/tons`, `tons.js`): ouvir com a voz chinesa do aparelho (Web Speech, zh-CN; nada de cantonês) e escolher a resposta. Um tom (48 sílabas), pares de tons (as 20 combinações, com o 3 + 3 que soa 2 + 3) e aspiração (bà/pà, dā/tā, gē/kē, jī/qī, zì/cì, zhī/chī). Depois da resposta, a opção certa fica verde e a escolhida errada, vermelha. Acertos do dia em `~zt:AAAA-MM-DD`. Sem voz chinesa instalada, a tela ensina a instalar.
- A sessão guiada leva a eles: o passo de revisões e o de palavras novas abrem os flashcards; o de pronúncia abre o treino de tons. O cronômetro do passo segue enquanto você estuda nessas telas.
- **Áudio no iPhone (0.15.1)**: a fala só cancela o que ainda está tocando (no Safari, falar logo depois de cancelar às vezes some com a fala nova), fica guardada até tocar, solta a voz se o iPhone a deixou pausada e, se uma voz da lista der erro, tira essa voz do rodízio e fala de novo com a padrão do aparelho. No iPhone, o treino de tons e os flashcards lembram que o modo silencioso costuma deixar a voz do navegador muda.
