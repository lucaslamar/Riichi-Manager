# Roadmap e ideias

Ideias discutidas e ainda não implementadas. Ao implementar, mova a regra para BUSINESS ou DESIGN e apague daqui.

## Brief do Torneio de 21/11/2026: próximas fases

- Fases concluídas.
- Fora por enquanto: PDF com QR (o app não gera PDF) e link do QR direto para o torneio (precisa de backend).

## Aguardando decisão

- **Apostas, próximos passos (pedido do usuário em 18/12/2026):** o acerto de contas entrou na 8.20.0, em Riichi Coin. Faltam dois prompts, nesta ordem: (2) limite de yakuman por mão (1x, 2x ou sem limite, padrão sem limite, só nas partidas, com aviso no resultado quando cortou a mão) e (3) filtro do Ranking por partidas com e sem aposta, o cartão "Com aposta × Sem aposta" do jogador, o saldo em Riichi Coin do jogador e um selo de aposta no Histórico.
  - Pedidos do usuário em 18/12/2026 para o passo (3): filtro de apostas também no funil do Histórico (Com aposta · Sem aposta). No cartão de cada jogador do Ranking, quanto apostou e o saldo de ganhos e perdas. No filtro "Com aposta" do Ranking, saber quem é o 1º colocado só nas partidas apostadas. Na tela do jogador, ganhos e perdas em dinheiro somando as apostas e a premiação de torneio (que já tem valor e moeda guardados). Antes de fazer: confirmar com o usuário o que é "quanto apostou" (total que pagou, ou número de partidas apostadas) e se a inscrição do torneio entra como perda.

- **Três jogadores no Treino de Pontos (decisão do usuário em 03/12/2026):** o Calcular pontos é só de 4 jogadores por enquanto. Sanma muda o pagamento do tsumo e tira o 2 a 8 de man.

- **Quiz em outros idiomas e no MCR (passo 08, 08/12/2026):** o banco do Quiz só existe em pt-BR, e os outros idiomas usam o mesmo arquivo. As perguntas do Tutorial continuam no conteúdo do livro nos 7 idiomas (Riichi e MCR), sem aparecer, como base de um `quiz-riichi.json` traduzido e de um banco do MCR. No modo Chinês o cartão Quiz fica "Em breve" (decisão do usuário em 08/12/2026).

