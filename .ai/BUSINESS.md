# Regras de negócio

Este arquivo resume contratos existentes, não todas as regras de Mahjong nem todas as variantes. Antes de alterá-los, consulte o código e a documentação específica; não deduza regras ausentes. Em caso de dúvida sobre uma regra de negócio, consulte o usuário.

## Calculadoras

- Preserve o motor de cálculo ao alterar interface ou reorganizar arquivos. A Calculadora de Mão trata tenpai, esperas, furiten, yaku, dora, honba, ventos, vitória e condições especiais conforme as regras e configurações existentes.
- Na finalização, o cálculo completo é solicitado pelo botão Calcular; mudar uma opção não deve recalcular automaticamente o resultado final.
- Fechar o resultado preserva a mão finalizada e suas opções. Voltar à montagem retira a pedra vencedora e preserva as configurações reaproveitáveis; quando a batida pertence a um meld, a operação também precisa restaurar a estrutura correspondente.
- Dora Eclipse (regra de cálculo, desligado por padrão, pedido do usuário em 23/11/2026): cada dora e Ura-dora de indicador vale +2 han, e cada pedra da mão igual a um indicador é uma Sombra (−1 han), a do ura só com riichi. Aka dora segue +1. Dora e Sombra não são Yaku, e depois da Sombra a mão nunca fica abaixo de 1 han. O resultado mostra "Sombra −N han" numa linha à parte. Na Nova partida, ligar o Eclipse põe a pontuação inicial em 50.000 (editável), e desligar volta ao valor de antes. Os 3 indicadores iniciais (máximo 5 com kans) são regra da mesa: a calculadora conta os indicadores que forem marcados, sem exigir 3.
- Chiitoitsu com quatro iguais (regra de cálculo, desligada por padrão, pedido do usuário em 23/11/2026): na mão fechada, quatro pedras iguais contam como dois pares. A biblioteca `riichi` recusa essa forma, então `logica/chiitoitsuQuatroIguais.ts` conta os Yaku possíveis num Chiitoitsu (Riichi, Ippatsu, Tsumo, Haitei/Houtei, Tan'yao, Honroutou, Honitsu, Chinitsu e Tsuuiisou), com 25 fu. Dora, Ura-dora, Sombra e honba seguem o cálculo padrão.
- Aniversário do Cerrado (yakuman local, pedido do usuário em 23/11/2026): o único yaku local ligado por padrão, como easter egg do clube. Mão fechada com 14 pedras exatas: trincas de 白, 西 e 中, mais 11 num naipe e 223 em outro, sempre em dois naipes diferentes (11 = os 1 de 10/10, 223 = 2, 2 e 3 de 2023, 白 = os três zeros). Vale por tsumo ou ron, com qualquer pedra da batida, e não segue a forma 4 grupos + par. Não soma com Yaku comuns nem dora, e só soma com Tenhou e Chiihou quando o Yakuman acumulado está ligado. Os ligados por padrão ficam em `YAKUS_LOCAIS_LIGADOS_POR_PADRAO` (`useYakusLocais`), e quem desliga fica em `desligados`, então quem já tinha a config salva também recebe o yaku ligado.
- Restaurar padrão nas Regras de cálculo (pedido do usuário em 25/11/2026): também volta os Yakus locais ao padrão, com só os de `YAKUS_LOCAIS_LIGADOS_POR_PADRAO` ligados e as opções do Paarenchan e do Renhou no padrão. Na aba Sanma, continua voltando só as regras do Sanma.
- A Calculadora de Han e Fu realiza pontuação direta e não depende da montagem, das esperas ou do estado da Calculadora de Mão.

Para detalhes, consulte [regras de negócio](../docs/regras-de-negocio.md) e [fluxo da calculadora](../docs/calculadora-fluxo.md), mas confira o código: esses documentos contêm caminhos antigos e simplificam o retorno à montagem. Pontos de entrada: `src/dominios/calculadora-mao/interface/hooks/useCalculadoraMao/useCalculadoraMao.ts` e `src/dominios/calculadora-mao/logica`.

## Mesa, jogadores e torneios

- Yonma usa quatro jogadores; Sanma usa três e possui regras configuráveis, incluindo pagamento de tsumo e noten. Registros antigos sem variante são Yonma. Partidas e torneios Sanma guardam as regras escolhidas na criação; mudanças posteriores nos ajustes não devem alterar esses registros. Consulte `src/compartilhado/mahjong/variante` e `src/dominios/centerpiece/logica/partida.ts`.
- Partidas de torneio são vinculadas ao torneio e constituem a fonte dos resultados usados nas classificações. Encontros de clube agrupam partidas originadas de um sorteio; não são torneios. Consulte `src/dominios/torneio/logica` e `src/dominios/centerpiece/logica/encontroClube.ts`.
- Preserve as configurações de mesa, variantes e yakus locais existentes. Consulte a lógica e os testes da área antes de mudar regras ou dados persistidos.
- Cadastro de jogadores (pedido do usuário em 03/12/2026): além de nome, apelido e clube, cada jogador pode ter o nick e o ID nos mesmos sites do Perfil, num bloco "Nicks nos sites" do formulário, sempre aberto (pedido do usuário em 03/12/2026: sem seta de abrir). Os preenchidos aparecem na tela do jogador, embaixo do nome. Jogador não tem foto.

## Torneio: formatos, sorteio e ranking

### Formatos

- All Leste: grade inteira sorteada no início, cada jogador é Leste uma vez. Indicado para encontro com hora para acabar e para iniciantes.
- Suíço: rodada 1 sorteada, depois as mesas seguem a classificação. Indicado para torneio competitivo de um dia.
- Eliminatório: classificatória e cortes até a mesa final. Indicado para evento com final e muitos jogadores.
- Pontos corridos rápido (`corridos`, o padrão): cada rodada é sorteada na hora, sem número de rodadas. O organizador encerra.
- Brasileirão: como o Pontos corridos rápido, com cada encontro somando num ranking acumulado.
- O Torneio é sempre de 4: mesas fecham com 8, 12, 16… jogadores. O código de mesas de 3 (sorteio, mínimos) continua, mas nenhuma tela cria torneio de Sanma. Confirmado pelo usuário em 22/11/2026: não religar nem tratar como bug, e o "Jogar Sanma quando falta um" do brief fica descartado.
- Ventos: o All Leste (e a classificatória All Leste do Eliminatório) é só com ventos sorteados pelo app, sem escolha. Nos outros, o padrão é sair na mesa, então o app não sabe quem foi Leste. Torneio já sorteado segue como começou.
- All Leste tem 4 rodadas travadas, também como classificatória do Eliminatório, para todos serem Leste uma vez. Vale em todo sorteio do zero. O que já foi sorteado segue como está.
- Nomes de 22/11/2026: os ids não mudaram. `rodizio` = All Leste, `corridos` = Pontos corridos rápido ("Rápido" nos selos), `temporada` = Brasileirão. No código, "Temporada" é o Brasileirão.

### Sorteio

- É "aleatório mitigado": embaralha, testa várias combinações e fica com a de menor custo. As regras são comparadas em ordem, nunca somadas com pesos: ventos (Leste de novo antes dos outros) > dupla pela 3ª vez > trio repetido > repetições espalhadas entre as pessoas (soma dos quadrados) > total de duplas repetidas.
- Ventos na mesa: não entram no custo nem na nota, e a estatística não mostra ventos.
- Suíço e cortes: a ordem é a classificação, com trocas entre vizinhos pelas mesmas regras.
- 16 jogadores em mesas de 4 fecham 5 rodadas sem repetir, e 9 em mesas de 3 fecham 4: o sorteio por rodada só aceita rodadas que ainda deixam fechar (lista fixa).
- Mínimo de duplas repetidas em 2, 3 e 4 rodadas, provado por busca exaustiva: 8 jogadores = 4, 12, 24. 12 jogadores = 3, 9, 18. Sanma de 6 = 2, 6, 12. Com 12 e 3 rodadas, ninguém precisa repetir mais de 2 adversários.
- All Leste com 4 rodadas: sem nenhuma dupla repetida de 16 a 172 jogadores (múltiplos de 4), e no mínimo possível com 8 (24) e 12 (18). Conferido pelo `npm run test:grades` em todos os tamanhos.
- Transformações permitidas numa grade pronta ou construída: trocar quem é quem (bijeção entre jogadores), a ordem das mesas e a ordem das rodadas. Nunca mudar a ordem dentro da mesa: é ela que dá o vento de cada um.
- Brasileirão (decidido com o usuário em 29/11/2026): o sorteio de cada encontro olha os outros encontros do mesmo Brasileirão, mas só para desempatar. A noite continua em primeiro lugar (mínimo de repetições do dia) e, entre mesas tão boas quanto, fica a que junta quem se enfrentou menos na temporada. Vale também na 1ª rodada. Todos os encontros pesam igual. Contam só mesas jogadas, sem WO. Com 12 jogadores em 6 encontros, a dupla que mais se enfrenta cai de cerca de 10 para 8 vezes. Com 16, as rodadas perfeitas da noite já saem pela grade sem repetição, que não olha o histórico. O Pontos corridos rápido é avulso e não tem histórico.
- Rodada a rodada (Pontos corridos rápido, Brasileirão, Suíço) segue o sorteio mitigado de sempre. Um planejamento das próximas rodadas foi testado em 29/11/2026 e ficou de fora: ganhava menos de uma repetição e dobrava o tempo.
- Rodadas ideais: 12 jogadores até 3 (a 4ª só se todos precisarem ser Leste uma vez), 8 repete sempre a partir da 2ª, 16 até 5 sem repetir.
- Nota: perfeita (sem repetição), ótima (no mínimo), boa (até 20% acima), regular (acima), ruim (dupla 3x, trio evitável ou Leste desequilibrado). No Eliminatório, vale só para a classificatória. Com uma mesa só não há nota.
- Sortear de novo: antes da primeira partida do torneio, em qualquer formato. Depois, só a última rodada do Pontos corridos rápido e do Brasileirão, sem mesa iniciada: a grade do All Leste sai inteira, e o Suíço e os cortes saem da classificação (refazer devolve as mesmas mesas). O sorteio anterior fica só em memória, para voltar. No Brasileirão, refazer e reiniciar também usam o histórico da temporada.

### Clube

- Novo sorteio no mesmo dia (data local) é uma nova rodada do mesmo grupo, com o mesmo sorteio mitigado. O 1º do dia é aleatório puro.
- Só contam sorteios com mesa iniciada ou registrada, e só entre quem está na lista agora. Sorteio refeito antes de jogar não conta.
- Convidado é reconhecido pelo nome sem acento e sem maiúscula, também se for cadastrado no meio do dia.
- "Começar do zero" marca os sorteios de hoje com `foraDoDia`: deixam de contar, sem sair do histórico.
- O clube continua só de 4 pessoas por mesa (Sanma no clube ainda não existe).

### Ranking do torneio

- Mudança de posição: compara o ranking atual com o do fim da rodada anterior à última com resultado, e só com todas as rodadas até ela fechadas. Com mesa faltando não há seta, porque quem ainda não jogou pareceria cair.
- A rodada 1 não mostra seta. Empate segue 1, 2, 2, 4. Quem não tinha jogado aparece como estreia.
- Eliminatório: compara dentro da fase. Cortado não tem seta, e a primeira rodada depois de zerar os pontos também não.
- A confirmação do resultado mostra o ranking do torneio antes e depois, inclusive ao corrigir.
- Encerrar: só torneio em andamento e não transferido (`podeEncerrar`).

### Distância para o pódio

- Diferença em pontos do ranking, com 1 casa. Mãos da linha resumida: diferença × 1000 ÷ ron fora do Leste (Mangan 8000, Haneman 12000, Baiman 16000, Yakuman 32000), para cima, sem contar uma. Arredonde antes de subir: 16,0 são 2 Mangans, não 3.
- MCR: vitórias de mesa = diferença ÷ 4, para cima (confirmado em 22/11/2026). Com pontos de mesa empatados, mostra a diferença do desempate.
- Diferença 0 é "Empatado". Quem não jogou não entra. No Eliminatório, compara só na mesma fase, e a Disputa mostra a fase de cima.
- Quem está no pódio vê a vantagem até o 4º. Os vizinhos não repetem o que o pódio já mostra.
- Candidatos ao 1º: metade de cima, de 4 a 8. "Ainda alcança": diferença ≤ rodadas que faltam para ele × melhor resultado de uma rodada do torneio. É estimativa, sem marca em formato sem número de rodadas, torneio encerrado ou Eliminatório antes de zerar os pontos.
- "Até a rodada" refaz ranking, setas e estimativa como estavam no fim daquela rodada.

### Cenários de virada (pedido do usuário em 22/11/2026)

- Quem persegue é sempre quem está atrás, também na linha "Vantagem sobre". Só no Riichi e com diferença maior que zero.
- Por ron de terceiros: a conta da distância. Por ron direto no líder cada ponto conta em dobro (Mangan = 16,0). Como na distância, cobrir é chegar a pelo menos o mesmo total.
- Líder no próximo jogo: em 4º, no zero ou em 1º. O valor do 4º e do 1º é o de quem termina com os pontos de partida: uma + (partida − retorno) ÷ 1000, e a oka para o 1º. Nunca número fixo.
- Diferença aparece também em pontos de mesa (7,2 = 7.200, pedido do usuário em 22/11/2026), sem contar uma. Por jogo sobe para o décimo de cima: 14,5 em 2 jogos são 7,3.
- Com uma: o perseguidor em 1º, 2º ou 3º, com o líder no zero, pela mesma conta.
- Suposição a confirmar: uma flutuante usa a linha de 2 acima do retorno, porque a linha real só se sabe no fim da mesa.
- Ficam de fora tsumo e mão de oya, e o rodapé diz isso.
- Jogos que faltam: rodadas do formato menos as jogadas. Cortado e torneio encerrado têm 0 (a diferença é final). Com pontos zerados no corte, conta só até o fim da fase. "Até a rodada" volta no tempo.
- Fim por data (Brasileirão, ou Ranking geral com período personalizado com data final): estima os jogos pelo ritmo de cada um, a partir de 7 dias e 3 jogos. Este mês e Este ano não contam como fim.
- Brasileirão por média ou melhores N: só a distância, sem cenários, porque mãos não viram pontos um para um.
- Ranking geral sem fim: distância para quem está logo acima em pontos, com as mãos sem média (terceiros e direto, só no Riichi) e a projeção pela média. As mãos aparecem mesmo quando não dá para projetar. Passar é ficar acima, então na divisão exata é o jogo seguinte. Não projeta com menos de 3 jogos de qualquer um, média menor ou igual, ou mais de 100 jogos (suposições a confirmar).

### Como costuma terminar e chance de virar (pedido do usuário em 22/11/2026)

- Em torneio ninguém lança mão. As estatísticas e a projeção saem só do resultado das mesas.
- Base de cada jogador: as rodadas do torneio (ou do Brasileirão) mais as outras mesas finalizadas dele, de 4, sem repetir. Fora: WO de quem não apareceu e a mesa em que ele mesmo saiu por W.O. "Até a rodada" não usa mesa que terminou depois. No geral valem os filtros.
- Dessa base valem só as 20 mesas mais recentes de cada um, pela data (decidido com o usuário em 22/11/2026). O corte vem depois de tirar o que fica fora, então um W.O. não gasta vaga.
- Cada mesa entra pelo saldo (final − partida) e pela colocação, com a uma das regras atuais. Assim 25.000 e 30.000 se misturam sem distorcer.
- Costuma terminar com: pontos de partida atuais + saldo médio, em centenas. Por jogo: média de saldo + uma, retorno e oka da colocação.
- Se terminarem assim: os dois jogam o que falta para cada um (sem fim conhecido, 1 jogo). O que sobra da diferença vira Mangans e diretos.
- Chance de virar: curva normal com a média e a variação de cada um, jogos independentes. Só com 3 mesas ou mais de cada um que ainda joga. Empatar não é virar. Nunca mostra 0% nem 100%.
- É estimativa: não considera adversários nem se os dois caem na mesma mesa.
- Só no Riichi: no Chinês os pontos de mesa do torneio não se misturam com os das partidas.
- A diferença só é final quando nenhum dos dois joga mais.

### Estatísticas do jogador (pedido do usuário em 22/11/2026)

- Os mesmos números nos escopos torneio, temporada e geral. O geral segue os filtros do Ranking.
- Taxas de vitória, deal-in e riichi: vezes ÷ mãos jogadas (ron, tsumo, ryukyoku e abortivo, sem chombo). Só entram partidas com mão a mão. Sem elas o campo nem aparece, nem a maior mão.
- Mesa de torneio e de clube e partida registrada à mão não têm mãos no Riichi, e o app não pede. Quando só parte dos jogos tem mãos, a tela diz quantos entraram na conta.
- Maior mão: valor até o Mangan, depois patamar e múltiplos de Yakuman. Empate fica com a primeira. No Chinês, os fan.
- Média de pontos: pontos do ranking por jogo. O WO de quem não apareceu fica fora das estatísticas. Partida com W.O. entra, com opção de tirar.

### Como costuma vencer (pedido do usuário em 07/12/2026)

- Na tela de cada jogador do Ranking, depois de Estatísticas, o cartão "Como costuma vencer" mostra os 5 Yaku que mais apareceram nas mãos que ele venceu, com quantas vezes e a % das mãos, e quantas chegaram a Mangan ou mais, Haneman ou mais e Yakuman. Só no Riichi.
- Contam as duas fontes (decisão do usuário em 07/12/2026): as mãos vencidas e montadas na Calculadora nas partidas finalizadas (sem W.O., seguindo os filtros do Ranking) e as mãos de "De quem é a mão?" da Calculadora solta (o perfil fantasma do jogador, ou as mãos do Perfil quando o jogador é você). As de "De quem é a mão?" não têm filtro de data. Mão vencida sem a mão montada (só han e fu) não entra, porque não guarda os Yaku.
- Os Yaku são os das conquistas: Haku, Hatsu, Chun e os ventos contam juntos como Yakuhai, as doras não entram, e Yakuman aparece só no patamar. Cada Yaku conta uma vez por mão.
- Some quando o jogador não tem nenhuma mão montada vencida. As mãos salvas não entram: elas são só suas e ficam no "Seu jogo".

### Você × outro jogador (pedido do usuário em 28/11/2026)

- No detalhe do jogador do Ranking, quem escolheu quem é no Perfil se compara com o jogador aberto. No próprio detalhe não aparece. Sem "eu" escolhido, um aviso leva ao Perfil.
- Segue os filtros do Ranking. Os dois precisam estar no ranking filtrado, senão a tela diz isso.
- Lado a lado: posição, pontuação total, média por jogo, partidas e "costuma terminar com" (só no Riichi). O melhor de cada linha fica na cor de acento. Em Partidas, o melhor é quem jogou mais (confirmado pelo usuário em 28/11/2026).
- Confronto direto: só as mesas em que os dois jogaram. "Terminou acima" compara a colocação na mesa. Rons de um no outro só saem das mesas com mão a mão, porque a mesa resumida, a registrada à mão e a de torneio guardam só os totais. No ron duplo, conta para cada vencedor. Quando só parte das mesas tem mão a mão, a tela diz em quantas a conta foi feita.
- Quanto falta: a mesma conta da distância para o próximo (`projetarUltrapassagem`), com o ron direto em dobro. À frente, a mesma conta invertida, o que falta para o outro alcançar.

### Inscrição e premiação

- Desligada por padrão, em todos os formatos e modos. Padrões: 100, 5 parcelas, clube 25%, divisão automática, mínimo 16.
- Automática: 50/30/20 até 19 jogadores (também abaixo de 16, com aviso do mínimo), 45/27/18/10 de 20 a 27, 40/25/17/11/7 com 28 ou mais.
- Antecipada: o organizador informa só quantos pagaram o valor menor. O app não controla pagamento por pessoa.
- Cada prêmio desce para múltiplo de 5 e a sobra vai para o clube. A personalizada precisa somar 100%.
- Empate divide a soma das posições ocupadas. Quem não jogou, ou está abaixo do mínimo de partidas do Brasileirão, não recebe.
- No Brasileirão a premiação é dele, não do encontro, e conta quem esteve em algum encontro.
- A moeda é a do idioma ao ligar e fica guardada.

### WO e atraso

- Aprovado em 22/11/2026, só no Riichi de 4: −30,0 para cada ausente e +10,0 para cada presente. Com 2 ou mais ausentes a mesa não fecha em zero, de propósito.
- Atraso: −1,0 por minuto até 10 minutos, sem mudar a colocação. Passou disso é WO.
- Os valores mudam por torneio, na aba Pontuação. O encontro novo herda os do Brasileirão.
- WO soma pontos e conta como partida no torneio (e no mínimo do Brasileirão), mas não entra na média de colocação, na melhor rodada do "Ainda alcança", no histórico nem no Ranking geral.
- O desconto de atraso faz parte do resultado da partida, então vale também no Ranking geral.
- Remontar: com outra mesa em WO na rodada, os presentes dela completam a mesa atual e os ausentes vão para ela.
- Faltar ao encontro inteiro não é WO: a pessoa só não entra na lista do dia.

### W.O. no meio da partida (pedido do usuário em 22/11/2026)

- É quem saiu durante o jogo. Não é o WO de quem não apareceu (acima): a partida foi jogada, entra no histórico e nos rankings e fica marcada "Com W.O.".
- Padrão: fica em 4º com os pontos que tinha na saída, sem penalidade. Editável nas regras do torneio e nas do Registrar partida finalizada, e copiado para cada partida.
- Penalidade em pontos do ranking, depois da uma, dentro de `multa`.
- Os pontos da saída são obrigatórios: vazio não vira zero.
- Forçado em 4º, a uma, a oka e os sticks que sobram seguem a colocação nova. A uma flutuante continua contando os acima do retorno pelos pontos reais.
- Suposição a confirmar: dois ou mais W.O. ocupam os últimos lugares, ordenados pelos pontos entre si.
- Com W.O. a soma não precisa fechar. Só no Riichi de 4: o Chinês não tem valores definidos.

### Negativado: tobi (pedido do usuário em 22/11/2026)

- Há mesa em que a partida não acaba quando alguém fica negativado. A escolha (Acaba ou Continua) fica no Registrar partida finalizada, no clube e no torneio, e é copiada para cada partida.
- O padrão é o do preset: Clube acaba, EMA e WRC continuam. Mudar vira Personalizado. Torneio já criado segue com o que tinha salvo.
- Pontos negativos sempre podem ser registrados, com as duas regras. Salvar para continuar com negativado e tobi ligado avisa, sem impedir.
- O "% tobi" do Ranking e o "mandou pro tobi" contam todo final abaixo de zero, com as duas regras (confirmado pelo usuário em 22/11/2026: não filtrar por tobi nem tratar como bug).

### Partida em andamento (pedido do usuário em 22/11/2026)

- Salvar para continuar existe no registro avulso e no do clube do Riichi. Guarda rodada, honba, dealer, pontos, sticks, jogadores e assentos, W.O., regras inteiras e data e hora.
- Retomar abre tudo como foi salvo, mesmo que o preset tenha mudado. Registrar apaga a salva.
- Os sticks salvos fecham a soma se os pontos ainda faltam exatamente esse valor, e aí seguem a regra de palitos que sobram.
- Não entra no histórico nem no ranking até registrar. Vai no backup.

### Nomes e compartilhamento

- Fim do tempo no torneio (decidido com o usuário em 22/11/2026): o app só avisa que as partidas terminam na mão atual. Não encerra partida sozinho, quem registra o resultado é o usuário.
- Quem sai do cadastro mantém o nome no torneio (`Torneio.nomes`, depois o guardado na partida). Sem registro nenhum, "Jogador N" pela posição na lista, nunca "?".
- O resultado da mesa mostra os pontos que ficaram na mesa e o resultado com uma.
- Imagens e textos da rodada, do ranking e da disputa dizem o tipo do torneio. A imagem leva o QR do app (desligável em Ajustes) e o texto termina com o link. O QR leva à página inicial, porque o torneio só existe no aparelho do organizador.

### Registro de pontos

- A folha de pontos aceita teclado físico (dígitos, `-`, `+`, Backspace, Enter, Esc) com as mesmas regras das teclas. O teclado do sistema só abre ao tocar no visor, e usa `PROPS_TECLADO_COM_SINAL`, porque `numeric` não tem o menos no Samsung.
- O primeiro dígito troca o valor inteiro, também ao reabrir (pedido do usuário em 22/11/2026, substitui "digitar continua o valor"). Sem valor, o 0 é só placeholder e OK deixa vazio. ⌫ tira só o último, e + ou − continuam a conta.
- No torneio, com o visor intocado e vazio, o + e o Calcular mão somam dos pontos de partida. O − começa um número negativo.
- "Soma X / total" acompanha o que está sendo digitado.

## Privacidade e acessibilidade

Os iPads de 10.2" a 11" são os aparelhos mais comuns nas mesas de clube. Toda ação da mesa (Iniciar, Descarte, Tsumo, Registrar) precisa ficar à vista neles, em pé, inclusive no Chrome, que deixa a menor altura visível.

Na checagem de furiten da mesa, as esperas são informação privada do jogador. Não as anuncie automaticamente ou exponha à mesa. O modo falado ainda não está implementado; suas possíveis funcionalidades não são regras atuais. Consulte [acessibilidade](../docs/acessibilidade.md).

## Modo Chinês (MCR / Guobiao)

- Os modos de jogo se chamam **Riichi** e **Chinês (MCR)** na interface. Não usar 'Japonês' para o modo; 'japonês' só para o idioma.
- O modo Riichi é o padrão e a referência. Nada nele muda com o modo Chinês.
- O motor de fan é um porte em TypeScript do GB-Mahjong (Zheng Fan, MIT). O pacote `gb-mahjong-js` foi recusado porque conta os fan chamando um binário C++ pelo Node e não roda no navegador. O porte é conferido com os 130 casos do gb-mahjong-js em `npm run test:fan-mcr`. Ao mexer no motor, preserve a equivalência com o original, incluindo as regras de exclusão.
- Regras adotadas: mínimo de 8 fan sem contar as flores. Cada flor vale 1 fan e soma no total e no pagamento. O pagamento usa F = fan total com flores. No Dianhe, quem descartou paga F + 8 e os outros dois pagam 8. No Zimo, os três pagam F + 8. Não há bônus do dealer, honba nem limite. Mão abaixo do mínimo não mostra pagamento. O MCR não tem furiten, Riichi, Ippatsu, dora nem fu.
- A pedra da batida é a última da mão. As condições "última pedra" e "kan" mudam de nome conforme Dianhe ou Zimo: Última pedra da parede ou Último descarte, e Batida com reposição do Gang ou Roubar o Gang. As combinações que o GB-Mahjong recusa ficam bloqueadas em `validarMao`.
- Trocar de modo limpa a mão da calculadora chinesa e pede confirmação só se ela tiver pedras. A mão da calculadora japonesa fica guardada na memória enquanto o modo Chinês está ativo.

### Guia de Bolso, Tutorial e Placar

- Conteúdo do MCR: "Guia do Mahjong Chinês (MCR) para quem já sabe jogar Riichi Mahjong", do Cerrado Mahjong Club, de Juliana Visoni e Gabriel Souza. No modo Chinês, os nomes em português dos fan são os do CMC. O PDF de referência deve ficar em `.ai/referencias/GUIA_DO_MAHJONG_CHINES_CMC.pdf`, mas ainda não está no repositório: o conteúdo veio do texto do guia enviado pelo usuário.
- O guia do CMC numerava Duas Quadras Ocultas (双暗杠) como fan 48, com 8 pontos. Por decisão do usuário (19/11/2026), vale a lista oficial do MCR: é o fan 53 e vale 6, e Todas Trincas a Mão Completamente Exposta são os fan 48 a 52. `fans-mcr.ts` segue essa numeração, e o `test:fan-mcr` confere os 81 fan contra o motor por número, 汉字 e pontos.
- Tutorial MCR (pedido do usuário em 22/11/2026): ensina o mahjong chinês do zero, como se fosse o único. Só a Parte 6, opcional, compara com o Riichi, com o selo "Diferente do Riichi" (`--texto-aviso`). Ela não bloqueia o Mestre do MCR. As regras que não vêm do guia do CMC estão em [REFERENCIAS-MCR.md](REFERENCIAS-MCR.md), para confirmação. Progresso antigo: 1→1, 2→10, 3→8, 4→11, 5→13 e 6→14.
- Falso Hu no MCR (decidido com o usuário em 21/11/2026, regra da EMA): quem errou paga 10 pontos a cada um dos outros três (−30 e +10 cada). A mão continua e o dealer não muda. Fica em `PlacarMcr.falsosHu` e entra em `totais`.
- Placar MCR: anota vitória (vencedor, Dianhe ou Zimo, quem descartou, fan com as flores) ou empate. A mão precisa de 8 fan ou mais. O placar não confere as flores, então o aviso pede que o mínimo seja contado sem elas. Uma partida tem 16 mãos: o dealer passa a cada mão e o vento da rodada muda a cada 4 mãos. As cadeiras não trocam de lugar entre as rodadas no placar. O timer da vez tem 30 segundos por padrão e pode ser desligado.

- Flores no MCR: cada flor ou estação vale 1 fan, sem função própria nem relação com o assento. Na calculadora, entram na finalização da mão, num contador de 0 a 8 ligado às 8 pedras, que podem ser escolhidas uma a uma. Flores não contam para o mínimo de 8.
- Centerpiece simples no MCR (pedido do usuário em 22/11/2026): o mesmo do Riichi, com timer, dados, Sorteador, giro e atalhos de cálculo. Sai o honba (o dealer passa a cada mão, então o botão é Próxima mão), sai a opção de 3 jogadores e sai o atalho de Han e Fu, porque o MCR não tem fu. Cada modo guarda a sua mesa. Os dados são os das outras mesas (um lançamento escolhe a parede), não os dois lançamentos que o Tutorial ensina.
- Registrar partida finalizada no MCR (pedido do usuário em 22/11/2026): a mesma tela do Riichi, com a mesa somando zero, sem uma, oka nem escolha de regras. Como no Riichi avulso, a soma que não fecha fica em vermelho e não impede registrar. Entra no Histórico e no Ranking.
- Registro do MCR é só a calculadora de pontos (decisão do usuário em 22/11/2026, no lugar da Súmula mão a mão, que saiu): cada um começa com 0 e a pessoa soma e subtrai em cima do que já tem. Calcular mão usa a batida do Placar e põe o pagamento nos quatro totais. O rascunho fica salvo até registrar. Não recolocar a Súmula sem pedido.
- Mesas sorteadas do MCR: em torneio e clube, Registrar resultado numa mesa sem mão jogada pergunta Placar ou Totais. Mesa com mão no Placar segue nele, e totais começados seguem neles. No torneio a soma precisa fechar em zero, como no Riichi, e Corrigir reabre os totais que vieram do registro (mesmo id e data). Trocar dois de lugar leva os pontos.
- Ranking no MCR: soma os pontos MCR dos placares finalizados. Colocação pelo total da partida, com empate dividindo a posição.

- Glossário MCR (`aprender-a-jogar/conteudo/mcr/glossario.ts`): o do guia do CMC, no livro e na aba Glossário do Guia de bolso, sem comparações com o Riichi (elas ficam no módulo 23). No modo Chinês os textos não ganham links para o glossário do Riichi. Os créditos do CMC saíram da tela: o uso foi autorizado sem crédito.
- Aprender a jogar do Riichi (revisão 7.13.0): o furiten é a 1ª página do módulo 7 (Furiten, chombo e honba), na Parte 2, que continua sem valores de pontos. A multa do chombo fica no 8.6 (Honba, empate e chombo), na Parte 3. Chiitoitsu e Kokushi são as duas exceções à fórmula de 4 grupos + 1 par, no Aprender e no Guia de bolso. Páginas novas: 2.6 A mesa pronta e 6.2 Mão aberta e mão fechada. Nenhum id de módulo mudou.
- Yakus para iniciantes: `GRUPOS_INICIANTE` (`calculadora-mao/logica/yakus.ts`) é a fonte única da aba Iniciante do Guia de bolso e dos cartões da página 6.3 do Aprender (Riichi, Tan'yao, Yakuhai, Pinfu e Menzen Tsumo, depois Iipeikou, Chiitoitsu, Toitoi, Hon'itsu, Sanshoku doujun e Ittsu). O `test:guia` falha se as duas listas divergirem.
- Verbetes do Guia de bolso para conceitos que o Aprender ensina: Mão fechada / aberta (em Chamadas, logo depois de Chamada: o kan fechado e o ron não abrem a mão), e Muro, Muro morto e Descartes (início de Mesa) e Tonpuusen e Hanchan (fim de Mesa). Chombo diz a consequência (mão anulada e a multa comum) e Riichi cita os 1.000 pontos e as 4 pedras no muro como "regra mais comum".
- Glossário do Riichi no Guia de bolso: o Sanma tem tópico próprio (Sanma e Kita), antes de "Regras e entidades", que fica só com EMA e M.League (pedido do usuário em 28/11/2026). Os assuntos ficam em `SECOES_BASE` (`logica/glossario.ts`) e os textos, nos 7 idiomas de `conteudo/guia-bolso`.
- Voz MCR: com a Narração ligada, fala as chamadas ao montar ("Chi!", "Peng!", "Gang!", "An Gang!") e a batida ("Hu!" no Dianhe, "Zimo!" no Zimo). No resultado, diz a batida em chinês, os fan, o total e os pagamentos. Mão inválida: só o aviso. Sem Narração, o resultado não fala nada.

- Torneio MCR (decidido com o usuário em 20/11/2026, regra da EMA, e trocado pelo Torneio do Riichi em 21/11/2026): os mesmos formatos, sorteio, timers e ranking do Riichi. Cada mesa dá pontos de mesa 4, 2, 1 e 0 pela colocação. Empatados dividem igualmente os pontos das colocações que ocupam juntos (dois em 1º ficam com 3 cada). A classificação soma os pontos de mesa e desempata pela soma dos pontos das partidas. A regra veio de memória: vale conferir com o regulamento da EMA.

### Terminologia do MCR (pedido do usuário em 22/11/2026)

| Riichi | MCR | 汉字 | Significado |
|---|---|---|---|
| Chi | Chi | 吃 | Chow, sequência só do jogador à esquerda |
| Pon | Peng | 碰 | Pung, trinca |
| Kan | Gang | 明杠 | Kong exposto |
| Kan fechado | An Gang | 暗杠 | Kong oculto |
| Ron | Dianhe | 点和 | Vitória por descarte |
| Tsumo | Zimo | 自摸 | Vitória por compra própria |
| Yaku | Fan | 番 | Elemento de pontuação |

- Riichi, dora e honba não existem no MCR e não aparecem nas telas do modo. Exceções: o nome do modo em Configurações e a parte opcional do Tutorial para quem vem do Riichi. Os nomes descritivos do CMC (Chow, Pung, Kong, trinca, quadra) podem ficar nas descrições.
- O Guia de bolso do MCR perdeu a aba Riichi e o selo com o yaku equivalente, por esse critério. Os equivalentes ficam no módulo 24 do Tutorial. A busca continua achando pelo nome do yaku.
- Nos códigos e nas chaves, os nomes internos seguem `pon`, `kanAberto`, `kanFechado`, `ron` e `tsumo`, para não mexer em dados salvos.
- O MCR não tem 5 vermelho: o teclado MPSZ e a cena de ajuda não mostram o 0. M P S Z ficam sempre na coluna da direita, como no Riichi (o usuário recusou os naipes numa linha embaixo e também os números esticados em oval). O lugar do 0 é um ⌫ largo, e o ⌫ de cima continua, porque é o que sobra com a mão completa. A cena de ajuda sempre repete o layout do teclado.
- Botões do MCR como os do Riichi (pedido do usuário em 22/11/2026, substitui o brief do mesmo dia): só o nome (Chi, Peng, Gang, An Gang, Zimo, Dianhe), sem ideogramas, e o MPSZ na mesma linha, sem menu ⋯. Os ideogramas continuam no Tutorial, no Glossário, no nome dos fan e no nome acessível das chamadas.

### Decisões em aberto

- Mudar o nome do app inteiro para Mahjong Manager (repositório, endereço, manifesto e ícones).
- Traduções do modo Chinês: es, ja, ko e lt estão em inglês e o zh-Hans só tem os nomes dos fan. Veja `src/compartilhado/i18n/REVISAR.md`.
- Voz do Resultado (Riichi e MCR, pedido do usuário em 26/11/2026): só fala com a Narração ligada. Antes, sem a Narração, ele dizia os pontos e os pagamentos ao abrir, o que incomodava quem não usa a narração.

## Compartilhar a mão

- Objetivo: tornar o app "instagramável". Cada Story com a mão e a assinatura do app (logo, nome e QR para o site) divulga o Riichi Manager. O formato de referência é o dos Stories (9:16), e o resto (WhatsApp, Discord) deve ficar bom também.
- Privacidade: a foto nunca sai do aparelho. Sem envio, sem gravar, e a câmera desliga ao capturar, fechar ou sair do app.
- Só aparece com um resultado válido: some no chombo, na mão sem yaku e na mão MCR inválida.
- O cartão mostra até 4 yaku ou fan e "+N" para o resto, e o nome de quem bateu quando o resultado vem do Centerpiece.
- Yaku na imagem (pedido do usuário em 26/11/2026): aparecem sempre, sem botão para tirar, em pílulas compactas embaixo do placar. Um layout só (pedido do usuário em 26/11/2026): os estilos Foto cheia e Cabine saíram (a Faixa já tinha sido descartada).
- Carimbo das mãos grandes (pedido do usuário em 26/11/2026): Mangan, Haneman, Baiman, Sanbaiman, Yakuman (também os múltiplos) e Kazoe Yakuman ganham um carimbo de borracha na prévia e na imagem, com o han/fu da mão (ou quantos yakuman). Abaixo de Mangan não há selo. O MCR não tem esses patamares, então não tem carimbo.
- Dica do Link: aparece só nas 3 primeiras vezes que a pessoa abre o Compartilhar a mão, e nunca na imagem.
- Formato da imagem (pedido do usuário em 26/11/2026): sempre Story, 1080×1920, em qualquer orientação do celular. A imagem 1920×1080 e o botão Deitada foram tirados. A foto nunca é cortada nem coberta, na tela e na imagem.

## Navegação (spec navegacao.md, 8.3.0)

- A Calculadora de Mão é sempre a tela de abertura, mesmo sendo o 3º item da barra, ao abrir o app e o PWA. O app não lembra a última aba.
- O Centerpiece saiu da barra e fica no Mais, com a mesma tela.
- Aprender é um hub (8.5.0, spec gamificacao.md Goal 1): Tutorial, Quiz e Treino. O Tutorial é o livro de sempre, nunca travado por resultado de quiz. O Quiz aparece como "Em breve" até existir. O Treino existe desde a 8.7.0 (ver "Treino"), e no modo Chinês continua "Em breve".
- O Tutorial não tem quiz (decisão do usuário em 03/12/2026, que troca a de 02/12): o livro é só de leitura, e o módulo conclui ao chegar na sua última página. As perguntas que ficavam no fim dos módulos e no meio da página de kuikae, do Riichi e do MCR, continuam guardadas no conteúdo para entrar no banco do Quiz, que é uma tela à parte. Quem tinha parado numa tela de quiz volta na tela depois daquele módulo.

## Perfil do jogador (spec gamificacao.md Goal 2, 8.6.0)

- Um perfil por aparelho, só local: sem login nem servidor.
- O perfil é criado sem nome na abertura do app, sem perguntar nada, para o XP contar desde o começo. "Como você quer ser chamado?" aparece no primeiro acesso ao Perfil, não na abertura (decisão do usuário em 03/12/2026: o app abre na Calculadora, muitas vezes no meio da partida, e o nome só é usado no Perfil). Desde 05/12/2026 (pedido do usuário), o primeiro acesso abre o formulário inteiro do Editar perfil (Quem é você nas partidas?, nome, apelido, clube e nicks), não só o nome. Dá para pular (Depois, X, Esc ou toque fora): fica o nome padrão do idioma ("Jogador"). A pergunta não volta, e o nome muda pelo Editar do Perfil. Nome com até 24 letras.
- Perfil e "Quem é você nas partidas?" são a mesma pessoa (decisão do usuário em 05/12/2026). Escolher o jogador traz o nome, o apelido, o clube e os nicks dele para o Perfil, e o Salvar grava no cadastro do jogador e no Perfil. Se o Perfil já tinha dados diferentes, o jogador vale, e o Perfil de antes fica guardado numa cópia (`riichi-perfil-v1-antes-de-unir`, feita uma vez só), sem apagar nada. XP, foto, conquistas e mãos salvas continuam. Quem já tinha um jogador escolhido antes da mudança é unido ao abrir o Perfil, e uma edição do jogador em Jogadores também chega ao Perfil. Sem jogador escolhido, o Perfil segue sozinho, sem criar jogador (a pergunta de criar um jogador a partir do Perfil ficou em aberto).
- Resumo do Perfil (decisão do usuário em 03/12/2026): mostra só "Módulos do tutorial X / Y", do livro do modo atual. Taxa de acerto, níveis, estrelas, descarte certo e "Ver estatísticas" ficam de fora até o Quiz e o Treino existirem. O Desafio do dia tem cartão próprio, logo depois do cabeçalho.
- Identidade no Perfil (pedido do usuário em 03/12/2026): nome, apelido, clube e o nick e o ID em cada site de jogar online (Mahjong Soul, Tenhou, Riichi City e Praça Riichi). Tudo opcional e editado no Editar do Perfil. Com apelido, ele é o título do Perfil e o nome vai para a linha de baixo, junto com o clube (decisão do usuário). O clube é texto livre, com as sugestões dos clubes já usados no cadastro de jogadores. Os nicks preenchidos aparecem num cartão próprio, "Nicks nos sites".
- Foto do Perfil (pedido do usuário em 03/12/2026): tocar no avatar abre a escolha, e tocar numa foto já troca. Sem foto, fica a inicial do nome. Grupos: Mahjong (todas as pedras do Riichi, com os três 5 vermelhos, o palito de riichi, e os dados no 6 e 1, como pediu o usuário em 03/12/2026. Os palitos de pontos saíram a pedido dele, e quem tinha essa foto passa a ver o palito de riichi), Zodíaco chinês (os 12 animais em medalhão vermelho e dourado), Tarô (os 22 arcanos maiores, os do Clube do Tarô de Lord of the Mysteries, em cartas de desenho próprio no estilo art nouveau), Fé (cruz, Bíblia e terço), Causas (bandeira LGBTQIA+, autismo, pessoa com deficiência, Vidas Negras Importam e Girl Power) e Times e clubes, juntos (rubro-negro do Flamengo e logo do CMC). Pedidos do usuário em 03/12/2026. As fotos salvas antes, como Chun ou 1 de Pin, continuam valendo. Todas são desenhadas pelo app, menos o logo do CMC, usado com a permissão do usuário. O Flamengo é só o listrado vermelho e preto, sem o escudo, que é marca do clube. O autismo usa o quebra-cabeça colorido, a pedido do usuário em 03/12/2026, no lugar do infinito em arco-íris da primeira versão. A foto salva continua com o mesmo id.
- Nome, apelido, clube, contas e foto vão junto no arquivo de progresso. Perfil antigo, sem esses campos, continua igual.

## XP e ranks (spec gamificacao.md Goals 3 e 5, 8.6.0)

- Ranks só locais, sem perder XP: Novato 1/2/3 (0, 200, 500), Adepto 1/2/3 (900, 1.400, 2.000), Especialista 1/2/3 (2.800, 3.700, 4.800), Mestre 1/2/3 (6.000, 7.500, 9.200), Santo 1/2/3 (11.000, 13.500, 16.000) e Celestial (20.000). Nomes em português, traduzidos nos outros idiomas (decisão do usuário em 03/12/2026). O rank do livro do Tutorial (Novato, Adepto, Veterano, Especialista, 1º dan, com estrelas por módulo) continua como está, separado do rank de XP.
- XP de hoje, só do Tutorial (decisão do usuário em 03/12/2026): 5 XP por módulo concluído pela primeira vez. Os dois livros (Riichi e MCR) dão XP para o mesmo perfil. Os 10 XP por acerto das perguntas do livro saíram com o quiz do Tutorial (03/12/2026). O XP já ganho com elas continua no perfil.
- XP retroativo: os módulos do Tutorial já concluídos. Os acertos antigos não foram salvos, então não entram. Não há Treinador de descarte no app, então ele não dá XP.
- Cada evento de XP tem um id e conta uma vez só. Fonte com limite diário soma só até o limite do dia (data local), e o evento que não coube fica para outro dia.
- Quiz novo (passos 08 a 10), Treino, Desafio do dia e Mãos salvas entram como fontes novas, com os valores da spec (acerto 10 × dificuldade, repetição 2, revisar erro 5, estrelas 10/20/30, Teste Geral 100).
- Subir de rank mostra "Você subiu para Adepto 1!". O XP retroativo não mostra.
- Rank e XP ficam no topo do Perfil, não na tela Estatísticas, que é das partidas (decisão do usuário em 03/12/2026).

## Treino (spec centro-treinamento.md Goals 1, 2 e 5, 8.7.0)

- Cada modo do Treino é um cartão do hub do Aprender, do mesmo tamanho do Tutorial e do Quiz, logo depois deles (pedido do usuário em 03/12/2026). São 6 modos, na ordem: Contar shanten, Esperas, Pedras úteis, Melhor descarte, Descarte iishanten e Calcular pontos, e por último o Desafiar um amigo. O Reconhecer Yaku da spec virou a primeira etapa do Calcular pontos (pedido do usuário em 03/12/2026). Cada modo tem um "?" que explica por que treinar aquilo e, quando há, leva ao bloco do Guia de bolso. Desde a 8.8.0 os 6 modos estão prontos, e só o Desafiar um amigo aparece como "Em breve". Só no modo Riichi: o treino usa as formas do Riichi (padrão, Chiitoitsu e Kokushi), e no modo Chinês o hub mostra um cartão Treino "Em breve".
- Ajustes de cada modo (decisões do usuário em 03/12/2026): só as pedras da mão (Todas, Sem honras, Só man e pin ou Um naipe só, como no Practice e no Simples do mjlab). Ficam num botão discreto no cabeçalho do modo, valem só para aquele modo, ficam salvos no aparelho e trocar traz outra mão na hora.
- Sem escolha de dificuldade (decisão do usuário em 03/12/2026, porque as mãos saíam parecidas demais): em todos os modos do Treino, os de agora e os que vierem, as mãos vêm misturadas. Cada mão sorteia o próprio estilo (um naipe só, dois naipes ou os três, com ou sem honras, às vezes Chiitoitsu) e o próprio alvo, dentro das pedras dos ajustes. A dificuldade passa a ser de cada mão, medida pelo motor, e só decide o XP do acerto.
- Treino sem fim, sem sessão de 10 nem tela de resultado (pedido do usuário em 03/12/2026): cada resposta mostra a correção e o Próxima traz outra mão. O topo mostra os acertos e as respostas desde que o modo abriu e a sequência de acertos. As mãos saem metade de uma base e metade geradas na hora com a mesma construção do `scripts/gerar_desafios.py` (mão completa, tira e põe pedras). A base tem 100 mãos por modo prontas no app, e cada mão gerada que ainda não existia fica salva no aparelho (até 500 por modo, sai a mais antiga) e passa a sair junto com a base. As 50 últimas mãos não voltam enquanto o modo está aberto. A resposta sempre sai do motor, nunca da base.
- Contar shanten: 13 pedras de mão fechada, resposta de 0 (Tenpai) a 4. O shanten conta Chiitoitsu e Kokushi. O shanten de cada mão é sorteado de 0 a 4 (mão de um naipe só quase nunca passa de 2). Dificuldade da mão: 0 e 1 fácil, 2 médio, 3 e 4 difícil, e um naipe só sobe um nível.
- Esperas: 13 pedras de mão fechada em tenpai, com 1 a 9 esperas. A pessoa marca todas as esperas no teclado de pedras e confirma (sem nada marcado, o Confirmar fica desligado). Só o conjunto exato vale: faltar ou sobrar uma pedra é erro, a ordem não importa. Espera que já tem as 4 pedras na mão não conta (o mesmo do motor). Cada mão mira 1 espera (cerca de 25%), 2 (35%) ou 3 a 9 (40%). A dificuldade da mão segue o `nivel_esperas` do banco: Fácil tem 1 espera ou 2 com até 5 pedras no naipe mais cheio, Médio tem 2 esperas com 6 ou 7 pedras num naipe, Difícil tem 3 ou mais esperas, ou 2 com 8 ou mais pedras num naipe.
- Pedras úteis (passo 17, 8.8.0): 13 pedras de mão fechada em 1-shanten. A pessoa marca no mesmo teclado das Esperas todas as pedras que baixam o shanten e confirma. Só o conjunto exato vale. Pedra que já tem as 4 na mão não conta (o `ukeire` do motor.py). A correção mostra as pedras úteis com quantas restam e o total. Cada mão mira poucas (1 a 4), algumas (5 a 8) ou muitas (9 ou mais) pedras úteis diferentes, e a dificuldade da mão segue essas faixas do banco de desafios.
- Melhor descarte e Descarte iishanten (passo 18, 8.8.0): 14 pedras de mão fechada, a pessoa toca na pedra que descarta. Cada descarte é medido pelo shanten que fica e pelas pedras úteis que sobram (as que restam, como o `descartes` do motor.py). Melhor é a de menor shanten e mais pedras úteis (empate deixa mais de uma, no máximo duas). Aceitável é a de mesmo shanten com até 2 pedras úteis a menos (a regra do banco de desafios). Aceitável vale meio acerto (decisão do usuário em 03/12/2026): metade do XP, meio ponto nas certas e não soma nem zera a sequência. Melhor descarte usa mãos a 1 ou 2 shanten. Descarte iishanten usa mãos em que pelo menos três descartes diferentes mantêm o 1-shanten. A dificuldade da mão vem da distância entre a melhor e a primeira que não é melhor nem aceitável (margens do banco): shanten pior ou 8 pedras úteis a menos é fácil, 4 a 7 é médio, menos é difícil. O "Analisar mão" abre o analisador de descarte com a mão, só pela eficiência.
- Respostas das batidas do banco de desafios (passo 19, 8.8.0): as 7.304 mãos de Yaku e Pontuação de `public/desafios` têm a `resposta` calculada pela Calculadora de Mão com as regras padrão: lista de Yaku com o han de cada um (as doras dos indicadores aparecem como Dora e as do Ura como Uradora), han, fu, pontos, o pagamento e o patamar (Mangan em diante). Ron: quem descartou paga tudo (`{ ron }`). Tsumo de filho: cada filho paga `ko` e o dealer paga `oya` (mostrar `ko / oya`). Tsumo do dealer: todos pagam `todos`. Mão de Yakuman tem han 0 e `yakuman` com quantas vezes vale. O `modelo` do gerador é só a forma com que a mão foi montada: a resposta vale pelo motor (ex.: uma mão de modelo Pinfu com espera kanchan não tem Pinfu).
- Calcular pontos (passo 20, 8.8.0, com o Reconhecer Yaku dentro desde 03/12/2026): mão pronta fechada, gerada na hora como as outras do Treino (estilo sorteado, às vezes Chiitoitsu, às vezes um 5 vermelho), com contexto sorteado: ron ou tsumo, vento da rodada Leste ou Sul, vento do assento, Riichi às vezes (sempre que a mão não tem outro Yaku), indicador de dora e, com Riichi, indicador de Ura-dora. Honba (30% das mãos, de 1 a 3) e varetas de riichi na mesa (20%, 1 ou 2) aparecem no contexto, e o honba entra no pagamento (300 a mais no ron, 100 a mais de cada um no tsumo). Sem Ippatsu nem condições especiais. Três jogadores (sanma) fica para depois. O resultado vem da Calculadora de Mão com as regras padrão, só lendo o motor. Fica de fora mão de Yakuman e de 13 han ou mais. O modo não tem base nem guarda mãos no aparelho: o contexto da batida não cabe na base de `{ mao }`. Os indicadores não dizem qual pedra é a dora: contar faz parte do treino. Três etapas, nesta ordem (decisões do usuário em 03/12/2026): 1) Yaku e doras. A lista tem os Yaku da mão misturados com parecidos, 9 itens (Riichi, Menzen Tsumo, Pinfu, Tan'yao e Iipeikou sempre, o resto sorteado), na ordem de estudo, marcados numa folha como a de escolher jogador (busca, os marcados no topo com o X para tirar e a lista com o check). As doras são um contador só, o "Doras na mão" rosa da finalização da Calculadora, com Dora, Ura-dora e Aka dora somados. Vale com tudo certo: todos os Yaku e só eles, e o total de doras. Ao confirmar, cada Yaku mostra ✓, + ou ✗ e uma folha abre com os pontos no título e o que errou (faltou marcar …, a mão não tem …, as doras eram N), os Yaku certos e o "Próximo: han e fu". Errar não trava. 2) Han (1 a 13) e fu nos mesmos controles do Han e Fu, com o fu só em 20, 25, 30 e de 10 em 10 até 110. A partir de 5 han o nome do patamar aparece embaixo do han e o fu trava com "Fu não conta a partir de Mangan". O Confirmar corrige cada controle (verde, ou vermelho com o valor certo) e mostra os Yaku com o han, as doras e a composição do fu com o arredondamento (Chiitoitsu 25, Pinfu tsumo 20 e Pinfu ron 30 vêm do motor). 3) 4 pagamentos montados com o han e o fu certos, o certo e os vizinhos na tabela, do menor ao maior, com o rótulo de quem paga em cima. Ron mostra o valor, tsumo de filho mostra "filho / dealer" e tsumo do dealer "N de cada". Depois de responder, cada valor mostra o han e o fu (ou o patamar). Pontos por mão: Yaku e doras certos valem 2, han ou fu certo 1, os dois 3, e o pagamento certo 2, até 7. Com o han certo a partir de 5, o han sozinho já vale os 3. O resultado de cada etapa abre numa folha, com os pontos no título e o botão da etapa seguinte no rodapé (pedido do usuário em 03/12/2026, para nenhum botão ficar por cima da mão). A do han e fu mostra o han e o fu certos, os Yaku com o han, as doras e a composição do fu. A última diz "N de 7 pontos", o XP, o resumo ("2 han 40 fu = 700 / 1.300"), a soma das etapas e o "Próxima mão". Fechar a folha deixa a tela à vista e o mesmo botão no fim dela. O Treino continua sem fim: o topo mostra "Mão N" e o total de pontos. A nota da mão é pontos / 7, o XP é 2 × dificuldade × nota (arredondado) e só a mão de 7 pontos soma na sequência, qualquer outra zera. Patamar é fácil, ron médio, tsumo difícil.
- Na correção das Esperas, o próprio teclado mostra as certas marcadas (✓ verde), as que faltaram (+ com contorno verde) e as marcadas que não completam (✗ vermelho), e o cartão diz a forma da espera (Ryanmen, Kanchan, Penchan, Shanpon, Tanki ou Múltipla) e as esperas com quantas restam.
- Depois de cada resposta, a correção mostra certo ou errado, o XP ganho, a resposta certa, a forma mais perto (4 grupos e um par, Chiitoitsu ou Kokushi) e as pedras úteis com quantas restam de cada (4 menos as da mão). Em tenpai, as pedras úteis são as esperas.
- XP: 2 × dificuldade da mão por acerto (2, 4 ou 6 XP), no máximo 150 XP por dia somando todos os modos, e +10 a cada 10 acertos seguidos, fora desse limite (decisão do usuário em 03/12/2026, no lugar do 10 de 10 da sessão). Errar zera a sequência. Cada acerto é um evento com o id da abertura do modo e o número da resposta. Acerto que passa do limite do dia mostra "Limite de XP do Treino de hoje atingido".
- Ainda sem contadores por modo (`riichi-treino-v1` da spec): entram quando houver taxa de acerto por modo ou conquistas do Treino. Até lá, os acertos não ficam contados por modo.
- O "Analisar mão" da correção fica para o passo do Melhor descarte (18), onde a mão tem 14 pedras. O analisador de descarte é da mão de 14.

## Desafio do dia (spec centro-treinamento.md Goals 3 e 5, passo 21)

- Mora no Perfil, num cartão logo depois do cabeçalho, e não no Treino. São 10 desafios por dia, em dois blocos: Resolução (6: duas esperas, um shanten, um pedras úteis e dois descartes) e Batida (4: dois de Yaku e dois de pontuação). O dia é a data local do aparelho, a mesma para todo mundo naquela data. A data fica fixa enquanto a tela está aberta, para quem começa antes da meia-noite terminar o mesmo desafio.
- Mesmas telas do Treino (pedido do usuário em 05/12/2026: reaproveitar as telas, nunca refazer parecido): a mão, o teclado das Esperas e das Pedras úteis, as opções do shanten, a mão de tocar do descarte, a batida do Calcular pontos e a folha da correção. O desafio só troca o enunciado, o XP e o botão (Próxima ou Ver resultado).
- Os desafios vêm do banco `public/desafios/AAAA-MM.json` (dezembro de 2026 a novembro de 2031). O app baixa só o mês do dia e lê só a mão e o contexto: a resposta sai do motor, como no Treino, e o teste confere que o banco bate com ele. Fora do intervalo do banco, ou sem o arquivo, aparece "Novos desafios em breve" e o dia sai dos geradores do Treino na hora, com a data como semente (`riichi-manager-AAAA-MM-DD`), a mesma composição e a mesma rampa da semana. Assim todo mundo recebe o mesmo dia também na reserva.
- Uma tentativa oficial por dia. O cronômetro corre com a tela aberta, também enquanto a correção está à vista, e mostra `n / 10` e o tempo. Fechar no meio guarda as respostas e o tempo, e abrir de novo continua no desafio seguinte (decisão desta implementação, a spec não diz).
- Depois de terminar, "Jogar de novo sem XP" refaz os 10 em modo treino: sem XP e sem mudar o registro do dia.
- Esperas e pedras úteis: só o conjunto exato vale. Shanten: o número. Descarte: a melhor vale 1 ponto (empate conta as duas), a aceitável, de mesmo shanten com até 2 pedras úteis a menos, vale meio ponto, como no Treino.
- Yaku: a etapa dos Yaku do Calcular pontos, sozinha (decisão do usuário em 05/12/2026). A lista tem os Yaku da mão misturados com parecidos e as doras são um contador só (Dora, Ura-dora e Aka dora somados). Certo é marcar todos os Yaku e só eles e acertar as doras.
- Pontuação: as etapas do han e fu e do pagamento do Calcular pontos, sem a dos Yaku (decisão do usuário em 05/12/2026). Han e fu certos e pagamento certo valem 1 ponto, só um dos dois vale meio ponto (🟨), nenhum vale zero. Do Mangan para cima o fu não conta, como no Treino. O Confirmar do han e fu vai direto ao pagamento, com a correção nos próprios steppers, e a folha do fim mostra o valor certo, os Yaku com o han de cada um e a composição do fu.
- A lista de Yaku e as 4 opções de pagamento são sorteadas com a id do desafio, iguais para todo mundo.
- XP (Goal 5): 5 × dificuldade por acerto, 2 × dificuldade pelo meio ponto (descarte aceitável ou pontuação pela metade), +50 com 10/10, +20 terminando em menos de 5 minutos com 8 ou mais pontos, e +10 por dia seguido de desafio, até +70 (o bônus da sequência entra ao terminar o dia). Cada acerto é um evento com a data e a id do desafio, e conta uma vez só. Sem limite diário. A dificuldade é a do banco (a rampa da semana).
- A sequência conta os dias terminados seguidos até hoje.
- Compartilhar (passo 22): no resultado da tentativa oficial, "Compartilhar resultado" abre a folha do sistema (Web Share) com o texto da spec: "Riichi Manager · Desafio 05/12/2026", a nota com o tempo e um quadrado por desafio (🟩 certo, 🟨 meio ponto, 🟥 errado). Sem a folha, copia o texto e avisa. O treino do dia não compartilha.
- Histórico pessoal (passo 22): no fim do resultado, "Seu histórico" mostra dias jogados (terminados), dias seguidos agora, recorde de dias seguidos, nota média, melhor nota, melhor tempo e tempo médio, e o calendário das últimas 12 semanas, de segunda a domingo, com a cor pela nota (até 25%, 50%, 75% e acima) e borda tracejada no dia começado e não terminado. Os dias seguidos de agora contam até hoje, ou até ontem enquanto hoje não terminou.
- Estatísticas (Goal 6, passo 22): o mesmo histórico aparece como cartão "Desafio do dia" na tela do jogador do Ranking, só no jogador marcado como Você (o desafio é deste aparelho) e só com algum dia jogado. A taxa de acerto por modo do Treino fica para quando houver os contadores do Treino.

## Simulador de eficiência (spec simulador.md Goals 1, 3, 4, 5, 6 e 10, passo 24)

- Cartão "Simulador" no Aprender, depois dos modos do Treino, com o "?" que explica o modo. Joga uma mão sozinho: compra, descarta e vê a cor do descarte, até o fim da mão.
- Começo: "Mão aleatória" (13 pedras do muro embaralhado, o app compra a 14ª) ou "Mão específica" em MPSZ, com 13 pedras (o app compra a 14ª) ou 14 (já na vez de descartar), no máximo 4 de cada. O 5 vermelho vira 5. Erros com texto: não deu para ler, quantidade errada, mais de 4 iguais, indicador sem cópia sobrando. O exemplo da spec, `1124458m268p488s44z`, tem 15 pedras e por isso não carrega.
- "Jogar esta mão" na folha da correção do Melhor descarte, do Descarte iishanten e das Pedras úteis do Treino abre o Simulador com aquela mão (opções padrão). Voltar devolve à mesma pergunta. No Desafio do dia não aparece: o cronômetro do dia corre com a tela aberta.
- Opções: Duração "Partida real (18 compras)" (padrão) ou "Até tenpai". Contexto: vento da rodada (Leste ou Sul), vento do assento e indicador de dora, cada um sorteado por padrão ou escolhido. "Mostrar dicas antes" (desligado por padrão): as melhores pedras brilham antes de escolher e aparece o Desfazer.
- Muro: as 136 pedras menos a mão, embaralhadas por uma semente (a mesma semente e a mesma mão dão as mesmas compras). O indicador sai do muro morto, que guarda 14 pedras. O muro vivo tem 109 pedras na mão aleatória.
- Fim da mão: tsumo quando a compra completa a mão (mesmo em tenpai na partida real, que segue até a 18ª jogada), tenpai no "Até tenpai" assim que o descarte deixa a mão em tenpai, e tenpai ou noten na 18ª jogada da partida real ou no fim do muro. No tsumo, "Ver pontuação" mostra o resultado do motor da Calculadora (mão fechada, sem Riichi nem honba), só para ler.
- Cor do descarte (Goal 4): compara com todos os descartes da mão de 14, menor shanten primeiro e depois mais pedras úteis. 🟩 Melhor escolha: mesmo shanten e as mesmas pedras úteis da melhor (empate no topo é 🟩 para todas). 🟨 Boa, mas não a melhor: mesmo shanten, menos pedras úteis. 🟥 Recuou: shanten maior que o da melhor. Cada cor tem ícone (✓, ~, ✕).
- Pedras úteis (Goal 10): cada pedra que baixa o shanten vale as cópias que restam, 4 menos as da mão, as dos próprios descartes (com o deste turno) e o indicador de dora. Chiitoitsu e Kokushi contam no shanten, como no motor do analisador.
- Furiten: o aviso "Cuidado com furiten" aparece quando a melhor linha fica em tenpai e alguma espera dela já está nos próprios descartes. Longe do tenpai não avisa (com a mão a 5-shanten, quase toda pedra é útil e o aviso virava ruído).
- Tenpai: o cartão do descarte diz "Tenpai! Esperando" com as pedras e a forma da espera (ryanmen, kanchan…).
- Barra da mão: Nova mão (aleatória, com as mesmas opções), Copiar mão (a mão em MPSZ na área de transferência), Carregar mão (volta ao começo com o campo da mão em foco), Desfazer (só com as dicas ligadas) e Analisar (o analisador de descarte do Treino com a mão de 14).
- A pergunta de shanten, o resumo, o código da mão e o XP vieram no passo 25 (seção abaixo).

## Simulador: pergunta de shanten, resumo e XP (spec simulador.md Goals 2, 7, 8 e 9, passo 25)

- Pergunta de shanten antes de começar (obrigatória): a mão aparece com os botões Tenpai, 1-shanten até "5 ou mais", e o contexto da mesa fica só com rodada, assento e indicador. Com 13 pedras, conta a mão antes da primeira compra. Com 14, conta depois do melhor descarte. A resposta abre a folha "Certo! n-shanten" ou "Era n-shanten" com a mão em blocos (os do analisador) e, quando Chiitoitsu ou Kokushi é a forma mais perto, o nome dela. "Começar a jogar" fecha a folha, e a resposta não trava o jogo. Acertar vale 3 XP.
- "Perguntar shanten a cada turno" (desligado por padrão, no começo do Simulador): a cada turno, depois da compra e antes do descarte, a mesma pergunta aparece acima da mão, e a mão e o Descartar ficam travados até responder. A linha "✓ Certo! n-shanten · +1 XP" ou "✕ Era n-shanten" fica no lugar. Acertar vale 1 XP. As respostas (a do começo e as de cada turno) formam a "precisão de shanten" do Perfil.
- Resumo no fim da mão: o resultado (Tsumo no turno n, Tenpai no turno n ou Noten), as contagens 🟩 🟨 🟥, a precisão (verdes sobre o total de descartes), as pedras úteis perdidas por turno, o shanten inicial (Acertou ou Errou) e o XP da mão.
- Pedras úteis perdidas (decisão do usuário em 05/12/2026): o verde não perde nada, o amarelo perde a diferença para a melhor e o vermelho perde todas as pedras úteis da melhor. A média divide pelo número de descartes.
- Pior decisão: a jogada que mais perdeu pedras úteis (a primeira, no empate), com o cartão do histórico e "Rever esta jogada". Rever (decisão do usuário em 05/12/2026) volta a mão para aquele turno, com o histórico até ali, e dali em diante a mão não dá XP nem conta no Perfil. Tudo verde: sem pior decisão.
- "Jogar de novo a mesma mão" repete a semente, a mão e o contexto (as mesmas compras), com a pergunta de shanten de novo, sem XP e sem contar no Perfil. "Nova mão" fica na barra da mão.
- Compartilhar manda `Riichi Manager · Simulador · 🟩x 🟨y 🟥z · resultado` pela folha do celular, ou copia o texto quando não há folha.
- Código da mão (decisão do usuário em 05/12/2026, no lugar do link da spec, para não mexer na navegação): "Copiar código" no resumo copia um texto curto com a semente e, quando não são os padrões, a mão em MPSZ, o vento da rodada, o do assento e o indicador (`semente-mão-rodada-assento-indicador`, sem as partes vazias do fim). No começo do Simulador, o campo "Código da mão" com Abrir monta a mesma mão com as mesmas compras. Código que não dá para ler mostra o erro. Sem área de transferência, o aviso mostra o código para copiar à mão.
- XP (Goal 9): descarte 🟩 2, 🟨 1, primeiro tenpai da mão +10, tsumo +20, mão terminada com precisão de 80% ou mais +15, shanten inicial certo 3 e shanten do turno certo 1. Tudo entra pelo acerto do Treino e soma no mesmo limite de 150 XP por dia. Cada ganho tem a chave da semente e do turno, então abrir o mesmo código de novo não paga duas vezes.
- Mão "oficial": só ela dá XP e conta no Perfil. Deixa de ser oficial com "Mostrar dicas antes" ligado (desde o começo), ao jogar de novo a mesma mão e ao rever uma jogada. Fora da mão oficial, o resumo diz "Sem XP nesta mão: dicas ligadas, mão repetida ou jogada revista".
- Perfil: o cartão Simulador (antes das Conquistas) mostra mãos jogadas, precisão média, melhor precisão, taxa de tenpai (mãos que terminaram em tenpai ou tsumo) e precisão de shanten. Some enquanto não há mão nem resposta. Os números ficam em `riichi-treino-v1` e vão junto no arquivo de progresso (exportar e importar). Arquivo sem esses números deixa os daqui como estão.

## Mãos salvas (spec gamificacao.md Goal 7, salvar e modelo, passo 26)

- O resultado da Calculadora de Mão do Riichi ganhou um marcador no cabeçalho, ao lado de Compartilhar: "Salvar mão". É a única mudança na calculadora. Só o Riichi (decisão do usuário em 07/12/2026): o modelo da spec é de han e fu, e o MCR ficou no ROADMAP.
- Aparece em todo resultado válido, também na calculadora aberta por uma partida (decisão do usuário em 07/12/2026). Some no chombo e na mão sem Yaku.
- Tocar abre a folha "Salvar mão" com "De onde é a mão?" (Partida real ou Estudo) e uma nota opcional (adversários, mesa, até 80 letras). Aberta por uma partida, a folha já vem em Partida real. Na calculadora solta, vem em Estudo. Depois de salvar, o marcador fica cheio, diz "Mão salva no Perfil" e não salva de novo até o próximo cálculo.
- Guarda o resultado como foi mostrado, só para ler: a mão fechada sem a pedra da batida e as chamadas em MPSZ, a pedra da batida, ron ou tsumo, os ventos, Riichi, as doras (Dora, Ura-dora e Aka dora, fora da lista de Yaku), os Yaku com o han, han, fu, pontos (com o honba), o patamar (Mangan a Yakuman), a espera e a data.
- Espera: a da conta de fu quando ela vale fu (kanchan, penchan, tanki). Senão, a melhor forma da pedra da batida, como no analisador (ryanmen antes de shanpon). Chiitoitsu é tanki. Batida numa chamada: pon e kan são shanpon, e o chi diz kanchan, penchan ou ryanmen pela posição.
- Até 50 mãos por Perfil. Com 45 ou mais, a folha avisa quantas já são. Passando de 50, a mais antiga sai.
- Perfil: o cartão "Mãos salvas" (depois do Simulador) mostra quantas são de 50 e as 5 mais novas, com "Ver todas". Cada mão tem as pedras (a da batida contornada, as chamadas à parte), o patamar com han e fu e os pontos, ron ou tsumo, Riichi, Partida real ou Estudo, a data, os Yaku e a nota. A lixeira pede confirmação e apaga só aquela mão. Sem mão salva, o cartão explica onde salvar.
- As mãos salvas ficam no Perfil (`maosSalvas` de `riichi-perfil-v1`) e vão no arquivo de progresso com ele. Mão que não dá para ler, no aparelho ou num arquivo, fica de fora sem apagar as outras.
- O XP e "Seu jogo" vieram no passo 27 (seção abaixo). Salvar não mexe nas conquistas.

## Seu jogo e XP das mãos salvas (spec gamificacao.md Goal 7, passo 27)

- Só as mãos salvas como Partida real contam em Seu jogo e no XP (decisão do usuário em 07/12/2026). As de Estudo ficam só na lista. A folha de salvar explica isso embaixo da escolha.
- "Seu jogo" aparece no Perfil (depois do Simulador, antes das Mãos salvas) e nas Estatísticas, na tela do jogador do Ranking marcado como Você (as mãos salvas são deste aparelho, como o Desafio do dia). Some enquanto não há mão de Partida real.
- Números: mãos vencidas, % por tsumo (o resto é ron), % com Riichi, % fechadas (Kan fechado não abre a mão), han médio (sem as mãos de Yakuman, que não têm han), pontos médios, doras por mão (Dora, Ura-dora e Aka dora somadas), Mangan ou mais, Haneman ou mais e Yakuman.
- Maior mão: a de mais pontos (a primeira, no empate), com o patamar. Yaku mais raro: o de mais han que a pessoa já fez (Yakuman primeiro) e, no empate, o que apareceu menos. Yaku mais frequentes: os 5 que mais apareceram, com quantas vezes. As doras não entram nos Yaku.
- "Suas esperas": ryanmen, kanchan, penchan, shanpon e tanki, com uma barra e quantas mãos bateram com cada uma ("Outra" só quando existe).
- XP (só Partida real): salvar 10, Mangan +20, Haneman +30, Baiman +40, Sanbaiman +60, Yakuman +150 (Kazoe conta como Yakuman), cada Yaku feito pela primeira vez +25 (uma vez por Yaku, para sempre) e batida com espera ryanmen +5. Tudo soma no limite de 100 XP por dia das mãos salvas, separado do Treino.
- A mesma mão (mesmas pedras, mesma batida e mesmas chamadas) salva de novo no mesmo dia não dá XP de novo, nem depois de apagar. Apagar não tira o XP já ganho. Depois de salvar, o leitor de tela anuncia o XP ganho junto com "Mão salva no Perfil".
- As conquistas da spec para as mãos salvas (Primeiro Mangan, Yakuman!, Colecionador e Mão de ouro) não entraram: conquista nova só com aprovação do usuário. Estão no ROADMAP.
- As mãos salvas vão no arquivo de progresso dentro do perfil (exportar e importar), desde o passo 26.

## Conquistas e arquivo de progresso (spec gamificacao.md Goal 6 e "Storage", 8.6.0)

- 126 conquistas no estilo dos troféus de Xbox e PlayStation (pedidos do usuário em 03/12/2026: começou com o número de um jogo de console e depois ficou mais ambicioso), com níveis Bronze (42), Prata (41), Ouro (42) e uma Platina. A Platina sai quando todas as outras estão ganhas, mas dos 57 Yaku locais (regras da casa que nem toda mesa liga) ela pede só um, qualquer um (decisão do usuário em 03/12/2026). Sem os Yaku locais, são 69: Bronze (26), Prata (22), Ouro (20) e a Platina.
- Tutorial e rank (decisão do usuário em 03/12/2026: só as que dá com o que o app tem): Primeiro passo (um módulo do Tutorial), Pronto para jogar (a Parte 1 do Tutorial do Riichi, os módulos antes da primeira parte com marco), Livro do Riichi (todos os módulos do Riichi), Livro do MCR (o Tutorial do MCR sem a parte opcional), Adepto (chegar a Adepto 1) e Especialista (chegar a Especialista 1). Ganhas quando o XP muda (inclusive o retroativo da abertura), com a data do dia.
- Partidas: Primeira vitória (uma mão por ron ou tsumo), 10, 20 e 50 rons, 10 tsumos, Mangan, Haneman, Baiman e Sanbaiman (uma mão daquele patamar ou maior), Primeiro Yakuman (Kazoe conta), Nagashi Mangan, 1º lugar numa partida, 10 partidas em 1º e De virada (começar a última mão da partida com menos pontos que todos os outros e terminar em 1º), Oito honba (Ouro: vencer uma mão com 8 honba ou mais na mesa, o Paarenchan de algumas regras locais, pedido do usuário em 03/12/2026) e Dora flamejante (Prata: vencer uma mão em que a regra Dora flamejante contou, ou seja, com a regra e o Aka dora ligados, um indicador 5 vermelho e dora dele na mão, sem Eclipse).
- Yaku: uma para cada Yaku que não é Yakuman (26). Haku, Hatsu, Chun e os ventos da rodada e do assento contam juntos como Yakuhai. Os mais raros valem Prata ou Ouro.
- Eclipse (decisão do usuário em 03/12/2026: conquistas próprias, as outras valem em qualquer partida): terminar uma partida com o Dora Eclipse ligado, ganhar uma mão com Sombra numa partida com Eclipse e terminar uma partida com Eclipse em 1º.
- Mahjong Chinês (pedido do usuário em 03/12/2026: só jogar e usar a calculadora): Mesa chinesa (um placar do MCR finalizado com o "eu" na mesa, com a data em que terminou) e Calculadora chinesa (calcular uma mão válida na calculadora do MCR). Depois, as faixas de fan (pedido do usuário em 03/12/2026, no papel do Mangan, Haneman e outros): vencer uma mão de 8 (Bronze), 16 (Bronze), 24 (Prata), 32 (Prata), 48 (Ouro), 64 (Ouro) e 88 fan (Ouro) ou mais. Conta o fan total das mãos que o "eu" venceu nos placares do MCR e das mãos marcadas como suas na calculadora chinesa.
- Mãos batidas (pedido do usuário em 03/12/2026): 50 e 100 (Bronze), 200 e 300 (Prata), 500 e 1000 (Ouro) mãos suas escolhidas em "De quem é a mão?" na finalização das calculadoras do Riichi e do Chinês, somadas.
- Yaku locais (pedido do usuário em 03/12/2026): uma conquista para cada um dos 57 Yaku locais, num grupo próprio. Nível pelo valor: 1 e 2 han Bronze, mais de 2 han e Mangan Prata, Yakuman e duplo Ouro. Saem das mãos montadas na calculadora nas partidas e das marcadas como minhas, só quando o Yaku local está ligado nas regras. A Platina pede só um deles.
- "De quem é a mão?" (pedido do usuário em 03/12/2026, no lugar do "Essa mão é minha"): na finalização da calculadora solta, do Riichi e do Chinês, uma seção depois das Condições especiais, com o botão que mostra a dona da mão e o "?" que explica o porquê. Vem em Ninguém, e mão de Ninguém não conta para ninguém. O botão abre a escolha de jogador, com você no topo, os 4 últimos escolhidos nesta seção, os favoritos e todos, e dá para criar um jogador ali. Tocar de novo em quem já está escolhido volta para Ninguém. Escolher você põe a mão no seu perfil quando o resultado abre (e só se a mão for válida) e conta para todas as conquistas de mão: mãos batidas, Yaku, patamar, Yaku locais, Oito honba, Dora flamejante e fan. Não conta como vitória nem colocação, que são das partidas. Não aparece quando a calculadora é aberta pela partida ou pelo Placar, onde a mão já é de quem venceu. Voltar a Ninguém e calcular de novo a mesma mão tira a mão do perfil, mas a conquista que ela deu fica. Calcular de novo a mesma mão não conta duas vezes. O botão volta a Ninguém quando a mão é desmontada (Riichi) ou ao voltar para a montagem e limpar (Chinês). Escolher outro jogador guarda a mão num perfil fantasma dele (decisão do usuário em 03/12/2026), que não aparece em lugar nenhum por enquanto e guarda até 100 mãos por jogador, saindo a mais antiga. Ele existe para alimentar depois as estatísticas do Ranking. Trocar a dona e calcular de novo a mesma mão tira a mão de quem tinha antes. Sem o "eu" escolhido no Perfil, você não aparece no topo, mas dá para escolher qualquer jogador.
- No app (pedido do usuário em 03/12/2026): Foto da mão (salvar ou compartilhar a imagem de uma mão) e Nas redes (enviar a imagem pela folha de compartilhar do celular). O app não sabe se a imagem foi postada, por isso Nas redes conta o envio pela folha de compartilhar. Baixar a imagem conta só a Foto da mão.
- As conquistas de ação (Calculadora chinesa, Foto da mão e Nas redes) saem na hora em que a pessoa faz a ação, com a data do dia e o aviso "Conquista desbloqueada", sem depender do "eu".
- As conquistas de partida contam as partidas finalizadas do jogador escolhido em "Quem é você nas partidas?", no Editar do Perfil, no topo do formulário desde 05/12/2026 (antes vinha depois do Clube, decisão do usuário em 03/12/2026). A escolha vale na hora, sem esperar o Salvar, e Cancelar não a desfaz. Esse é o único lugar do app que marca o "eu" a partir da tela de um jogador: o botão "Este sou eu" saiu da tela do jogador do Ranking, para não marcar em dois lugares (o menu da lista de Jogadores continua). Tocar abre a folha de escolher jogador das partidas (busca, Últimos jogados com você primeiro e Todos), só para escolher: sem estrela de favorito e sem "+ Novo jogador". Tocar em você de novo volta para "Ninguém". Sem jogador cadastrado, a folha pede para cadastrar o nome em Jogadores. Ron, tsumo, patamar, Nagashi, colocação e virada saem de qualquer partida do Riichi, também das registradas à mão (só a colocação) e das antigas com o mão a mão podado (vitórias e maior mão do resumo). O Yaku e a Sombra só saem de mão montada na calculadora, que guarda a lista de Yaku. Mesas de W.O. não jogadas não contam. Dos placares do MCR, contam a Mesa chinesa e o fan das mãos que o "eu" venceu. O honba de cada vitória sai do evento da partida, e os Yaku locais e a Dora flamejante da mão montada (com as regras guardadas nela).
- Partidas já registradas contam (decisão do usuário em 03/12/2026): a conquista fica com a data da partida em que saiu. Na abertura do app e ao trocar o "eu", entram sem aviso. Ao finalizar ou mudar uma partida depois disso, aparece "Conquista desbloqueada: nome" (ou "N conquistas desbloqueadas").
- Depois de ganha, a conquista não some, mesmo que o progresso mude, o "eu" mude, a partida seja apagada ou um arquivo importado não a tenha mais alcançada.
- O Perfil lista todas: um troféu por nível com o anel de progresso, a Platina e os grupos (Partidas, Yaku, Eclipse, Mahjong Chinês, No app e Tutorial e rank) que abrem e fecham. As ganhas mostram o nível e a data, as outras o nível, o que falta e um cadeado.
- Exportar progresso gera `riichi-manager-progresso-AAAA-MM-DD.json` com o perfil (nome, XP, eventos, conquistas) e o progresso do Tutorial. É separado do backup de partidas.
- Importar progresso substitui, não junta (decisão do usuário em 03/12/2026): depois de confirmar, o perfil e o Tutorial deste aparelho viram os do arquivo. Antes, uma cópia dos dois como estavam fica guardada no aparelho (`riichi-progresso-antes-de-importar`). Arquivo sem Tutorial deixa o Tutorial daqui zerado (a cópia guarda o anterior). Depois de importar, o XP retroativo dos módulos do arquivo é aplicado.
- Arquivo que não é JSON, que não é de progresso (como o backup de partidas), de versão mais nova do app ou incompleto é recusado com o motivo, sem mexer em nada.

## Analisador de descarte (pedido do usuário em 01/12/2026)

- Shanten: −1 completa, 0 tenpai, n = n-shanten. Vale o menor entre a forma padrão (4 grupos + par, cada meld é um grupo pronto), Chiitoitsu e Kokushi, os dois últimos só com a mão fechada (kan fechado conta como meld).
- n-shanten perfeito (Riichi Book 1, cap. 1, pedido do usuário): 1-shanten perfeito é o 1-shanten em que toda compra útil deixa escolher uma espera de dois lados ou mais e a mão também avança por pon (dois pares). 2-shanten perfeito é o 2-shanten em que toda compra útil pode virar um 1-shanten perfeito e que aceita pon. Só a forma padrão, não Chiitoitsu. Aparece na linha de status e na lista ("1-shanten perfeito").
- Segurança no analisador (Riichi Book 1, cap. 6, tabela 6.4): os descartes de Shimocha, Toimen e Kamicha contam como visíveis e dão segurança. A Mesa (geral) guarda as pedras vistas sem dono: contam como visíveis e nunca dão segurança. Contra cada jogador com descarte marcado ou em riichi, cada opção ganha um ranque. 100% genbutsu. Honra pela quantidade de cópias fora da sua mão (1ª B, 2ª A, 3ª AA, 4ª AAA). Uma espera ryanmen que venceria com a pedra cai pelo suji (a outra ponta é genbutsu) ou pelo kabe (4 cópias de uma pedra do meio visíveis, contando a sua mão). Todas caídas: terminal suji A+ a AAA, sem chance BBB, suji 4/5/6 BBB, 2/8 BB+, 3/7 BB-, uma chance (3 cópias) BB-. Senão terminal CC, não-suji 2/8 DDD, 3/7 DD, 4/5/6 D. Aka conta como o 5 comum. Sem turno, não há genbutsu pós-riichi nem uma chance cedo/tarde.
- Defesa contra riichi (cap. 6.3): cada jogador (menos a Mesa) tem o botão Riichi. Com alguém em riichi, vale a pior segurança contra quem está em riichi. Tenpai segue atacando. 1-shanten pede ranque C ou melhor, 2-shanten ou pior pede B ou melhor. Se o melhor descarte não passa, troca pelo melhor do mesmo shanten que passa (Defesa). Se nenhum passa, desiste (betaori) e recomenda a pedra mais segura. Desistindo, o conselho de riichi some. A exceção do mangan garantido em 1-shanten não entra.
- Alcance (pedido do usuário, 01/12/2026): análise completa (descarte recomendado, espera, perfeito, riichi, defesa) só de tenpai a 2-shanten. De 3-shanten para cima (pedido do usuário), a linha avisa o shanten e quantos tipos de pedra da mão pioram o shanten se descartados, e mostra as pedras isoladas (número sem vizinha do mesmo naipe a até duas casas, ou honra sozinha), sem recomendar descarte nem brilho. As isoladas vêm na ordem de descarte: sem ninguém em riichi, pelo valor (honras, 1 e 9, 2 e 8, 3 a 7) e, no empate, a mais perigosa primeiro, pela pior segurança contra quem tem descarte marcado. Com alguém em riichi, a mais segura primeiro. Na linha aparecem até 3. A folha abre normalmente, para marcar descartes e riichi, e mostra todas com o ranque. D, DD e DDD ganham contorno vermelho.
- 13 pedras (pedido do usuário, 01/12/2026): antes da compra, com 13 pedras na montagem, a linha mostra o shanten (com 1 ou 2-shanten perfeito), quantas pedras a mão aceita (as que baixam o shanten, descontando mão, melds, indicadores e seus descartes) e, no tenpai, a forma da espera e quantas pedras vencem. Só informa: não abre a folha nem recomenda descarte, e vale em qualquer shanten.
- Descarte automático (pedido do usuário, 01/12/2026): com o analisador ativo (14 pedras que não fecham a mão), tocar numa pedra da mão a tira e a coloca nos seus Descartes da calculadora (até 18, em ordem), que contam no furiten e nas pedras que restam. Com a mão completa ou fora do analisador, tocar só tira a pedra, como antes.
- Desfazer o descarte (pedido do usuário, 01/12/2026): depois do descarte automático aparece "Descartou X · Desfazer" por 6 segundos. Desfaz só o último: devolve a pedra à mão na mesma posição, com o selo de compra se era a compra, e a tira dos Descartes. Some antes se a mão mudar de outro jeito (outra pedra entra ou sai).
- Selo de espera sem yaku na montagem (pedido do usuário, 01/12/2026): com a mão fechada, "Sem yaku" vira "Só riichi/tsumo" (vitória por ron) ou "Só riichi" (vitória por tsumo), porque a mão ainda vence assim. Com a mão aberta continua "Sem yaku". O título de mão inválida (14 pedras sem yaku) não muda.
- Seus descartes na folha (pedido do usuário, 01/12/2026): Você é um botão igual ao dos outros jogadores, que abre o mesmo teclado. Tocar numa pedra do teclado acrescenta um descarte em `mao.descartes` (em ordem, até 18), tocar numa pedra da grade anula aquele descarte e a lixeira limpa todos. Eles nunca entram na Mesa (geral), que é só para pedras vistas sem dono.
- Rio da mesa (pedido do usuário): ao abrir a Mesa (geral), antes do teclado aparece o rio inteiro, uma linha por jogador (Você, Shimocha, Toimen, Kamicha e Sem dono, que são as pedras da própria Mesa geral).
- Compra no rodapé (pedido do usuário): com 14 pedras que não fecham a mão, o rodapé do teclado mostra "Mudar pedra da compra" (curto: "Mudar compra") no lugar de "Mudar pedra da batida", e Finalizar mão (e Calcular) some. O Enter da notação também não finaliza.
- Teclado no tenpai (decisão do usuário, 01/12/2026): com 13 pedras em tenpai, a calculadora segue liberando só as pedras que vencem. O analisador vale para as mãos que ainda não estão em tenpai com 13 pedras (1-shanten ou mais), onde o teclado é livre.
- Com o analisador ativo (14 pedras) e a mão ainda incompleta, a 14ª pedra é a compra, não a batida: o selo diz "Compra". Ao fechar volta a "Batida" (pedido do usuário).
- Forma da espera no tenpai: cada pedra que completa recebe a melhor forma em que entra (ryanmen > shanpon > kanchan > penchan > tanki). Três tipos ou mais é Múltipla (sanmenchan, nobetan longo, entotsu). Com dois, ryanmen se algum for ryanmen, shanpon se os dois forem, senão Múltipla.
- Ukeire: pedras que baixam o shanten, com restantes = 4 − cópias visíveis. Visíveis: a mão, os próprios melds, os indicadores de dora, os próprios descartes e os descartes e chamadas dos outros jogadores. A pedra descartada conta como visível (vai para o rio).
- Ordem dos descartes: menor shanten, mais ukeire, melhor espera um passo à frente (no tenpai, ryanmen ou múltipla; em 1-shanten, a parte das compras úteis que leva a espera boa), mais pedras de melhoria (não baixam o shanten mas aumentam o ukeire; só em tenpai e 1-shanten, entre empatadas do topo) e, por fim, guardar dora, aka dora e pares de valor.
- Desempate pelos cinco blocos e prioridades de bloco (Riichi Book 1, cap. 2, e pedido do usuário em 01/12/2026), depois de valor. Fica a pedra com mais força: perto (até duas casas) de dora ou aka; parte de ryanmen > ryankan (246) > kanchan do meio (35, 46, 57) > kanchan da ponta (13, 24, 68, 79), em degraus maiores que o valor da pedra; parte de um par quando a mão tem 1, 2 ou 4+ pares (2 pares > 1 par, 4 pares > 3 pares: com 3 pares o par vale pouco); e o valor da pedra solta, 3 a 7 > 2 e 8 > 1 e 9 > honras. Diferença do livro: no exercício 4 do cap. 2 o livro solta o 9p e guarda a honra como pedra segura, e pela ordem do usuário sai a honra. Os outros exercícios do capítulo seguem batendo.
- Segurança no desempate (Riichi Book 1, cap. 2.3, pedido do usuário em 01/12/2026): com descartes de Shimocha, Toimen ou Kamicha marcados, mesmo sem riichi, a pedra mais segura (pior ranque da tabela 6.4 contra quem tem descarte) vence o empate, depois do valor e antes da força no bloco. Sem descartes marcados o critério não pesa.
- Cinco blocos na folha (pedido do usuário): o cartão do melhor descarte mostra a mão depois do descarte dividida em blocos, como nos sites de eficiência: trincas e sequências, pares, ryanmen, penchan, kanchan e soltas, na divisão de menor shanten (no empate, mais grupos prontos e menos soltas), com quantos blocos ficam.
- Ventos nos Ajustes (pedido do usuário): o seu vento e o vento da rodada aparecem na folha com o mesmo seletor da finalização e mudam a `Mao`. Eles decidem os pares de valor (Yakuhai), o alvo Yakuhai e o conselho de riichi.
- Motivo: a folha mostra o primeiro critério que separou a melhor opção da segunda (avança, aceita mais, eficiência, espera, melhoria, valor, segurança, bloco ou yaku sem riichi).
- Riichi ou dama (Riichi Book 1, cap. 5), só no tenpai de mão fechada e pelo melhor descarte, calculado pela calculadora como ron sem riichi (dora dos indicadores somada à parte, o aka já vem no han). Em ordem: (1) com yaku e valor mínimo de ron ≥ 7.700 (5.200 sem aka) → dama, mão valiosa. (2) Chiitoitsu → riichi (destaca quando espera o dora). (3) Sem yaku: riichi se tem dora, espera boa, é oya ou restam 3+ pedras, senão voltar a 1-shanten em vez de ficar em tenpai sem riichi. (4) Com yaku e só 1 ou 2 pedras vivas → dama. (5) Senão riichi (espera boa ou han além do riichi). Espera boa = 2 tipos ou mais e mais de 4 pedras vivas. Fora do alcance (sem turno, placar ou leitura da mesa): primeiro lugar no Sul-4, espera genbutsu de quem chama atenção, esperar melhoria nos primeiros turnos e armadilha-suji.
- Espera única (Riichi Book 1, cap. 5): entre tenpais de espera única, vale honra, depois terminal, 2/8, 3/7 e por último 4/5/6.
- Prioridade Valor: cada dora, aka ou par de valor descartado pesa como 4 pedras de ukeire a menos. Velocidade usa o valor só no último desempate.
- Desempate por yaku (Riichi Book 1, cap. 1, exemplo do ryankan, pedido do usuário): em 1-shanten, entre as opções empatadas com a melhor em ukeire, vence a que tem mais compras úteis que deixam tenpai com yaku de ron sem contar o riichi (Pinfu, Tan'yao, Yakuhai…). Fica acima da qualidade de espera e do 1-shanten perfeito. Conferido pela calculadora (`desempateYaku.ts` na interface). Ex.: 4m05m789m245667p77s descarta o 5m, não o 2p.
- Alvos (Mirar em): Eficiência (padrão), Hon'itsu, Chin'itsu, Tan'yao, Chiitoitsu, Toitoi, Yakuhai, Sanshoku e Ittsu. Pedras que não servem ao alvo são peso morto, e o shanten nunca fica abaixo de quantas delas ainda precisam ser trocadas. Hon'itsu e Chin'itsu escolhem o melhor naipe. Alvo impossível (Chiitoitsu aberto, meld de outro naipe, chi no Toitoi) mostra "impossível". Sanshoku e Ittsu (Riichi Book 1, cap. 3): as três sequências ficam fixas, cada pedra delas que falta é uma compra a mais e o resto da mão completa o último grupo e o par. Sanshoku escolhe a melhor sequência (mostra "(345)"), Ittsu o melhor naipe. Um chi aberto conta se for uma das sequências, e mais de um meld fora delas torna o alvo impossível. Com um alvo de yaku, o empate no alvo se resolve pela eficiência pura (shanten e ukeire), como nos exemplos Sanshoku 1 e 2 do livro. Com alvo, a folha compara: "Eficiência: 1-shanten · Hon'itsu (Sou): 4-shanten".
- Yakuhai: dragões, vento da rodada e vento do assento.
- Avisos: furiten (a espera do tenpai está nos próprios descartes), tenpai sem yaku (mão aberta, pela calculadora: só vence com Haitei, Houtei, Rinshan ou Chankan) e descarta dora.
- Limite dito na tela: a sugestão considera eficiência e valor, não defesa. Sanma: 2m a 8m nunca entram no ukeire, e não há Toimen.

## Quiz (spec quiz.md, passos 08 a 10)

- O Quiz é uma tela própria, aberta pelo cartão Quiz do Aprender (decisão do usuário em 02/12/2026), fora do Tutorial, que não tem mais perguntas. No modo Chinês o cartão fica "Em breve", como o Treino, porque o banco é das regras do Riichi (decisão do usuário em 08/12/2026).
- Banco: 9 capítulos, 25 níveis e 145 perguntas. São as 120 do arquivo das specs e 25 das que estavam no fim dos módulos do Tutorial (decisão do usuário em 03/12/2026: guardar para o Quiz, sem repetir). Ficaram de fora 8 do Tutorial que perguntavam o mesmo que uma das novas: Norte não vale Yakuhai para o Sul na rodada do Leste, Pinfu com par de dragão, ron em furiten, tsumo em furiten, Mangan por tsumo, dora do indicador Chun, dora do indicador 9 de Pin e a reposição do kan. As do Tutorial entraram nos níveis do assunto, e duas viraram nível novo: 1-4 Começo e fim da mão (dados, muro morto, oya) e 8-3 Defesa (defender, meio suji, armadilha e pedra sem chance).
- Regras usadas nas respostas: kuitan permitido, kuikae proibido, 3 Aka dora (um 5 vermelho de cada naipe) e Chiitoitsu com 7 pares diferentes.
- Perguntas de múltipla escolha têm as opções embaralhadas a cada rodada. As de V ou F respondem com Sim e Não quando a frase é uma pergunta, e com Verdadeiro e Falso quando é uma afirmação.
- Depois de cada resposta, a folha mostra certo ou errado, o XP, a resposta certa (no erro) e a explicação. No fim do nível, o resultado mostra os acertos, a porcentagem e cada pergunta com ✓ ou ✗.
- XP (spec gamificacao.md Goal 3): o primeiro acerto de cada pergunta vale 10 × a dificuldade (10, 20 ou 30), uma vez só. Acertar de novo uma pergunta já acertada vale 2 XP, até 50 XP por dia (decisão do usuário em 08/12/2026). Cada estrela nova do nível vale 10, 20 e 30 XP, uma vez só, e passar no Teste Geral de um capítulo vale 100 XP, uma vez só.
- Progressão (spec quiz.md Goal 4): os níveis abrem em sequência por todos os capítulos, e o seguinte abre quando o anterior passa com 70%. O primeiro nível de um capítulo abre com o último do capítulo anterior. Estrelas pela melhor porcentagem do nível: 1 com 70%, 2 com 90% e 3 com 100% (decisão do usuário em 08/12/2026). A melhor porcentagem e as estrelas nunca baixam.
- Teste Geral: um por capítulo, com 8 perguntas sorteadas de todos os níveis dele. Abre quando todos os níveis do capítulo passaram e não trava o capítulo seguinte (decisão do usuário em 08/12/2026). Passa com 70%, e depois de passar fica passado.
- Zerar progresso do Quiz: pede confirmação, tranca os níveis de novo, apaga estrelas, Testes Gerais e a taxa de acerto. O XP ganho fica, e as perguntas já acertadas continuam valendo só a repetição.
- Perfil: no modo Riichi, o Resumo mostra a taxa de acerto no Quiz (todas as respostas), os níveis passados e as estrelas, sobre o total do banco. O progresso do Quiz vai no arquivo de progresso, e importar troca o deste aparelho pelo do arquivo (arquivo sem Quiz deixa o daqui).
- Os textos do banco seguem a convenção do app: nomes de Yaku e patamares com maiúscula (Tan'yao, Mangan), e ron, tsumo, dora, pon, chi, kan e yaku em minúscula no meio da frase. Token sem pedra (como `[10s]` ou `[1]` sem naipe) virou texto.
