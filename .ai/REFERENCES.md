# Referências e inspirações

Fontes usadas em regras e telas. Ao usar uma fonte nova, registre aqui. O repositório é público: não inclua links de conversas privadas.

## Regulamentos

- **WRC Rules 2025**: presets de mesa, com os links em `centerpiece/logica/configMesa.ts`. É a edição que o app usa.
- **EMA Riichi Rules 2016**: preset de mesa.
- **WRC Rules 2022** (9.1.1 e 11.2.1) e **Riichi Rulebook 2025 v1.1** (3.3.7): quem responde pelo yakuman no pao e como o pagamento é dividido. Texto do app escrito do zero.
- **MCR (EMA)**: pontos de mesa 4, 2, 1, 0 no torneio, ainda a conferir no regulamento.

- **EMA e WRC, WO e atraso**: −30 por sessão perdida e −1 por minuto de atraso, como citados no brief, ainda a conferir nos regulamentos. O +10 por presente é regra da casa.
- **Divisão 50/30/20**: padrão comum de premiação em torneios com 3 premiados.

## Sorteio

- **Miller, Barr, Kavanagh, Valkov e Purchase, "Breakout Group Allocation Schedules and the Social Golfer Problem with Adjacent Group Sizes"**, Symmetry, 2020: inspiração da busca local em várias rodadas (`buscaLocal.ts`). Só a ideia do método, sem dados.
- **Lester, "Scheduling Reach Mahjong Tournaments Using Pseudoboolean Constraints"**, SAT 2021: o problema de mesas com ventos equilibrados no Riichi. Só a formulação, sem dados.
- **Quadrados latinos ortogonais e desenhos transversais**: matemática pública por trás de `gradeSemRepeticao` (k mesas, k sem fator 2 nem 3).

- **Shuffle do Spotify**: inspiração do "aleatório mitigado", aleatório com regras para espalhar repetições, porque o aleatório puro parece viciado.
- **Planos afins de ordem 3 e 4**: matemática pública por trás de 9 jogadores em 4 rodadas e 16 em 5 sem repetição.

## Estratégia