- **XP que falta (spec gamificacao.md Goals 3 e 5):** a linha de rank e XP na tela Estatísticas fica para quando houver estatísticas do aprendizado. O Treinador de descarte da spec não existe no app. A repetição de acerto do Quiz (2 XP, até 50 por dia) entrou no passo 09, e o Revisar erros (5 XP) no passo 10.
- **Perfil no estilo dos apps de mahjong online (ideia do usuário em 03/12/2026, sem prazo):** além de nome, rank e barra de XP, o Perfil poderia ter: contagem de conquistas por nível (feita em 03/12/2026, com Bronze, Prata, Ouro e Platina), uma mão em destaque escolhida pela pessoa (com as pedras e o patamar, como Sanbaiman), estilo de jogo em radar (ataque, defesa, velocidade e sorte), selos de destaque, gráfico da colocação nas últimas partidas (10, com + e −), vitórias por Riichi, mão aberta e Dama, colocação em barras nas últimas 100 partidas, detalhes por Tonpuusen e Hanchan (colocações, negativado, partidas, pontos e colocação médios, maior sequência de renchan, turnos médios, taxas de vitória, tsumo, deal-in, chamada e riichi) e a contagem de cada yaku conquistado (os 5 mais frequentes e os patamares já estão no cartão "Como costuma vencer" de cada jogador do Ranking, desde 07/12/2026). Quase tudo depende de dados que ainda não existem por pessoa: as Mãos salvas e Seu jogo (passos 26 e 27) e as partidas do jogador marcado como Você (`riichi-manager-eu`), que já alimentam o `EstatisticasJogador`. Antes de fazer, decidir com o usuário o que vem das partidas registradas e o que vem das mãos salvas, e reaproveitar o `EstatisticasJogador` em vez de criar outra tela de números.
- **Estatísticas pessoais do Ranking no Perfil (ideia do usuário em 03/12/2026, sem prazo):** as estatísticas do jogador marcado como Você no Ranking (as da `PaginaJogador`, escopo `geral` do `EstatisticasJogador`) também aparecem no Perfil. O mesmo componente, sem tela nova de números. Falta decidir o que o Perfil mostra quando ninguém foi marcado como Você (por exemplo, um convite para escolher o seu jogador no Ranking).
- **Conquistas que dependem do Quiz, do Treino e do Desafio (spec gamificacao.md Goal 6):** "Primeiro Tenpai", "Leitor de esperas", "Sem furiten", "7 dias seguidos" e as outras da spec entram com os passos que criam essas telas, em `CONQUISTAS`. Hoje existem as do Tutorial, do rank, das partidas, dos Yaku, do Eclipse, do MCR e da foto da mão (54, decisões do usuário em 03/12/2026). Qualquer parte do app pode ter conquistas (usuário em 03/12/2026): o Quiz e as telas do Treino (eficiência, contar shanten e os outros modos) quando forem feitas, e também o Torneio e as outras telas que já existem, até o Sorteador de Ventos. O total pode passar das 50 se cada uma fizer sentido. Propor as de cada parte ao usuário antes de fazer. Ideias para o Quiz, ainda sem aprovação (passo 09, 08/12/2026): passar em todos os níveis de um capítulo, 3 estrelas num nível, 3 estrelas em todos os níveis de um capítulo, passar em todos os Testes Gerais e 100 respostas certas no Quiz. Entrando conquistas novas, rever as contagens por nível e a Platina.
- **Treino, o que falta depois da 8.8.0 (os 6 modos prontos):** propor ao usuário as conquistas do Treino (por exemplo, primeiro acerto, 10 seguidas e "Leitor de esperas" com 100 esperas certas, da spec) antes de criar. Elas e a taxa de acerto por modo no Perfil e nas Estatísticas pedem os contadores por modo da `riichi-treino-v1`, que ainda não existe (entra no arquivo de progresso junto). Um modo contra o tempo (como o Timed do mjlab: tempo curto por mão e um erro termina) ficou de fora por enquanto. Confirmar com o usuário se o Treino entra no modo Chinês (hoje fica "Em breve" lá, porque o shanten do MCR tem formas próprias).
- **Desafio do dia, a confirmar com o usuário (passo 21):** escolhas que a spec não fazia: o cronômetro segue correndo durante a correção, fechar no meio continua o mesmo dia depois e o bônus da sequência entra ao terminar o dia. As conquistas do desafio ("7 dias seguidos" da spec) esperam aprovação. O "Desafiar amigo" da correção entrou no passo 23.
- **Desafio Amigo, a confirmar com o usuário (passo 23):** escolhas que a spec deixava em aberto: Calcular pontos e as batidas do Desafio do dia não viram link (precisariam levar vento, dora e vitória no hash), o XP de 10 vale só com acerto inteiro, o botão aparece também na tentativa oficial do Desafio do dia e o cartão do Aprender só explica onde fica o botão. A conquista "Embaixador" (5 desafios mandados, spec Goal 5) espera aprovação.
- **Mãos salvas, depois (passo 26):** salvar mãos do MCR (com fan no lugar de han e fu), abrir uma mão salva de volta na calculadora e mostrar as pedras em ordem quando a mão foi montada fora de ordem. A confirmar com o usuário: a folha vem em Estudo na calculadora solta e em Partida real quando a calculadora foi aberta por uma partida.
- **Seu jogo, a confirmar com o usuário (passo 27):** as conquistas da spec para as mãos salvas (Primeiro Mangan, Yakuman!, Colecionador com 10 Yaku diferentes e Mão de ouro com a maior mão) esperam aprovação. Escolhas que a spec deixava em aberto: o Yaku mais raro é o de mais han já feito (Yakuman primeiro) e, no empate, o que apareceu menos, o han médio não conta as mãos de Yakuman, e o Yaku novo vale uma vez para sempre.
- **Simulador, a confirmar com o usuário (passo 24):** escolhas que a spec deixava em aberto: o aviso de furiten só com a melhor linha em tenpai, o "Até tenpai" termina no primeiro tenpai, a partida real segue depois do tenpai até o tsumo ou a 18ª jogada, e o "Jogar esta mão" não aparece no Desafio do dia (o cronômetro corre). As opções do Simulador valem só enquanto a tela está aberta. Do passo 25: a mão aberta por código dá XP (as chaves pela semente impedem pagar duas vezes), a pergunta de cada turno trava a mão até responder, e o XP do Simulador usa o limite do acerto do Treino.
- **Perfis fantasma no Ranking (03/12/2026):** as mãos de outros jogadores escolhidas em "De quem é a mão?" ficam guardadas (até 100 por jogador, `riichi-perfis-fantasma-v1`), mas ainda não aparecem. Falta decidir com o usuário como entram nas estatísticas do Ranking (por exemplo, Yaku mais feitos e patamar médio na tela do jogador) e se vão no arquivo de progresso e no backup.
- **Conquistas de partida, ideias em aberto (03/12/2026):** perguntar os Yaku ao registrar ron e tsumo sem mão montada (o usuário preferiu, por ora, contar só a mão montada), uma conquista para cada Yakuman e XP por conquista.
- **Resto do Perfil (spec gamificacao.md Goal 2):** a taxa de acerto, os níveis e as estrelas do Quiz entraram no Resumo no passo 09. Descarte certo e "Ver estatísticas" voltam quando o Treino tiver as estatísticas. A sequência diária do Desafio do dia já conta no XP e aparece no histórico do resultado e no Ranking (passos 21 e 22). Falta a taxa de acerto por modo do Treino nas Estatísticas (Goal 6 da spec), que pede os contadores da `riichi-treino-v1`.

- **Melhor descarte, Guia de bolso no Aprender e "Já sei jogar" (entrevista de 17/12/2026, passos 29 a 33 do `PROMPTS.md`):** público de quem já sabe as regras. Mão do descarte em uma linha no celular deitado, tablet e desktop, com a compra separada (13 + compra), placar numa linha discreta, confirmação com "Descartar 5p", correção na própria mão, botão Dica (metade do XP), cartão do Guia de bolso no hub e teste de nivelamento. Base de UX: Apple HIG, nada copiado de outros apps ou guias, só inspiração. A confirmar com o usuário no teste: "Já sei jogar" abre todos os níveis do Quiz ou só os do 1º capítulo (o passo usa todos), refazer o teste depois de 24h em caso de reprovação, e a Dica fica fora do Desafio do dia (tentativa oficial, igual para todos).

- **Velocidade do analisador no celular:** no PC a primeira análise leva de 2 a 80 ms (pior caso: mão de um naipe só, como 1112345678999m). Num celular simples pode passar de 200 ms. Se travar na prática, levar a conta para um Web Worker.

- **Analisador, resto do Riichi Book 1:** cap. 7 (chi e pon: pede uma entrada nova com a pedra oferecida) e o que pede turno ou placar (insta-riichi por turno, Sul-4, genbutsu pós-riichi, uma chance cedo ou tarde, mangan garantido em 1-shanten contra riichi).
- **Analisador, leitura da mão, o que ficou de fora (10/12/2026):** forma boa em 2-shanten (a conta por compra ficou cara para o celular), caminho de Pinfu e de Sanshoku/Ittsu na leitura, nome para blocos dentro de pedaços maiores (hoje só o pedaço inteiro ganha nome) e levar a aceitação pesada ao Treino e ao Desafio (o usuário escolheu só a Calculadora por ora).

- **WO no Chinês:** sem valores definidos, por isso o botão não aparece. Conferir atraso e WO na WRC 2025 e na EMA (os números vieram do brief).

- **Chance de virar:** conferir com torneios reais se a porcentagem acerta (curva normal, jogos independentes) e confirmar o mínimo de 3 mesas.
- **Cenários de virada:** confirmar a linha da uma flutuante (hoje 2 acima do retorno) e os limites da projeção (3 a 100 jogos).
- **W.O. no meio da partida:** confirmar a ordem com dois ou mais W.O. e definir valores para o Chinês.
- **Salvar para continuar:** levar ao Chinês (hoje o rascunho dele já salva sozinho, sem rodada nem lista) e ao Finalizar mesa do torneio.

## UX e acessibilidade: opcionais aguardando aprovação (8.33.0)

- **Barra inferior fixa:** os mesmos itens sempre, sem trocar conforme a tela aberta.
- **Botões sem caixa alta:** "Iniciar mesa" no lugar de "INICIAR MESA".
- **Barra de ferramentas do iPad deitado:** ações da tela com nome, como no PC.
- **Barra do Ranking enxuta:** menos ícones, com o resto no ⋯.
- **Lixeira dos cards dentro do ⋯:** no Histórico e em Em andamento.
- **Nomes dos temas:** Escuro, Claro e Automático no lugar de Dark e Azul.
- **Título das seções da barra lateral no PC:** o contraste é 4,05:1 (o mínimo é 4,5:1) com o ajuste Contraste desligado. Corrigir muda as capturas travadas dos iPads deitados.
- **`viewport-fit=cover`:** testar num iPhone de verdade, com o app instalado, antes de ligar.
- **Texto a 200%:** fica no passo 41 de `specs/PROMPTS.md`. O app cobre até 150%.

## Gestão de mesas do clube (ideias do usuário em 21/12/2026)

Viraram os passos 34 a 38 (o 34 saiu na 8.21.0, o 35 e o 38 na 8.22.0) do `specs/PROMPTS.md`. Cada passo lista as decisões que o Claude Code confirma com o usuário antes de codar.