- **Riichi Book I, de Daina Chiba, 1ª edição brasileira** ([GitHub da edição](https://github.com/pvlira/Riichi-Book-PTBR), [original em inglês](https://github.com/dainachiba/RiichiBooks)): indicado no Guia de bolso (seção Riichi Book BR) e na página Para estudar mais do Aprender, depois do último quiz. A capa, com o selo do GitHub, é o link para a edição. No Aprender, o QR vai impresso na capa. No Guia de bolso não há QR, só a capa (pedido do usuário em 28/11/2026). A licença é CC BY-NC 3.0, então a capa só aparece com os créditos da página de rosto (autor, tradução e diagramação) e sem uso comercial. Se o app passar a ter anúncio ou cobrança, rever o uso da capa. O texto do livro não foi copiado para o app.

## Aprender a jogar e Guia de bolso (revisão 7.13.0)

- **Regra geral**: arquivos que o usuário traz para o projeto (PDFs, fotos, planilhas, guias de outros grupos) são inspiração. Todo texto do app é escrito do zero, com a voz do app. Regras do jogo são fatos e podem ser explicadas, sempre com frase própria. Nenhuma frase, exemplo de mão, quiz, layout, foto ou ilustração dessas fontes entra no app, e por isso elas não ganham crédito na tela.
- **Guia de bolso "Mahjong" do Cerrado Mahjong Club** (Isabella Oliveira, CC BY-NC-ND 4.0): lido só como inspiração. Ajudou a escolher assuntos que faltavam (a mesa pronta, mão aberta e fechada, os yakus mais comuns) e a ordem de ensinar. Nenhum texto, foto ou ilustração dele foi usado, inclusive as ilustrações da Irasutoya que ele traz.
- **Manual do Feljong** (Fel Barros, Samba Estudios): lido só como inspiração geral. Nada do que é próprio dele entra no app: os níveis numerados e a "graduação", as piadas do texto, a pontuação simplificada (han fixo por vitória, tabela própria, bônus em porcentagem), a liberação de yakus por nível, a comparação com jogos de cartas e o vocabulário de cartas.

## Interface

- **Apple Human Interface Guidelines**: base do DESIGN.md.

## MCR

- **Guia do Mahjong Chinês (MCR) do Cerrado Mahjong Club**: base dos 81 fan, do Guia de bolso e do Tutorial, pelo texto enviado pelo usuário (o PDF não está no repositório).
- **Fontes secundárias do Tutorial MCR** (Wikipédia em chinês, Geekdaxue e um rascunho da Wikipédia em inglês): regra por regra em [REFERENCIAS-MCR.md](REFERENCIAS-MCR.md).

## Revisão de iPad e PC

- [Human Interface Guidelines da Apple](https://developer.apple.com/design/human-interface-guidelines), páginas Layout, Accessibility, Designing for iPadOS e Designing for macOS: ação principal à vista, alvos de 44px no toque e 28px no mouse, mais conteúdo e menos rolagem em tela grande.
- Riichi Wiki, yakuman local Nanboku sensou (American Civil War): inspirou o Aniversário do Cerrado, com a data e a região formadas pelas pedras.
- Tela de entrada dividida (ilustração com bolinhas de página à esquerda e cartão com o formulário num painel colorido à direita), mostrada pelo usuário em 26/11/2026: inspirou a prévia do Compartilhar a mão com o celular deitado. Aproveitado: a divisão em duas metades, o painel de cor do app e as ações num cartão com nome escrito. Substituída em 26/11/2026 pela imagem com o trilho fino de ícones, a pedido do usuário.

## Perfil

- **Troféus do Xbox e do PlayStation** (lembrados pelo usuário em 03/12/2026): a ideia de conquistas com níveis Bronze, Prata e Ouro, uma Platina por ganhar todas e uma lista de uns 50 por jogo. Aproveitado só o formato (níveis, Platina, quantidade e o aviso "Conquista desbloqueada"). Nomes, ícones e textos são do app.

- **Logo do CMC** (enviado pelo usuário em 03/12/2026, que tem permissão para usá-lo): virou uma das fotos do Perfil, recortado em círculo em `public/avatares/cmc.png`.

- **Clube do Tarô de Lord of the Mysteries** (pedido do usuário em 03/12/2026): os 22 arcanos maiores como fotos do Perfil. Aproveitados os nomes clássicos das cartas e, das cartas da animação mostradas pelo usuário, só o estilo geral: art nouveau, moldura dourada, numeral no alto e tons de joia. O desenho é próprio, sem personagens nem a arte da série: cada carta tem um emblema do arcano (chapéu de bobo, lemniscata, balança, torre com raio e outros).

- **Símbolos de causas** (pedido do usuário em 03/12/2026): a bandeira arco-íris de seis faixas, o quebra-cabeça colorido do autismo (pedido do usuário, no lugar do infinito em arco-íris da primeira versão), o Símbolo Internacional de Acesso para pessoa com deficiência (cadeira de rodas branca no fundo azul, pedido do usuário), o punho erguido preto no fundo amarelo de Vidas Negras Importam (o fundo preto sumia no tema escuro) e o símbolo de Vênus com o punho de Girl Power. O punho e a cadeira de rodas são os ícones hand-fist e wheelchair do Font Awesome Free (CC BY 4.0).

- **Tela de perfil de um app de mahjong online** (capturas mostradas pelo usuário em 03/12/2026, sem dados de quem aparece nelas): inspiração para o Perfil (ver ROADMAP). Aproveitado só como lista de ideias de informação (conquistas por nível, mão em destaque, estilo de jogo, tendência de colocação, estatísticas por tipo de partida e yaku conquistados). Nada de arte, layout, nomes de selos ou textos copiados.

## Quiz

- **Telas de outro app de aprendizado de Riichi** (capturas mostradas pelo usuário em 10/12/2026): inspiração da pegada do Quiz. Aproveitadas as ideias de um cartão de progresso com Continuar no início, uma lição curta antes das perguntas (resumo, pontos-chave e mão de exemplo), a barra fina de progresso na rodada e as opções em cartões com letra. O visual, os textos das lições e as mãos de exemplo são do app, escritos do zero.

## Analisador de descarte

- **Ferramentas de eficiência (tenhou 牌理 e simuladores de descarte)**: formato da tabela Todos os descartes (descarte, pedras úteis, total) e da explicação em texto ao tocar numa linha. Nada copiado, só a ideia de apresentação. O botão Conferir no tenhou só abre `tenhou.net/2/?q=<mão em MPSZ>` numa aba nova, depois de avisar: nada do tenhou roda no app.
- **Riichi Book 1, caps. 2, 3, 5 e 6** (mesma edição): método dos cinco blocos (desempate e motivo do descarte), Sanshoku e Ittsu como alvos e o desempate pela eficiência, julgamento de riichi ou dama, ranque de segurança (genbutsu, suji, kabe, honras) e quando atacar ou desistir contra riichi. As mãos dos exemplos e exercícios viraram casos de teste. Ficaram de fora o cap. 4 (a calculadora já pontua), o 7 (chi e pon, pede saber a pedra oferecida) e o 8 (depende do placar).
- **Riichi Book 1, cap. 1** (Daina Chiba, edição brasileira, CC BY-NC 3.0, já creditado no app): ideia do n-shanten perfeito, da hierarquia ryanmen > kanchan > penchan e de dividir as mãos em tenpai, 1-shanten, 2-shanten e 3-shanten ou mais. Os textos e as mãos de exemplo do app foram escritos do zero. Mãos do livro aparecem só nos testes, para conferir a conta.
- **Riichi Book 1, caps. 1.3, 1.4, 3 e 4** (mesma edição, 10/12/2026): blocos complexos (ryankan, mais um, nobetan, nakabukure, sequência com salto, aryanmen e sanmenchan), a ideia de que o ryanmen aceita o dobro do kanchan e do penchan (base da aceitação pesada) e o valor que a mão já mostra (dora, Tanyao, Yakuhai, Honitsu). As explicações de cada bloco no app foram escritas do zero, sem frase do livro. O exemplo do ryankan (cap. 1.3.1, soltar o 5m e guardar o 2p) virou caso de teste.

## Treino

- **Shanten Training do mjlab** (mjlab.app/en/training/shanten, mostrado pelo usuário em 03/12/2026): a ideia do treino sem fim, em que cada resposta traz outra mão em vez de uma sessão com fim, e dos ajustes de pedras (Normal, No Honor e Two Suit, que viraram Todas, Sem honras e Só man e pin). Do Simples do mjlab, que já mostra mão de um naipe só com várias esperas, veio a mistura sem escolha de dificuldade e a opção Um naipe só (03/12/2026). Ficaram de fora o modo contra o tempo e o placar dos jogadores. Nada de layout, textos ou mãos copiados.

## Acessibilidade

- **eMAG Conteudista, "Módulo 2, Web Acessível"** (Enap, novembro de 2016): curso que serviu de roteiro para as 12 regras fixas de `ACESSIBILIDADE.md`. Ele ensina a WCAG 2.0. Onde está mais antigo, vale a WCAG 2.2 AA. Regras reescritas com as palavras do app, nada copiado.
- **WCAG 2.2 nível AA** e **ABNT NBR 17225:2025**: contraste, alvo de toque, foco, nomes e títulos.
- **axe-core** (MPL-2.0): conferência automática em `npm run test:a11y`. É dependência só de desenvolvimento e não entra no app publicado.