- **Staff para fechar mesa no torneio** (passo 36): lista de staff no torneio, sugerida quando faltam pessoas para fechar uma mesa ou no lugar do WO. Proposta: o resultado conta para os outros três, e o staff fica fora da classificação e do prêmio.
- **Registrar Sanma avulso**: a mesa de 3 do clube já registra (8.28.0). Fora do clube, o Registrar partida finalizada continua só de 4. Também ficaram de fora do registro de Sanma o W.O. no meio, o Salvar para continuar e a aposta.
- **Relógio estilo xadrez na mesa** (passo 37): reserva de tempo por jogador, com alguns segundos livres por vez. O timer por vez de hoje continua como padrão. Não confundir com o relógio LCD da rodada do torneio, que só tem a cara de relógio de xadrez. Proposta: só avisa quando a reserva acaba, sem penalidade.

## Sugestões do Claude aguardando aprovação (21/12/2026)

Passos com ⏸ no `specs/PROMPTS.md` (38 a 43). Nada disso entra sem o sim do usuário.

- Modo telão: as mesas da rodada em tela cheia para TV, projetor ou tablet (passo 39).
- Desfazer em vez de confirmar nas listas, como pede a Apple HIG para ações frequentes e reversíveis (passo 40).
- Auditoria de tamanho de texto (zoom de 200%) e contraste AA nos três temas (passo 41).
- Um executor de testes com resumo e um CI que só verifica os PRs, sem deploy (passo 42).
- Dividir BUSINESS e DESIGN por domínio para cada prompt ler menos contexto (passo 43).
- Sem passo ainda: dividir os maiores arquivos (`calculadoras/responsivo.css`, `RegistrarFinalizada`, `PaginaMesasTorneio`, `PlacarPartida`, `ConfigMesaSheet`) com os testes de captura do iPad como guarda, e um núcleo único para os relógios (`vez.ts`, `torneio/logica/relogio.ts` e o de xadrez).

## Premiação

- Controle de pagamento de parcelas por jogador.
- Inscritos da temporada que ainda não jogaram nenhum encontro: hoje a conta usa quem já esteve em algum.
- Escolher a moeda na tela (hoje é a do idioma ao ligar) e conferir moeda e divisão do modo Chinês com o clube.

## Clube

- Lembrar repetições entre dias diferentes (hoje só o mesmo dia).
- Sanma no clube, com mesas de 3. O sorteio compartilhado já aceita.

## Desktop

- Marcar no menu lateral o subitem aberto (hoje marca só Partida ou Ranking).
- Proposta aguardando aprovação: lista de presença em duas áreas no iPad deitado e PC (nomes de um lado, contagem e Sortear do outro).
- Han e Fu em monitor grande: o limite de 1360px de 29/11/2026 foi conferido só na Calculadora de Mão.
- Conferir num iPad de verdade (Safari, teclado do sistema, Split View).


## Modo Chinês

- Confirmar as regras do Tutorial marcadas em [REFERENCIAS-MCR.md](REFERENCIAS-MCR.md).
- Traduzir `tutorial.mcr.*` (hoje em português nos 7 idiomas).
- Decidir se os dados das mesas do MCR usam os dois lançamentos da regra chinesa (hoje um lançamento escolhe a parede, como no Riichi).
- Decidir se Corrigir também edita um resultado MCR jogado no Placar (hoje só abre a mesa finalizada).
- Decidir se o Placar troca as cadeiras entre as rodadas.
- Decidir se a calculadora mostra o An Gang com as 4 pedras viradas, como o Tutorial, ou só as pontas.
- Compartilhar a mão: abrir direto o editor dos Stories (`instagram-stories://`) só na versão React Native, pois precisa de Facebook App ID e não funciona bem na web. Preencher `SHARE_HANDLE` quando houver um @ ou site curto.
- Identificador de mão por foto (ideia discutida em 25/11/2026): reconhecer as pedras na foto da câmera do Compartilhar a mão. Padrão de foto proposto, já ensinado no ? da câmera: pedras deitadas na mesa, face para cima e todas viradas para o mesmo lado; foto de cima, celular deitado e paralelo à mesa; mão fechada, espaço, chamadas, espaço e a batida na ponta; Chi, Pon e Kan com a pedra chamada de lado (no kan adicionado, a 4ª ao lado, não empilhada) e kan fechado com as pontas viradas. Ron ou Tsumo, ventos, riichi e doras seguem sendo marcados no app. Na versão React Native, travar a câmera deitada.
