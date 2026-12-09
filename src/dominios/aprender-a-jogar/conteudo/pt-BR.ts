/**
 * Guia Aprender a jogar em pt-BR: um livro em cinco partes. Primeiras partidas
 * (das pedras ao fim da partida, para jogar sem contar pontos), Para ir além
 * (yaku, chombo e honba, ainda sem pontos), Pontos (pontos, dora e kan),
 * Aprofundando (mais regras) e Estratégia, com glossário e créditos.
 *
 * É a versão longa das ajudas do app (botões "?", Glossário do Guia de bolso,
 * cartões de yaku): mesmo vocabulário e mesmo tom. Onde o app já tem o dado
 * (valores dos patamares, han dos yakus, verbetes do glossário), ele vem de
 * lá, para os dois nunca divergirem.
 *
 * Quando um texto adianta um assunto, ele diz onde: `{{onde:<id do módulo>}}`
 * vira "Parte N, Módulo M (Título)" (ver `trocarReferencias`), então a
 * referência acompanha a ordem do livro. Os textos não citam telas do app,
 * menos o Sorteador, que o próprio guia abre no sorteio dos ventos.
 */
import { BASE_PATAMAR } from '@/compartilhado/mahjong/pontuacao'
import { KAZOE_NOTE } from '@/dominios/calculadora-mao/logica/yakus'
import {
  ARTIGO_SUJI,
  criarAuxiliares,
  criarBuscaModulo,
  criarModuloRegras,
  hanYaku,
  trocarReferencias,
  type TopicoRegras,
} from './auxiliares'
import type { ConteudoTutorial, TermoGlossarioGuia, TutorialModule, TutorialPart } from './tipos'

const { pontos, linhaPatamar, grupoYakus, doGlossario, simNao, tabelaYakusLocais } = criarAuxiliares('pt-BR', {
  sim: 'Sim',
  nao: 'Não',
  cabecalhoYakus: ['Yaku', 'O que pede', 'Fechada', 'Aberta'],
})

const modulos: TutorialModule[] = [
  {
    id: 'pedras',
    number: 1,
    title: 'As pedras',
    cover: 'Conheça as 136 pedras do jogo.',
    pages: [
      {
        id: 'naipes',
        number: '1.1',
        title: 'Os três naipes',
        termos: ['naipes', 'man', 'pin', 'sou'],
        blocks: [
          {
            type: 'text',
            md: 'São **136 pedras**: 34 tipos, com 4 cópias de cada. Três naipes vão de 1 a 9.',
          },
          // Mesmo formato do Glossário do Guia de bolso: nome, kanji, apelido e o
          // número em cima de cada pedra.
          { type: 'text', md: '**Man** 萬 • Caracteres: números escritos em kanji.' },
          { type: 'hand', mpsz: '123456789m', numbered: true },
          { type: 'text', md: '**Pin** 筒 • Círculos: de um a nove círculos.' },
          { type: 'hand', mpsz: '123456789p', numbered: true },
          { type: 'text', md: '**Sou** 索 • Bambus: o 1 costuma ser um pássaro.' },
          { type: 'hand', mpsz: '123456789s', numbered: true },
        ],
      },
      {
        id: 'honras',
        number: '1.2',
        title: 'As honras',
        termos: ['honras', 'ventos', 'dragoes'],
        blocks: [
          { type: 'text', md: 'Pedras sem número (字牌). Nunca formam sequência.' },
          {
            type: 'text',
            md: '**Ventos** 風牌: Leste (Ton), Sul (Nan), Oeste (Shaa), Norte (Pei).',
          },
          { type: 'hand', mpsz: '1234z' },
          {
            type: 'text',
            md: '**Dragões** 三元牌: Branco (Haku), Verde (Hatsu), Vermelho (Chun).',
          },
          { type: 'hand', mpsz: '567z' },
          {
            type: 'tip',
            md: 'Os nomes em japonês aparecem na mesa, mas não se preocupe com eles agora: Leste, Sul, Branco e Vermelho já bastam para jogar.',
          },
        ],
      },
      {
        id: 'nomes',
        number: '1.3',
        title: 'Nomes que você vai ouvir',
        termos: ['terminais', 'aka-dora'],
        blocks: [
          {
            type: 'text',
            md: '- **Terminais**: os 1 e 9 dos naipes.\n- **Simples**: as pedras de 2 a 8.\n- **5 vermelho** (Aka dora): um 5 especial em cada naipe, que vale bônus.',
          },
          { type: 'hand', mpsz: '19m 19p 19s', caption: 'Terminais', numbered: true },
          { type: 'hand', mpsz: '0m 0p 0s', caption: 'Os cincos vermelhos' },
          {
            type: 'tip',
            md: 'Por enquanto, jogue com o 5 vermelho como um 5 normal do naipe dele. O bônus que ele vale você vai ver na {{onde:dora}}.',
          },
        ],
      },
    ],
    quiz: [
      {
        type: 'quiz',
        question: 'O 9 de Pin é terminal ou simples?',
        hand: '9p',
        options: [{ label: 'Terminal', correct: true }, { label: 'Simples' }],
        answer: 'Terminal. Os 1 e 9 dos naipes são terminais, e os de 2 a 8 são simples.',
      },
    ],
  },
  {
    id: 'mesa',
    number: 2,
    title: 'A mesa',
    cover: 'Monte sua primeira mesa.',
    pages: [
      {
        id: 'sorteio',
        number: '2.1',
        title: 'Sorteando os ventos',
        termos: ['ventos', 'oya'],
        blocks: [
          {
            type: 'text',
            md: 'Antes de tudo, cada jogador precisa de um vento. Ele define o lugar na mesa e quem começa.',
          },
          {
            type: 'text',
            md: '- Quem tira **Leste** é o **oya** (dealer). É ele quem joga os dados e faz o primeiro descarte.\n- Os outros sentam em sentido anti-horário a partir dele: Leste → Sul → Oeste → Norte.',
          },
          {
            type: 'image',
            image: 'mesaVentos',
            alt: 'Mesa vista de cima com os quatro lugares: Leste (o oya) embaixo, Sul à direita, Oeste em cima e Norte à esquerda. Setas vermelhas no meio mostram a ordem da vez: do Leste para o Sul, do Sul para o Oeste, do Oeste para o Norte e do Norte de volta ao Leste.',
            caption:
              'A vez passa para a direita de quem jogou: Leste → Sul → Oeste → Norte. Quando o oya muda, o Leste também passa para a direita: quem era Sul vira o novo Leste.',
          },
          {
            type: 'text',
            md: '**Como sortear**\n- **Com as pedras**: vire para baixo uma pedra de cada vento, embaralhe e cada jogador pega uma.\n- **Com o app**: o Sorteador de Ventos sorteia os quatro ventos na hora, sem separar pedras.',
          },
          { type: 'appLink', tool: 'sorteador', label: 'Abrir o Sorteador de Ventos' },
        ],
      },
      {
        id: 'muro',
        number: '2.2',
        title: 'Embaralhar e montar o muro',
        termos: ['muro'],
        blocks: [
          {
            type: 'steps',
            items: [
              'Espalhem as pedras no centro da mesa e embaralhem bem, todos juntos, do jeito que elas caírem. Depois virem para baixo as que ficaram com a face para cima e embaralhem de leve, para nenhuma virar de novo.',
              {
                md: 'Cada jogador monta à sua frente um muro de ==duas camadas==, com 17 colunas (34 pedras).',
                image: 'muroFileira',
                alt: 'Fileira de 17 colunas de pedras viradas para baixo, cada coluna com 2 pedras empilhadas.',
              },
              {
                md: 'Cada um empurra o seu muro um pouco para o meio da mesa, na sua frente. Os quatro ficam em volta do centro, mas ==não precisam se encostar== nem formar um quadrado perfeito.',
                image: 'muroQuadrado',
                alt: 'Vista de cima: quatro muros em volta do centro da mesa, cada um na frente de um jogador, com um vão em cada canto. Leste embaixo, Sul à direita, Oeste em cima e Norte à esquerda. No meio, o centerpiece com o Leste (東) e, em cada lado, os números dos dados que abrem o muro daquele jogador: Leste 1, 5 e 9; Sul 2, 6 e 10; Oeste 3, 7 e 11; Norte 4, 8 e 12.',
              },
            ],
          },
        ],
      },
      {
        id: 'abertura',
        number: '2.3',
        title: 'Abrir o muro',
        termos: ['oya'],
        blocks: [
          {
            type: 'text',
            md: 'O oya ==sempre joga os dois dados== e soma. O número diz **qual muro abre** e **em que coluna** ele é cortado. É no corte que se separa o muro morto.',
          },
          { type: 'heading', text: '1. Qual muro abre' },
          {
            type: 'text',
            md: 'Conte os jogadores a partir do oya, em ==sentido anti-horário==: o oya é o 1, quem está à direita dele é o 2, o da frente é o 3 e o da esquerda é o 4. No 5 a contagem volta ao oya.',
          },
          {
            type: 'text',
            md: '- **5 ou 9**: o muro do oya.\n- **2, 6 ou 10**: o muro de quem está à direita dele.\n- **3, 7 ou 11**: o muro da frente.\n- **4, 8 ou 12**: o muro de quem está à esquerda.',
          },
          {
            type: 'tip',
            md: '**Com centerpiece** não precisa contar: cada lado dele mostra os números que abrem o muro do jogador sentado ali. É só achar a soma dos dados.',
          },
          {
            type: 'image',
            image: 'mesaDados',
            alt: 'Mesa vista de cima com os quatro muros. Ao lado de cada vento, os números da contagem: Leste 1, 5 e 9; Sul 2, 6 e 10; Oeste 3, 7 e 11; Norte 4, 8 e 12. Os dados no meio somam 5, e o Leste, o próprio oya, está destacado.',
            caption: 'Exemplo: 2 + 3 = 5. A contagem dá a volta e para no próprio oya.',
          },
          { type: 'heading', text: '2. Onde ele abre' },
          {
            type: 'text',
            md: 'Quem montou o muro sorteado olha para ele de onde está sentado e conta as colunas ==da direita para a esquerda==: a coluna da ponta direita é a 1. Conta o mesmo número que deu nos dados e separa o muro logo depois dessa coluna: essa é a ==abertura==.',
          },
          {
            type: 'image',
            image: 'muroContagem',
            alt: 'Um muro de 17 colunas, visto de frente por quem o montou. As 5 colunas da ponta direita estão numeradas: 1 na ponta direita e 5 mais para a esquerda. Uma seta vermelha aponta da direita para a esquerda até o corte da abertura, logo depois da 5ª coluna.',
            caption: 'Dados 5: a coluna 1 é a da sua direita, e o corte vem depois da 5ª.',
          },
          {
            type: 'image',
            image: 'mesaAbertura',
            alt: 'Mesa vista de cima. No muro do Leste, as colunas estão numeradas de 1 a 5, em vermelho, da ponta direita de quem está sentado no Leste para a esquerda, e o muro está cortado depois da 5ª.',
            caption: 'A mesma contagem vista de cima, no muro do Leste.',
          },
        ],
      },
      {
        id: 'muro-morto',
        number: '2.4',
        title: 'O muro morto',
        termos: ['dora', 'muro-morto'],
        blocks: [
          {
            type: 'text',
            md: 'As ==7 colunas logo à direita da abertura== (14 pedras) formam o **muro morto**. Elas não são compradas normalmente.',
          },
          {
            type: 'image',
            image: 'muroMorto',
            alt: 'Muro aberto visto de frente: à esquerda o muro de onde se compra, depois a abertura e, à direita, as 7 colunas do muro morto, numeradas de 1 a 7 a partir da abertura. Na coluna 3, a pedra de cima está virada para cima: é o indicador de dora.',
            caption:
              'De frente para o muro: compras à esquerda da abertura, muro morto à direita, numerado a partir da abertura.',
          },
          { type: 'heading', text: 'Se os dados derem menos de 7' },
          {
            type: 'text',
            md: 'Quando a soma dos dados é menor que 7, sobram à direita da abertura só as colunas que você contou, e elas não bastam. ==O muro morto continua no muro vizinho==, virando a esquina para a direita. Com os dados em 5, por exemplo, o muro morto tem 5 colunas no muro do Leste e mais 2 no muro do Sul.',
          },
          {
            type: 'image',
            image: 'muroMortoCurto',
            alt: 'Mesa vista de cima com os dados somando 5. O muro do Leste está cortado depois da 5ª coluna. O muro morto, com hachura e contorno vermelho, ocupa essas 5 colunas e continua nas 2 primeiras do muro do Sul, dobrando a esquina. O indicador fica na 3ª coluna, ainda no Leste.',
            caption: 'Dados 5: 5 colunas no Leste + 2 no Sul.',
          },
          {
            type: 'tip',
            md: 'Com 7 ou mais, o muro morto cabe inteiro no muro sorteado. De 2 a 6, ele sempre dobra a esquina.',
          },
          { type: 'heading', text: 'Para que serve' },
          {
            type: 'text',
            md: 'São 136 pedras, 4 de cada. Se todas entrassem em jogo, daria para contar o que já saiu e saber exatamente o que falta. As 14 pedras do muro morto ficam fora das compras, então ==ninguém sabe ao certo== quais pedras ainda vão aparecer.',
          },
          { type: 'heading', text: 'O indicador de dora' },
          {
            type: 'text',
            md: 'Agora a contagem é ao contrário da dos dados: conte ==3 colunas da abertura para a direita== e vire para cima a pedra de cima da 3ª. Ela é o **indicador de dora**, que você vai conhecer na {{onde:dora}}.',
          },
          {
            type: 'tip',
            md: 'Algumas pedras do muro morto têm outros usos, que você vai ver na {{onde:kan}}.',
          },
        ],
      },
      {
        id: 'compra',
        number: '2.5',
        title: 'Comprar as pedras',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                md: 'A compra começa ==na coluna logo à esquerda da abertura== (para quem montou aquele muro) e segue ==para a esquerda==, muro após muro, como mostra a seta. O muro morto fica de fora. Visto de cima, as pedras saem do muro no sentido **horário**: o contrário da ordem da vez, que é anti-horária.',
                image: 'mesaCompra',
                alt: 'Mesa vista de cima. O muro do Leste está aberto. Do lado do canto fica o muro morto, com contorno vermelho, dobrando para o muro do Sul. Do outro lado da abertura sai uma seta vermelha que segue pelo muro do Leste e depois pelo do Norte, no sentido horário.',
              },
              'Na ordem da vez, a partir do oya, cada jogador tira 2 colunas (4 pedras) de uma vez. Depois de três voltas, todos estão com 12.',
              'Cada jogador pega mais **1 pedra** e fica com 13.',
              'O oya fica com a **14ª pedra** e abre o jogo com o primeiro descarte.',
            ],
          },
          { type: 'heading', text: 'Resumo: para que lado contar' },
          {
            type: 'text',
            md: 'Sempre de frente para o muro, como quem o montou:\n- **Dados**: da ponta direita para a esquerda.\n- **Muro morto e indicador**: da abertura para a direita.\n- **Compras**: da abertura para a esquerda.',
          },
        ],
      },
      {
        id: 'mesa-pronta',
        number: '2.6',
        title: 'A mesa pronta',
        blocks: [
          {
            type: 'text',
            md: 'Depois da abertura e das compras, a mesa fica assim. Estes nomes aparecem no resto do guia.',
          },
          {
            type: 'image',
            image: 'mesaMapa',
            alt: 'Mesa vista de cima, com tudo nomeado. Embaixo fica a sua mão: 13 pedras de pé, viradas para você. Os quatro muros ficam em volta do centro da mesa, com o Leste (東). No canto de baixo à direita, o muro morto, com contorno vermelho, e o indicador de dora virado, também em vermelho. Na frente de cada muro, os descartes em fileiras de 6. À direita da sua mão, um pon aberto, com a pedra pegada de lado.',
          },
          {
            type: 'text',
            md: '- **Sua mão**: as 13 pedras de pé, viradas para você.\n- **Muro**: de onde se compra.\n- **Muro morto**: 14 pedras fora das compras, com o **indicador de dora** virado.\n- **Descartes**: à sua frente, em fileiras de 6.\n- **Chamadas**: os grupos de pon, chi e kan, abertos à sua direita.',
          },
        ],
      },
    ],
    quiz: [
      {
        type: 'quiz',
        question: 'Quem joga os dados e faz o primeiro descarte?',
        options: [
          { label: 'Quem está à direita do Leste' },
          { label: 'O oya, quem tirou Leste', correct: true },
          { label: 'Quem tirou Norte' },
        ],
        answer: 'O oya, quem tirou Leste. Ele joga os dados e abre o jogo com o primeiro descarte.',
      },
      {
        type: 'quiz',
        question: 'Para que serve o muro morto?',
        options: [
          { label: 'Guardar as pedras descartadas' },
          { label: 'Separar as pedras de quem perdeu a mão' },
          {
            label: 'Deixar pedras fora de jogo para ninguém saber ao certo quais vão aparecer',
            correct: true,
          },
        ],
        answer:
          'Deixar pedras fora de jogo. Sem elas nas compras, ninguém consegue contar exatamente o que ainda falta sair.',
      },
      {
        type: 'quiz',
        question: 'Com quantas pedras o oya começa?',
        options: [{ label: '13' }, { label: '14', correct: true }, { label: '12' }],
        answer: '14. Os outros ficam com 13, e o oya abre o jogo descartando a 14ª.',
      },
      {
        type: 'quiz',
        question:
          'Os dados deram 4 (1 + 3). Em qual muro está a abertura, e onde fica o muro morto?',
        options: [
          { label: 'No Norte, e o muro morto cabe inteiro nele' },
          { label: 'No Norte: 4 colunas nele + 3 no muro do Leste', correct: true },
          { label: 'No Oeste: 4 colunas nele + 3 no Sul' },
        ],
        answer:
          'Contando a partir do oya em sentido anti-horário, o 4 cai em quem está à esquerda dele: o Norte. Ele conta 4 colunas, da sua ponta direita para a esquerda, e abre. Só cabem 4 colunas do muro morto ali, e as outras 3 vêm do muro vizinho à direita do Norte, que é o do Leste.',
      },
    ],
  },
  {
    id: 'mao',
    number: 3,
    title: 'Mão completa',
    cover: 'Descubra o que você está tentando montar.',
    pages: [
      {
        id: 'formula',
        number: '3.1',
        title: 'A fórmula: 4 grupos + 1 par',
        blocks: [
          {
            type: 'text',
            md: 'Para vencer você precisa de **14 pedras**, organizadas em quatro grupos de três e um par.',
          },
          { type: 'hand', mpsz: '123m 456p 789s 555z 22s' },
        ],
      },
      {
        id: 'grupos',
        number: '3.2',
        title: 'Os tipos de grupo',
        termos: ['sequencia', 'trinca', 'par'],
        blocks: [
          { type: 'text', md: '**Sequência**: três números seguidos do mesmo naipe.' },
          { type: 'hand', mpsz: '345p' },
          { type: 'text', md: '**Trinca**: três pedras iguais.' },
          { type: 'hand', mpsz: '777s 555z' },
          { type: 'text', md: '**Par**: duas pedras iguais.' },
          { type: 'hand', mpsz: '22s' },
          {
            type: 'tip',
            md: 'Sequência não dá a volta (8-9-1 não vale) e honras (ventos e dragões) nunca formam sequência.',
          },
        ],
      },
      {
        id: 'tenpai',
        number: '3.3',
        title: 'Tenpai: falta uma',
        termos: ['tenpai'],
        blocks: [
          {
            type: 'text',
            md: 'Você joga com 13 pedras e completa a 14ª ao vencer. Quando só falta uma, sua mão está em **tenpai**. As pedras que servem são as suas **esperas**.',
          },
          {
            type: 'text',
            md: 'Separe a mão nos grupos que já estão prontos. O que ==sobra incompleto== é onde está a espera.',
          },
          // Mãos inteiras de 13 pedras, com cada grupo rotulado, e a seta para as esperas.
          { type: 'heading', text: 'Dois lados' },
          {
            type: 'hand',
            mpsz: '234m 567p 789s 11z 45m',
            labels: ['Sequência', 'Sequência', 'Sequência', 'Par', 'Espera'],
            after: '36m',
            afterLabel: 'espera',
            caption: 'O 4-5 fecha com o 3 ou o 6. É a melhor espera: até 8 pedras completam a mão.',
          },
          { type: 'heading', text: 'No meio' },
          {
            type: 'hand',
            mpsz: '123p 456s 777m 99s 46m',
            labels: ['Sequência', 'Sequência', 'Trinca', 'Par', 'Espera'],
            after: '5m',
            afterLabel: 'espera',
            caption: 'O 4-6 só fecha com o 5 do meio.',
          },
          { type: 'heading', text: 'Na ponta' },
          {
            type: 'hand',
            mpsz: '345m 678p 222s 55z 12m',
            labels: ['Sequência', 'Sequência', 'Trinca', 'Par', 'Espera'],
            after: '3m',
            afterLabel: 'espera',
            caption: 'O 1-2 só fecha com o 3: do outro lado não há 0.',
          },
          { type: 'heading', text: 'Dois pares' },
          {
            type: 'hand',
            mpsz: '234m 567p 678s 22p 88s',
            labels: ['Sequência', 'Sequência', 'Sequência', 'Espera', 'Espera'],
            after: '2p8s',
            afterLabel: 'espera',
            caption: 'Um dos pares vira trinca e o outro fica de par.',
          },
          { type: 'heading', text: 'Só o par' },
          {
            type: 'hand',
            mpsz: '123m 456m 789p 111z 5s',
            labels: ['Sequência', 'Sequência', 'Sequência', 'Trinca', 'Espera'],
            after: '5s',
            afterLabel: 'espera',
            caption: 'Os 4 grupos estão prontos: falta o par do 5 de Sou.',
          },
        ],
      },
    ],
    quiz: [
      {
        type: 'quiz',
        question: 'Esta mão está em tenpai?',
        hand: '234m 567p 11s 345s 78p',
        options: simNao(true),
        answer: 'Sim. Ela espera o 6 ou o 9 de Pin para completar o 7-8.',
      },
      {
        type: 'quiz',
        question: 'Qual pedra completa esta mão?',
        hand: '345m 678p 222s 55z 89s',
        options: [
          { label: '6 ou 9 de Sou', mpsz: '69s' },
          { label: '7 de Sou', mpsz: '7s', correct: true },
          { label: 'Branco', mpsz: '5z' },
        ],
        answer: 'Só o 7 de Sou. O 8-9 espera na ponta: depois do 9 não há 10.',
      },
    ],
  },
  {
    id: 'turno',
    number: 4,
    title: 'O turno',
    cover: 'Compre, descarte e chame pedras.',
    pages: [
      {
        id: 'comprar-descartar',
        number: '4.1',
        title: 'Comprar e descartar',
        blocks: [
          {
            type: 'text',
            md: 'Na sua vez você compra uma pedra do muro e descarta outra, virada para cima. Os descartes ficam em fileiras de seis à sua frente, entre o seu muro e o centro da mesa, à vista de todos. A vez passa para quem está à sua direita.',
          },
          {
            type: 'image',
            image: 'mesaDescartes',
            alt: 'Mesa vista de cima: na frente de cada muro, uma fileira de 6 descartes e o começo da segunda. No meio, o centro da mesa com o vento da rodada (東). Um dos descartes do Sul está de lado, como no Riichi. À direita do Leste, do lado de fora do muro, um pon aberto: três pedras, com a da ponta esquerda deitada.',
            caption:
              'Cada um descarta à sua frente, em fileiras de 6. À direita do Leste, um pon: a pedra pegada fica de lado.',
          },
          {
            type: 'text',
            md: 'Com um descarte de outro jogador você também pode formar um grupo na hora: é a **chamada**, como o pon e o chi. O grupo chamado fica aberto na mesa, à sua direita.',
          },
          {
            type: 'tip',
            md: 'Na mesa, a pedra pegada de outro jogador fica **de lado**, apontando para quem descartou. Assim todos sabem de onde ela veio.',
          },
        ],
      },
      {
        id: 'pon',
        number: '4.2',
        title: 'Pon',
        termos: ['pon'],
        blocks: [
          {
            type: 'text',
            md: 'Alguém descartou uma pedra e você tem duas iguais na mão. Diga "pon", pegue a pedra e mostre a trinca na mesa.',
          },
          {
            type: 'text',
            md: 'Vale com o descarte de **qualquer jogador**. O jogo continua a partir de você: descarte uma pedra.',
          },
          {
            type: 'melds',
            items: [
              { mpsz: '777s', deLado: 0, caption: 'Da esquerda' },
              { mpsz: '777s', deLado: 1, caption: 'Da frente' },
              { mpsz: '777s', deLado: 2, caption: 'Da direita' },
            ],
          },
          {
            type: 'text',
            md: 'Depois do pon, sua mão fica **aberta**. Enquanto você não pega nenhum descarte de outro jogador, ela é **fechada**. Mais sobre isso na {{onde:yakus}}.',
          },
        ],
      },
      {
        id: 'chi',
        number: '4.3',
        title: 'Chi',
        termos: ['chi', 'chamada'],
        blocks: [
          {
            type: 'text',
            md: 'Você pode completar uma sequência com o descarte, mas só de quem está **à sua esquerda**. Diga "chi" e mostre a sequência na mesa.',
          },
          {
            type: 'melds',
            items: [
              {
                mpsz: '435p',
                deLado: 0,
                caption: 'Pegou o 4 de Pin: ele fica de lado, à esquerda',
              },
            ],
          },
          { type: 'text', md: 'Depois do chi, sua mão fica **aberta**.' },
        ],
      },
      {
        id: 'prioridade',
        number: '4.4',
        title: 'Quem tem prioridade',
        blocks: [
          {
            type: 'text',
            md: 'Se mais de uma pessoa quer o mesmo descarte: **ron > pon > chi**.',
          },
          {
            type: 'text',
            md: '**Ron** é vencer com o descarte de alguém. Você vai ver na próxima página.',
          },
        ],
      },
      {
        id: 'tsumo-ron',
        number: '4.5',
        title: 'Tsumo e ron',
        termos: ['tsumo', 'ron'],
        blocks: [
          {
            type: 'text',
            md: '- **Tsumo**: você comprou a pedra que completou a mão. Todos os outros jogadores pagam.\n- **Ron**: a pedra veio do descarte de outro jogador. Quem descartou paga sozinho.',
          },
        ],
      },
    ],
    quiz: [
      {
        type: 'quiz',
        question:
          'O jogador à sua frente descartou o 6 de Pin e você tem o 5 e o 7 de Pin. Pode chamar chi?',
        hand: '57p',
        options: simNao(false),
        answer: 'Não. Chi só vale com o descarte de quem está à sua esquerda.',
      },
      {
        type: 'quiz',
        question: 'O jogador à sua frente descartou o 3 de Man e você tem dois 3 de Man. Pode chamar pon?',
        hand: '33m',
        options: simNao(true),
        answer: 'Sim. Pon vale com o descarte de qualquer jogador.',
      },
      {
        type: 'quiz',
        question: 'No mesmo descarte, um jogador chama pon e outro chama chi. Quem leva a pedra?',
        options: [
          { label: 'Quem chamou chi' },
          { label: 'Quem chamou primeiro' },
          { label: 'Quem chamou pon', correct: true },
        ],
        answer: 'Quem chamou pon. A ordem é ron > pon > chi, não importa quem falou primeiro.',
      },
    ],
  },
  {
    id: 'yakus',
    number: 6,
    title: 'Mão válida',
    cover: 'Completa não basta: para vencer, a mão precisa de um yaku.',
    pages: [
      {
        id: 'sem-yaku',
        number: '6.1',
        title: 'Sem yaku, sem vitória',
        termos: ['yaku'],
        blocks: [
          {
            type: 'text',
            md: 'Ter 4 grupos e 1 par não basta. A mão precisa de pelo menos um **yaku**, uma condição de pontuação. Sem yaku, a mão ainda pode estar em tenpai, e isso conta no empate. Só não pode vencer.',
          },
          { type: 'tip', md: 'Na regra de verdade, vencer sem yaku é chombo, uma falta grave.' },
        ],
      },
      {
        id: 'aberta-fechada',
        number: '6.2',
        title: 'Mão aberta e mão fechada',
        termos: ['menzen'],
        blocks: [
          { type: 'text', md: 'Muitos yakus pedem a mão **fechada**. Por isso vale saber bem a diferença.' },
          {
            type: 'text',
            md: '- **Fechada** (menzen): você não pegou nenhum descarte de outro jogador para formar grupo.\n- **Aberta**: você fez pon, chi ou kan aberto. O grupo fica à vista na mesa.',
          },
          {
            type: 'melds',
            items: [
              { mpsz: '777s', deLado: 1, caption: 'Pon: abre a mão' },
              { mpsz: '1111m', viradas: [0, 3], caption: 'Kan fechado: continua fechada' },
            ],
          },
          {
            type: 'tip',
            md: 'Vencer por **ron** não abre a mão: a última pedra pode vir do descarte e a mão continua fechada para os yakus.',
          },
          {
            type: 'text',
            md: 'Nos cartões a seguir, o selo mostra se o yaku vale **só fechada** ou **aberta ou fechada**.',
          },
        ],
      },
      {
        id: 'yakus-iniciantes',
        number: '6.3',
        title: 'Yakus para começar',
        termos: [
          'riichi',
          'yaku:menzen-tsumo',
          'yaku:tanyao',
          'yaku:yakuhai',
          'yaku:pinfu',
          'ryanmen',
          'yaku:iipeikou',
          'yaku:toitoi',
          'yaku:honitsu',
          'yaku:chiitoitsu',
          'yaku:sanshoku-doujun',
          'yaku:ittsuu',
        ],
        blocks: [
          {
            type: 'text',
            md: 'Comece por estes cinco: com eles você já vence a maioria das mãos. Toque em cada um para ver como funciona.',
          },
          {
            type: 'cards',
            items: [
              {
                id: 'riichi',
                title: 'Riichi',
                badge: 'só fechada',
                blocks: [
                  {
                    type: 'text',
                    md: 'O yaku mais comum. Com a mão **fechada** e em tenpai, você diz "Riichi" e descarta a pedra virada de lado.',
                  },
                  {
                    type: 'text',
                    md: 'Sozinho já torna sua mão válida. Depois de declarar, você não pode mais alterar a mão.',
                  },
                ],
              },
              {
                id: 'tanyao',
                title: "Tan'yao",
                badge: 'aberta ou fechada',
                blocks: [
                  {
                    type: 'text',
                    md: 'Apenas pedras de 2 a 8, sem terminais e sem honras.',
                  },
                  { type: 'hand', mpsz: '234m 567m 345p 678s 55s' },
                  {
                    type: 'tip',
                    md: "Algumas mesas só aceitam Tan'yao com a mão fechada. Combine antes de jogar.",
                  },
                ],
              },
              {
                id: 'yakuhai',
                title: 'Yakuhai',
                badge: 'aberta ou fechada',
                blocks: [
                  { type: 'text', md: 'Uma trinca de **dragão**, do **vento da rodada** ou do **vento do seu assento**.' },
                  { type: 'hand', mpsz: '123m 456p 789s 555z 22s' },
                  { type: 'heading', text: 'Quais ventos valem' },
                  {
                    type: 'text',
                    md: 'Cada jogador tem o **vento do seu assento** (o que tirou no sorteio). A mesa toda tem o **vento da rodada**: no tonpuusen, o Leste.',
                  },
                  {
                    type: 'text',
                    md: '- Vento da rodada: vale yaku para todos.\n- Vento do seu assento: vale yaku só para você.\n- Se o vento da rodada também é o seu, vale ==em dobro==.\n- Vento que não é de ninguém não vale yaku.',
                  },
                  {
                    type: 'text',
                    md: 'Exemplo: na rodada do Leste, o Leste vale para todos. Para o **oya**, ele também é o vento do assento: vale em dobro.',
                  },
                  {
                    type: 'tip',
                    md: 'Vale também com a mão **aberta**: um pon de dragão ou de vento de valor já dá yaku à mão.',
                  },
                ],
              },
              {
                id: 'pinfu',
                title: 'Pinfu',
                badge: 'só fechada',
                blocks: [
                  {
                    type: 'text',
                    md: 'Só sequências, um par que não seja de dragão nem de vento de valor (o seu ou o da rodada), e espera de dois lados (ryanmen).',
                  },
                  {
                    type: 'hand',
                    mpsz: '123m 456p 789p 23s 55m',
                    caption: 'Mão em tenpai',
                    after: '1s4s',
                    afterLabel: 'espera',
                  },
                ],
              },
              {
                id: 'menzen-tsumo',
                title: 'Menzen Tsumo',
                badge: 'só fechada',
                blocks: [
                  {
                    type: 'text',
                    md: 'Vencer por tsumo (com a pedra que você comprou) com a mão **fechada**.',
                  },
                ],
              },
            ],
          },
          { type: 'heading', text: 'Para o próximo passo' },
          {
            type: 'text',
            md: 'Quando esses cinco já saírem naturais, estes aparecem bastante na mesa:',
          },
          {
            type: 'cards',
            items: [
              {
                id: 'iipeikou',
                title: 'Iipeikou',
                badge: 'só fechada',
                blocks: [
                  {
                    type: 'text',
                    md: 'Duas sequências ==iguais==, do mesmo naipe.',
                  },
                  { type: 'hand', mpsz: '234m 234m 567p 789s 55p' },
                ],
              },
              {
                id: 'chiitoitsu',
                title: 'Chiitoitsu',
                badge: 'só fechada',
                blocks: [
                  {
                    type: 'text',
                    md: '**Sete pares** diferentes. Junto com o Kokushi (um yakuman), é uma das duas mãos que não seguem a fórmula de 4 grupos + 1 par.',
                  },
                  { type: 'hand', mpsz: '22m 55m 88p 33s 66s 11z 77z' },
                  {
                    type: 'tip',
                    md: 'Os pares precisam ser diferentes: quatro pedras iguais não contam como dois pares.',
                  },
                ],
              },
              {
                id: 'toitoi',
                title: 'Toitoi',
                badge: 'aberta ou fechada',
                blocks: [
                  {
                    type: 'text',
                    md: 'Só trincas (ou kans) e um par. ==Nenhuma sequência==.',
                  },
                  { type: 'hand', mpsz: '222m 555p 888s 666z 99m' },
                ],
              },
              {
                id: 'honitsu',
                title: "Hon'itsu",
                badge: 'aberta ou fechada',
                blocks: [
                  {
                    type: 'text',
                    md: 'A mão inteira de **um naipe só**, mais honras.',
                  },
                  { type: 'hand', mpsz: '123s 456s 789s 555z 11z' },
                ],
              },
              {
                id: 'sanshoku-doujun',
                title: 'Sanshoku doujun',
                badge: 'aberta ou fechada',
                blocks: [
                  { type: 'text', md: 'A ==mesma sequência== nos três naipes.' },
                  { type: 'hand', mpsz: '234m 234p 234s 678m 55p' },
                  { type: 'tip', md: 'Vale 2 han com a mão fechada e 1 com ela aberta.' },
                ],
              },
              {
                id: 'ittsuu',
                title: 'Ittsu',
                badge: 'aberta ou fechada',
                blocks: [
                  { type: 'text', md: '**1-2-3, 4-5-6 e 7-8-9** do mesmo naipe: a escada inteira.' },
                  { type: 'hand', mpsz: '123p 456p 789p 345s 11z' },
                  { type: 'tip', md: 'Vale 2 han com a mão fechada e 1 com ela aberta.' },
                ],
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        type: 'quiz',
        question: 'Mão aberta com um chi, sem trinca de honra. Ela tem yaku?',
        hand: '123m 456p 789s 678p 11m',
        options: simNao(false),
        answer:
          "Não. Tem terminais (sem Tan'yao), está aberta (sem Riichi, Menzen Tsumo e Pinfu) e não tem trinca de valor (sem Yakuhai).",
      },
      {
        type: 'quiz',
        question: 'Mão aberta, com um chi. Qual yaku ela tem?',
        hand: '234m 567m 345p 678s 55s',
        options: [
          { label: 'Pinfu' },
          { label: "Tan'yao", correct: true },
          { label: 'Nenhum' },
        ],
        answer: "Tan'yao: só pedras de 2 a 8, e ele vale com a mão aberta. Pinfu só vale fechada.",
      },
      {
        type: 'quiz',
        question: 'Você é o Sul, na rodada do Leste, e fez pon do Norte. Esse pon dá yaku?',
        hand: '444z',
        options: simNao(false),
        answer: 'Não. O Norte não é o vento da rodada (Leste) nem o seu (Sul). Só dragões e esses dois ventos valem Yakuhai.',
      },
      {
        type: 'quiz',
        question: 'Mão fechada, só sequências, espera de dois lados e o par é de Dragão branco. É Pinfu?',
        hand: '123m 456p 789p 23s 55z',
        options: simNao(false),
        answer: 'Não. No Pinfu o par não pode ser de dragão nem de vento de valor.',
      },
    ],
  },
  {
    id: 'pontos',
    number: 8,
    title: 'Pontos',
    cover: 'Quanto vale a sua mão e como pagar.',
    coverTip:
      'Já jogou uma rodada valendo o yaku? Se ainda não, **jogue uma agora**, ainda sem contar pontos, e volte depois.',
    pages: [
      {
        id: 'palitos',
        number: '8.1',
        title: 'Os palitos',
        termos: ['riichi'],
        blocks: [
          {
            type: 'text',
            md: 'Os pontos são contados com palitos. Cada jogador começa com **25.000**:',
          },
          { type: 'sticks' },
          {
            type: 'text',
            md: 'O palito de 1.000 também é a aposta do Riichi. Os de 100 contam os honba.',
          },
        ],
      },
      {
        id: 'han-fu',
        number: '8.2',
        title: 'Han e fu',
        termos: ['han', 'fu'],
        blocks: [
          {
            type: 'text',
            md: 'O valor vem de **han** (yakus e doras) e **fu** (forma da mão). A calculadora faz a conta.',
          },
          { type: 'hanFuTutorial' },
          {
            type: 'table',
            headers: ['Yaku', 'Han'],
            rows: [
              ['Riichi', hanYaku('riichi')],
              ['Menzen Tsumo', hanYaku('menzen-tsumo')],
              ["Tan'yao", hanYaku('tanyao')],
              ['Yakuhai', `${hanYaku('yakuhai')} por trinca`],
              ['Pinfu', hanYaku('pinfu')],
            ],
          },
          {
            type: 'text',
            md: "Os yakus se somam. Riichi + Tan'yao + Pinfu + Menzen Tsumo = **4 han**.",
          },
        ],
      },
      {
        id: 'patamares',
        number: '8.3',
        title: 'Os patamares',
        termos: ['patamares', 'mangan', 'oya', 'ko'],
        blocks: [
          {
            type: 'text',
            md: 'A partir de 5 han a mão vira um patamar, com valor fixo. O **ko** é quem não é o oya.',
          },
          {
            type: 'table',
            headers: ['Patamar', 'Han', 'Ko', 'Oya'],
            rows: [
              linhaPatamar('Mangan', '5', BASE_PATAMAR.mangan),
              linhaPatamar('Haneman', '6–7', BASE_PATAMAR.haneman),
              linhaPatamar('Baiman', '8–10', BASE_PATAMAR.baiman),
              linhaPatamar('Sanbaiman', '11–12', BASE_PATAMAR.sanbaiman),
              linhaPatamar('Yakuman', '13+', BASE_PATAMAR.yakuman),
            ],
          },
          { type: 'text', md: 'O oya recebe **1,5×** os pontos ao vencer.' },
          { type: 'tip', md: 'Com 3 ou 4 han, o fu pode levar a mão ao Mangan.' },
        ],
      },
      {
        id: 'quem-paga',
        number: '8.4',
        title: 'Quem paga',
        termos: ['ron', 'tsumo'],
        blocks: [
          {
            type: 'text',
            md: '- **Ron**: quem descartou paga tudo.\n- **Tsumo**: todos pagam. Se quem venceu não é o oya, o oya paga a metade e os outros dois dividem o resto.',
          },
          {
            type: 'text',
            md: 'Quem vencer também leva as apostas de Riichi (1.000 cada) que estiverem na mesa.',
          },
        ],
      },
      {
        id: 'riichi-aposta',
        number: '8.5',
        title: 'A aposta do Riichi',
        termos: ['riichi'],
        blocks: [
          {
            type: 'text',
            md: 'Contando pontos, quem declara Riichi aposta um palito de **1.000** no centro da mesa.',
          },
          {
            type: 'text',
            md: '- Para declarar, você precisa ter pelo menos 1.000 pontos.\n- No Mahjong Soul e no Tenhou, ainda precisa haver 4 pedras ou mais para comprar no muro. Na mesa, isso varia conforme a regra.\n- Se a pedra do Riichi der ron para alguém, a aposta não é feita.\n- Quem vencer a mão leva as apostas da mesa.\n- Se ninguém vencer, as apostas ficam na mesa para a próxima mão.',
          },
          {
            type: 'tip',
            md: 'O Riichi também revela a Ura-dora para quem vence, que você vai ver na {{onde:dora}}.',
          },
        ],
      },
      {
        id: 'honba-empate',
        number: '8.6',
        title: 'Honba, empate e chombo',
        termos: ['empate'],
        blocks: [
          {
            type: 'text',
            md: 'Cada honba na mesa adiciona 300 pontos a quem vencer. No tsumo, cada jogador paga 100 a mais. No ron, quem descartou paga os 300. Esse valor entra por fora: não muda com o patamar nem com o 1,5× do oya.',
          },
          {
            type: 'text',
            md: 'Se o muro acaba sem vencedor, quem não está em tenpai paga 3.000 no total para quem está.',
          },
          { type: 'heading', text: 'Multa do chombo' },
          {
            type: 'text',
            md: 'A multa mais comum é pagar um Mangan como num tsumo. Se quem errou é ko, paga 4.000 ao oya e 2.000 a cada um dos outros. Se é o oya, paga 4.000 a cada jogador. Torneios costumam cobrar mais, e mesas casuais podem nem cobrar. Combine antes de jogar.',
          },
        ],
      },
    ],
    quiz: [
      {
        type: 'quiz',
        question: 'Um ko vence um Mangan por tsumo. Quanto o oya paga?',
        options: [
          { label: pontos(BASE_PATAMAR.mangan) },
          { label: pontos(BASE_PATAMAR.mangan * 2), correct: true },
          { label: pontos(BASE_PATAMAR.mangan * 4) },
        ],
        answer: `${pontos(BASE_PATAMAR.mangan * 2)}, a metade. Os outros dois pagam ${pontos(BASE_PATAMAR.mangan)} cada.`,
      },
    ],
  },
  {
    id: 'dora',
    number: 9,
    title: 'Dora',
    cover: 'Pedras bônus que deixam a mão mais cara.',
    pages: [
      {
        id: 'indicador',
        number: '9.1',
        title: 'O indicador e a dora',
        termos: ['dora'],
        blocks: [
          {
            type: 'text',
            md: 'Lembra da pedra virada no muro morto? Ela é o **indicador**. O indicador não é a dora: a **dora** é a pedra seguinte a ele. Cada dora na mão vale 1 han.',
          },
          {
            type: 'image',
            image: 'muroMorto',
            alt: 'Muro aberto visto de frente: compras à esquerda, a abertura e o muro morto à direita, com o indicador de dora virado na 3ª coluna a partir da abertura.',
            caption: 'O indicador fica virado no muro morto.',
          },
          {
            type: 'hand',
            mpsz: '3m',
            caption: 'Indicador 3 de Man',
            after: '4m',
            afterLabel: 'dora',
          },
          { type: 'tip', md: 'Dora não é yaku. Sem yaku, ela não ajuda a vencer.' },
        ],
      },
      {
        id: 'ordem-dora',
        number: '9.2',
        title: 'A ordem',
        termos: ['dora'],
        blocks: [
          {
            type: 'text',
            md: 'Cada pedra indica a seguinte. No fim de cada sequência, a contagem volta ao começo. Se dois indicadores apontam para a mesma pedra, cada cópia dela na mão vale 2 han.',
          },
          { type: 'doraCycles' },
        ],
      },
      {
        id: 'aka-dora',
        number: '9.3',
        title: '5 vermelho',
        termos: ['aka-dora'],
        blocks: [
          {
            type: 'text',
            md: 'Cada 5 vermelho (Aka dora) vale 1 han a mais e funciona como um 5 normal na mão. Se o 5 também for a dora, o 5 vermelho vale 2 han. Virado como indicador, ele conta como um 5 normal.',
          },
          { type: 'hand', mpsz: '0m 0p 0s' },
          {
            type: 'tip',
            md: 'Nem toda mesa joga com os cincos vermelhos. Combine antes de jogar.',
          },
        ],
      },
      {
        id: 'ura-dora',
        number: '9.4',
        title: 'Ura-dora',
        termos: ['ura-dora', 'riichi'],
        blocks: [
          {
            type: 'text',
            md: 'Quem vence depois de declarar **Riichi** revela a pedra que fica embaixo de cada indicador de dora. Essa é a **Ura-dora**: funciona como mais um indicador, só para quem venceu.',
          },
          { type: 'tip', md: 'Sem Riichi não tem Ura-dora. É mais um motivo para declarar.' },
        ],
      },
    ],
    quiz: [
      {
        type: 'quiz',
        question: 'O indicador é o Dragão vermelho. Qual é a dora?',
        hand: '7z',
        options: [
          { label: 'Branco', mpsz: '5z', correct: true },
          { label: 'Verde', mpsz: '6z' },
          { label: 'Vermelho', mpsz: '7z' },
        ],
        answer: 'O Dragão branco: Vermelho → Branco.',
      },
      {
        type: 'quiz',
        question: 'O indicador é o 9 de Pin. Qual é a dora?',
        hand: '9p',
        options: [
          { label: '8 de Pin', mpsz: '8p' },
          { label: '1 de Pin', mpsz: '1p', correct: true },
          { label: 'Nenhuma: depois do 9 não há pedra' },
        ],
        answer: 'O 1 de Pin. No fim do naipe a contagem volta ao começo: 9 → 1.',
      },
    ],
  },
  {
    id: 'kan',
    number: 10,
    title: 'Kan',
    cover: 'Quatro pedras iguais, uma pedra a mais e mais uma dora.',
    pages: [
      {
        id: 'kan',
        number: '10.1',
        title: 'Os três kans',
        termos: ['kan'],
        blocks: [
          { type: 'text', md: 'Quatro pedras iguais. Há três jeitos de fazer kan:' },
          {
            type: 'text',
            md: '- **Kan aberto**: você tem três iguais e alguém descarta a quarta. Vale com qualquer jogador, como o pon.\n- **Kan fechado**: as quatro estão na sua mão. Mostre na mesa com as duas pontas viradas para baixo.\n- **Kan adicionado**: você já tem um pon e, na sua vez, junta a ele a quarta pedra. Ela fica deitada em cima da pedra de lado.',
          },
          {
            type: 'melds',
            items: [
              { mpsz: '8888p', deLado: 1, caption: 'Kan aberto (da frente)' },
              { mpsz: '1111m', viradas: [0, 3], caption: 'Kan fechado' },
              { mpsz: '7777s', deLado: 0, empilhada: true, caption: 'Kan adicionado' },
            ],
          },
          {
            type: 'text',
            md: 'Kan aberto e kan adicionado deixam a mão **aberta**. O kan fechado, feito só com pedras da sua mão, mantém a mão **fechada**.',
          },
          { type: 'tip', md: 'O kan tem a mesma prioridade do pon.' },
          { type: 'heading', text: 'Kan no Riichi' },
          {
            type: 'text',
            md: 'Depois de declarar Riichi, você ainda pode fazer **kan fechado**: se já tinha as outras três na mão e ==você mesmo comprou a quarta== do muro. Só não vale se o kan mudar a sua espera.',
          },
          {
            type: 'tip',
            md: 'Com o descarte de outro jogador, **não vale**: em Riichi não dá para fazer kan aberto nem pon, porque a mão não pode mais mudar.',
          },
          { type: 'heading', text: 'O perigo do kan' },
          {
            type: 'text',
            md: 'Todo kan vira ==mais um indicador de dora== (o kan dora), e ele vale para **todos** na mesa, não só para quem fez o kan. Quem vencer em Riichi ainda olha a Ura-dora embaixo dele: mais uma chance de dora.',
          },
          {
            type: 'tip',
            md: 'Por isso, pense antes de fazer kan: a dora nova pode deixar mais cara a mão de quem vai vencer de você.',
          },
        ],
      },
      {
        id: 'kan-dora',
        number: '10.2',
        title: 'Reposição e kan dora',
        termos: ['kan-dora'],
        blocks: [
          {
            type: 'text',
            md: 'Com quatro pedras num grupo, falta uma na mão. Depois de qualquer kan, você compra uma pedra de **reposição** no muro morto e um novo indicador de dora é virado. Então descarta.',
          },
          {
            type: 'image',
            image: 'muroMortoKan',
            alt: 'Muro morto visto de frente, com as 7 colunas numeradas a partir da abertura. A pedra de cima da coluna 1 está na mesa, sozinha ao lado: é a reposição do kan. Na coluna 3 está virado o indicador de dora e, na coluna 4, o indicador do kan dora.',
            caption: 'Depois de um kan: a reposição sai da coluna 1 e o kan dora vira na 4.',
          },
          {
            type: 'text',
            md: 'As colunas 1 e 2, junto da abertura, guardam as **reposições do kan**: quem faz kan compra primeiro a pedra de cima da coluna 1. Muitas mesas já descem essa pedra para a mesa, sozinha ao lado, para ninguém derrubar o muro ao pegar.',
          },
          {
            type: 'text',
            md: 'Cada kan vira mais um indicador, o **kan dora**: a pedra de cima da coluna seguinte (a 4, depois a 5…). Ele funciona igual ao primeiro indicador.',
          },
          {
            type: 'text',
            md: 'Não dá para fazer kan quando o muro acabou: sem pedras, não há reposição.',
          },
          {
            type: 'tip',
            md: 'A hora de virar o kan dora muda conforme a regra. No Mahjong Soul e no Tenhou, o do kan fechado vira na hora. O do kan aberto e o do adicionado só viram depois do seu descarte.',
          },
        ],
      },
    ],
    quiz: [
      {
        type: 'quiz',
        question: 'Fiz kan fechado. Minha mão continua fechada?',
        options: simNao(true),
        answer:
          'Sim. O kan fechado é feito só com pedras da sua mão, sem nenhum descarte de outro jogador.',
      },
      {
        type: 'quiz',
        question: 'Você fez kan. De onde vem a pedra que repõe a sua mão?',
        options: [
          { label: 'Do muro, como uma compra normal' },
          { label: 'Dos descartes' },
          { label: 'Do muro morto', correct: true },
        ],
        answer: 'Do muro morto. Depois de qualquer kan você compra a reposição lá e um novo indicador de dora é virado.',
      },
    ],
  },
  {
    id: 'fim-partida',
    number: 5,
    title: 'Fim da partida',
    cover: 'Empate, o próximo oya e quando a partida acaba.',
    pages: [
      {
        id: 'empate',
        number: '5.1',
        title: 'Empate',
        termos: ['empate', 'tenpai'],
        blocks: [
          {
            type: 'text',
            md: 'A mão também pode acabar **sem vencedor**. Quando ==só sobra o muro morto== e ninguém completou a mão, ela termina **empatada**.',
          },
          {
            type: 'text',
            md: 'Cada um diz se está em tenpai. Quem está mostra a mão. Quem não está fica **noten** e pode deixar a mão virada para baixo.',
          },
          {
            type: 'tip',
            md: 'Contando pontos, quem não está em tenpai paga quem está. Você vai ver isso em Honba, empate e chombo, na {{onde:pontos}}.',
          },
        ],
      },
      {
        id: 'proxima-mao',
        number: '5.2',
        title: 'A próxima mão',
        termos: ['oya', 'renchan'],
        blocks: [
          {
            type: 'text',
            md: '- Se o oya venceu, ou estava em tenpai num empate, ele **continua oya** e a mão se repete (renchan).\n- Senão, o Leste passa para o próximo jogador.',
          },
        ],
      },
      {
        id: 'fim',
        number: '5.3',
        title: 'Tonpuusen',
        termos: ['tonpuusen'],
        blocks: [
          {
            type: 'text',
            md: 'Para começar, jogue um **tonpuusen**: cada jogador é oya pelo menos uma vez. Quando o último oya passa o Leste adiante, a partida acaba.',
          },
          {
            type: 'text',
            md: 'Nas primeiras partidas, sem contar pontos, vence quem ganhou mais mãos. Quando vocês passarem a contar, vence quem tiver mais pontos, e a partida também acaba se alguém ficar com pontos negativos (tobi).',
          },
        ],
      },
    ],
    quiz: [
      {
        type: 'quiz',
        question: 'O oya venceu a mão. Quem é o oya da próxima?',
        options: [
          { label: 'Ele mesmo', correct: true },
          { label: 'Quem está à direita dele' },
          { label: 'Quem venceu a mão anterior a essa' },
        ],
        answer: 'Ele mesmo. Quando o oya vence, ele continua oya e a mão se repete.',
      },
      {
        type: 'quiz',
        question:
          'O muro acabou e ninguém venceu. O oya não estava em tenpai. Quem é o oya da próxima?',
        options: [
          { label: 'Ele mesmo' },
          { label: 'Quem está à direita dele', correct: true },
          { label: 'Quem estava em tenpai' },
        ],
        answer:
          'Quem está à direita dele. No empate, o oya só continua se estava em tenpai. Se não estava, o Leste passa adiante.',
      },
    ],
  },
]

const topicosRegras: TopicoRegras[] = [
  {
    id: 'kuikae',
    section: 'regras',
    title: 'Troca proibida (kuikae)',
    blocks: [
      {
        type: 'text',
        md: 'Quem faz chi ou pon descarta logo em seguida, e esse descarte tem regras. Não vale chamar uma pedra só para jogar fora outra que faz o mesmo papel na sua mão. Essa troca se chama **kuikae** e é proibida.',
      },
      { type: 'heading', text: 'A mesma pedra' },
      {
        type: 'text',
        md: 'Você não pode descartar uma pedra igual à que acabou de pegar. No pon, você junta a pedra descartada com duas iguais que já tinha na mão. Se ainda sobrar uma terceira igual na mão, ela não pode sair agora. No chi vale o mesmo: se você tem outra cópia da pedra que pegou, ela fica para depois.',
      },
      {
        type: 'melds',
        items: [
          {
            mpsz: '555p',
            deLado: 1,
            caption: 'Pon do 5 de Pin: se ainda tem outro 5 de Pin na mão, ele não pode sair agora',
          },
        ],
      },
      { type: 'heading', text: 'A outra ponta da sequência' },
      {
        type: 'text',
        md: 'No chi com duas pedras vizinhas, a pedra da outra ponta também fica proibida: com ela, a sequência seria a mesma, só deslocada.',
      },
      {
        type: 'melds',
        items: [
          {
            mpsz: '234m',
            deLado: 0,
            caption: 'Chi do 2 de Man com 3-4: não pode descartar 2 nem 5 de Man',
          },
          {
            mpsz: '867s',
            deLado: 0,
            caption: 'Chi do 8 de Sou com 6-7: não pode descartar 8 nem 5 de Sou',
          },
        ],
      },
      {
        type: 'text',
        md: 'Chi com a pedra do meio (3 com 2-4) ou numa ponta presa (3 com 1-2) só proíbe a pedra igual: não existe outra ponta.',
      },
      { type: 'heading', text: 'Por que é proibido' },
      {
        type: 'text',
        md: 'Chamar serve para avançar a mão. No kuikae ela não avança, porque a pedra que você descarta completaria o mesmo grupo. Sem a regra, daria para chamar só para atrapalhar: cortar o Ippatsu de alguém ou mudar quem compra a última pedra do muro.',
      },
      {
        type: 'tip',
        md: 'Se depois da chamada só sobrariam pedras proibidas para descartar, a chamada não pode ser feita. No Mahjong Soul e no Tenhou, o próprio jogo bloqueia. Na mesa, quem faz kuikae fica com a mão morta: continua comprando e descartando, mas não pode mais vencer a mão. Algumas regras mais antigas proíbem só a pedra igual à que você pegou, então combine antes de jogar.',
      },
      {
        type: 'quiz',
        question:
          'Você tem 5-6 de Pin e faz chi do 4 de Pin. O que não pode descartar nessa mesma vez?',
        hand: '56p',
        options: [
          { label: '4 e 7 de Pin', correct: true },
          { label: 'Só o 4 de Pin' },
          { label: '4 e 6 de Pin' },
        ],
        answer:
          '4 e 7 de Pin. O 4 é a pedra que você pegou. Com o 7, os mesmos 5-6 formariam 5-6-7, a outra ponta.',
      },
    ],
  },
  {
    id: 'lista-yakus',
    section: 'regras',
    title: 'Lista de yakus',
    termos: ['yaku', 'yakuman'],
    blocks: [
      {
        type: 'text',
        md: 'Todos os yakus, com o han de cada um com a mão fechada e aberta. **—** quer dizer que só vale com a mão fechada, e **Y** é yakuman. Toque num yaku para ver o exemplo. Se a mão pode ser lida de mais de um jeito, vale a leitura que dá mais pontos. Yakuman não soma com os yakus comuns.',
      },
      ...grupoYakus('Sequência', [
        ['pinfu', 'Só sequências, par sem valor e espera de dois lados'],
        ['iipeikou', 'Duas sequências iguais no mesmo naipe'],
        ['ryanpeikou', 'Duas vezes duas sequências iguais'],
        ['sanshoku-doujun', 'A mesma sequência nos três naipes'],
        ['ittsuu', '1-2-3, 4-5-6 e 7-8-9 do mesmo naipe'],
      ]),
      ...grupoYakus('Trincas', [
        ['toitoi', 'Quatro trincas e um par'],
        ['sanankou', 'Três trincas formadas sem chamar'],
        ['sanshoku-doukou', 'A mesma trinca nos três naipes'],
        ['sankantsu', 'Três kans'],
        ['chiitoitsu', 'Sete pares diferentes'],
      ]),
      ...grupoYakus('Terminais e honras', [
        ['tanyao', 'Só pedras de 2 a 8'],
        ['yakuhai', 'Trinca de dragão ou de vento de valor'],
        ['shousangen', 'Duas trincas de dragão e o par do terceiro'],
        ['chanta', 'Terminal ou honra em todos os grupos e no par'],
        ['junchan', 'Terminal em todos os grupos e no par, sem honras'],
        ['honroutou', 'Só terminais e honras'],
      ]),
      ...grupoYakus('Naipe', [
        ['honitsu', 'Um naipe só, com honras'],
        ['chinitsu', 'Um naipe só, sem honras'],
      ]),
      ...grupoYakus('Outros', [
        ['riichi', 'Declarar tenpai com a mão fechada'],
        ['double-riichi', 'Riichi já no primeiro descarte'],
        ['ippatsu', 'Vencer antes do seu próximo descarte após o Riichi, sem chamadas no meio'],
        ['menzen-tsumo', 'Tsumo com a mão fechada'],
        ['haitei', 'Tsumo com a última pedra do muro'],
        ['houtei', 'Ron no último descarte'],
        ['rinshan', 'Vencer com a reposição do kan'],
        ['chankan', 'Ron na pedra que outro adiciona ao pon'],
      ]),
      ...grupoYakus('Yakuman', [
        ['kokushi', 'Um de cada terminal e honra, e um repetido'],
        ['suuankou', 'Quatro trincas formadas sem chamar'],
        ['daisangen', 'Trincas dos três dragões'],
        ['shousuushii', 'Três trincas de vento e o par do quarto'],
        ['daisuushii', 'Trincas dos quatro ventos'],
        ['tsuuiisou', 'Só honras'],
        ['chinroutou', 'Só terminais'],
        ['ryuuiisou', 'Só pedras verdes'],
        ['chuuren', '1-1-1-2-3-4-5-6-7-8-9-9-9 de um naipe, mais uma'],
        ['suukantsu', 'Quatro kans'],
        ['tenhou', 'O oya vence com as pedras que recebeu'],
        ['chiihou', 'Vencer por tsumo na primeira compra'],
      ]),
      { type: 'tip', md: KAZOE_NOTE },
    ],
  },
  {
    id: 'yakus-locais',
    section: 'regras',
    title: 'Yakus locais',
    termos: ['yaku', 'yakuman'],
    blocks: [
      {
        type: 'text',
        md: 'Além dos yakus da lista, muitas mesas jogam com **regras da casa**: yakus que ficam fora das regras padrão e mudam de clube para clube. Por isso, ==combine antes de jogar== quais valem na sua mesa.',
      },
      { type: 'heading', text: 'Alguns exemplos' },
      {
        type: 'text',
        md: '- **Renhou**: o ko faz Ron antes da sua primeira compra. Conforme a casa, vale Mangan, Baiman ou Yakuman.\n- **Daisharin**: 22334455667788 de Pin. São sete pares em escada, e a casa paga Yakuman.\n- **Paarenchan**: oito vitórias seguidas. A oitava vale Yakuman, desde que a mão tenha um yaku.',
      },
      { type: 'hand', mpsz: '22334455667788p', caption: 'Daisharin' },
      ...tabelaYakusLocais(),
      {
        type: 'tip',
        md: 'Alguns yakus locais dependem da situação da vitória e **não combinam entre si**. Tsubame gaeshi, Kanburi e Renhou só valem com Ron. Renkaihou e Toukanhou só valem com Tsumo no Rinshan. O Renhou acontece antes da primeira compra, então não combina com Riichi, Kanburi nem Maneman. A calculadora apaga o botão que não combina com o que já está marcado, e o Guia de bolso mostra as combinações de cada um.',
      },
      {
        type: 'tip',
        md: 'Para usar algum deles na calculadora, ligue em **Regras de cálculo → Yakus locais**. Todos começam desligados. A lista completa, com o valor de cada um, fica na aba Yakus locais do Guia de bolso.',
      },
    ],
  },
  {
    id: 'hanchan',
    section: 'regras',
    title: 'Hanchan: Leste e Sul',
    termos: ['hanchan'],
    blocks: [
      {
        type: 'text',
        md: 'A partida padrão dos clubes e torneios. Depois que todos foram oya na rodada do Leste, começa a rodada do **Sul** e cada um é oya de novo.',
      },
      {
        type: 'text',
        md: 'Na rodada do Sul, o vento da rodada passa a ser o Sul. Dura o dobro do tonpuusen e dá mais tempo para recuperar pontos.',
      },
      {
        type: 'tip',
        md: '**Ninguém chegou a 30.000?** Em muitas mesas, como no Mahjong Soul e no Tenhou, a partida continua na rodada do **Oeste** até alguém chegar a 30.000. Pelas regras da EMA, ela acaba no fim do Sul de qualquer jeito.',
      },
    ],
  },
  {
    id: 'furiten',
    section: 'regras',
    title: 'Furiten',
    termos: ['furiten'],
    blocks: [
      {
        type: 'text',
        md: 'Em furiten você não pode vencer por ron, só por tsumo. Isso vale para ==todas== as suas esperas, não só para a pedra que causou o furiten. Declarar ron em furiten costuma ser chombo.',
      },
      {
        type: 'text',
        md: '- **Pelos descartes**: alguma pedra que completaria sua mão está entre os seus descartes. Dura até você mudar a espera.\n- **Temporário**: você deixou passar uma pedra que completaria sua mão, sem declarar ron. Dura até o seu próximo descarte.\n- **De Riichi**: depois do Riichi, você deixou passar uma pedra que completaria sua mão. Dura até o fim da mão.',
      },
      {
        type: 'tip',
        md: 'O que conta é a forma da mão, não o yaku. Se a pedra completaria a mão, o furiten vale mesmo que você não tivesse yaku para vencer com ela.',
      },
    ],
  },
  {
    id: 'chombo',
    section: 'regras',
    title: 'Chombo',
    termos: ['chombo'],
    blocks: [
      {
        type: 'text',
        md: 'Falta grave que estraga a mão de um jeito que não dá para desfazer. Os casos mais comuns:\n- Declarar vitória sem a mão completa, sem yaku ou em furiten.\n- Declarar Riichi sem estar em tenpai. Isso aparece quando a mão termina empatada e você precisa mostrá-la.\n- Fazer, depois do Riichi, um kan fechado que muda a espera.\n- Derrubar o muro ou revelar a mão por engano.',
      },
      {
        type: 'text',
        md: 'A mão é anulada e jogada de novo, com o mesmo número de honba, e quem declarou Riichi nela pega a aposta de volta.',
      },
      {
        type: 'tip',
        md: 'Quem erra também paga uma multa. Quanto, você viu na {{onde:pontos}}.',
      },
    ],
  },
  {
    id: 'honba',
    section: 'regras',
    title: 'Honba',
    termos: ['honba'],
    blocks: [
      {
        type: 'text',
        md: 'O contador de **honba** sobe um quando o oya vence ou quando a mão termina sem vencedor, mesmo que o Leste passe adiante. O oya põe um palito de 100 na mesa para marcar quantos são. Quando um ko vence, a contagem volta a zero.',
      },
      {
        type: 'tip',
        md: 'Cada honba deixa a próxima vitória mais cara. Quanto, você viu na {{onde:pontos}}.',
      },
    ],
  },
  {
    id: 'sanma',
    section: 'tres-jogadores',
    title: "Sanma: 3 jogadores",
    blocks: [
      { type: 'text', md: "O **Sanma** é o Riichi com 3 jogadores, muito jogado no Japão e no Mahjong Soul. As regras são as mesmas, com as diferenças abaixo." },
      { type: 'heading', text: "Pedras" },
      { type: 'text', md: "Saem as pedras de **2 a 8 de Man** e ficam 108 pedras. Do Man sobram só o 1 e o 9. O 5 vermelho existe só em Pin e Sou." },
      { type: 'hand', mpsz: '19m', caption: "Do Man, só sobram estas" },
      { type: 'heading', text: "Mesa e chamadas" },
      { type: 'text', md: "- Só há os assentos Leste, Sul e Oeste.\n- Pon e Kan continuam, ==só o Chi não existe==.\n- O indicador 1m aponta o 9m como dora, e o 9m aponta o 1m.\n- Não há empate por quatro ventos, quatro Riichi nem ron triplo. O Kyuushu kyuuhai continua." },
      { type: 'heading', text: "Kita (Norte)" },
      { type: 'text', md: "Com um Norte na mão você pode fazer **Kita**: separa a pedra ao lado da mão e compra uma reposição. Cada Kita vale **1 dora** (nukidora). Não conta como chamada, então a mão continua fechada e o Tan'yao não quebra. Com o indicador Oeste, cada Kita vale 2." },
      { type: 'hand', mpsz: '4z', caption: "Cada Norte separado vale 1 dora" },
      { type: 'heading', text: "Yakus" },
      { type: 'text', md: "- **Sanshoku doujun** e **Ittsu** de Man são impossíveis.\n- Kokushi, Chinroutou e Sanshoku doukou continuam possíveis, porque 1m e 9m existem.\n- Depois de um Kita não há mais Tenhou nem Chiihou. Vencer com a reposição do Kita vale Rinshan.\n- Em geral, o Norte na mão não é yakuhai." },
      { type: 'heading', text: "Pagamentos" },
      { type: 'text', md: "No ron, o valor é o mesmo do jogo de 4. No tsumo só 2 pagam. No **tsumo-son**, o mais comum, a parte do Norte se perde: um Mangan de ko vale 6.000 em vez de 8.000. Algumas mesas dividem essa parte entre os dois pagantes. O noten soma 2.000 em vez de 3.000." },
      { type: 'tip', md: "Escolha 3 jogadores nas configurações da Calculadora de mão, do Han e Fu, da Partida e do Torneio para o app contar tudo como Sanma." },
    ],
  },
  {
    id: 'cinco-blocos',
    section: 'estrategia',
    title: 'Os 5 blocos',
    termos: ['par', 'trinca', 'sequencia'],
    blocks: [
      {
        type: 'text',
        md: 'Uma mão completa tem **5 blocos**: 4 grupos e 1 par. Então a mão anda mais rápido quando você a mantém em ==5 blocos==, cada um pronto ou a caminho.',
      },
      {
        type: 'text',
        md: 'Bloco é um par, uma trinca, uma sequência ou um grupo quase pronto (duas pedras esperando a terceira).',
      },
      {
        type: 'hand',
        mpsz: '55p 777s 345m 68p',
        labels: ['Par', 'Trinca', 'Sequência', 'Quase pronto'],
        caption: 'Os quatro tipos de bloco',
      },
      { type: 'tip', md: 'Não vale para Chiitoitsu (sete pares) nem para Kokushi musou.' },
      { type: 'heading', text: 'Exemplo' },
      {
        type: 'hand',
        mpsz: '345m 24m 55p 46p 778s 12s',
        labels: ['Sequência', 'No meio', 'Par', 'No meio', 'Quase pronto', 'Na ponta'],
      },
      {
        type: 'text',
        md: 'São **6 blocos** para 5 lugares: um precisa sair. Qual?',
      },
      {
        type: 'text',
        md: '- **345m e 55p** já estão prontos: ficam.\n- **778s** aceita o 6, o 7 e o 9 de Sou: ótimo, fica.\n- **24m e 46p** esperam no meio (3m e 5p), mas viram dois lados se chegar um 5m, ou um 3p ou 7p.\n- **12s** espera na ponta e só o 3s completa: é o ==pior bloco==.',
      },
      {
        type: 'hand',
        mpsz: '12s',
        caption: 'Desmanche o pior bloco, começando pelo 1 de Sou',
        after: '3s',
        afterLabel: 'só espera',
      },
    ],
  },
  {
    id: 'eficiencia',
    section: 'estrategia',
    title: 'Os primeiros descartes',
    termos: ['tenpai'],
    blocks: [
      {
        type: 'text',
        md: 'Eficiência é chegar ao tenpai mais rápido, guardando as formas que aceitam **mais pedras**.',
      },
      {
        type: 'text',
        md: 'Com pedras ==soltas== (sem par e sem vizinha do mesmo naipe), descarte nesta ordem, da primeira à última:',
      },
      { type: 'hand', mpsz: '234z', caption: '1. Ventos que não são o seu nem o da rodada' },
      { type: 'hand', mpsz: '19m 19p 19s', caption: '2. Terminais (1 e 9)' },
      { type: 'hand', mpsz: '567z', caption: '3. Dragões' },
      { type: 'hand', mpsz: '1z', caption: '4. Por último, o seu vento e o da rodada' },
      {
        type: 'text',
        md: 'Quais ventos valem yaku para você está no Yakuhai, na {{onde:yakus}}. Na rodada do Leste, o **oya** guarda o Leste até o fim: para ele, vale em dobro. Para os outros, o Leste vale como um dragão.',
      },
      {
        type: 'tip',
        md: 'Não segure uma honra de valor para sempre: se ela não formou par em poucas voltas, descarte cedo. Mais tarde, ela pode ser justo a pedra que outro jogador espera.',
      },
    ],
  },
  {
    id: 'ordem-muda',
    section: 'estrategia',
    title: 'Quando a ordem muda',
    termos: ['par'],
    blocks: [
      { type: 'heading', text: 'Par não é pedra solta' },
      {
        type: 'hand',
        mpsz: '33z 99m',
        caption: 'Um par de vento sem valor e um par de terminais: ficam',
      },
      {
        type: 'text',
        md: 'Um par de vento sem valor pode ser o par da mão (até no Pinfu), e um par de terminais também fica.',
      },
      { type: 'heading', text: 'Terminal com vizinha não é solto' },
      {
        type: 'hand',
        mpsz: '12p 13s',
        caption: '1 com 2, ou 1 com 3: já é meio grupo',
      },
      { type: 'heading', text: '1 junto do 4' },
      { type: 'hand', mpsz: '14p', caption: '1 junto do 4 (ou 9 junto do 6): o 1 sai' },
      {
        type: 'text',
        md: 'O 1 quase não ajuda quando tem um 4 do mesmo naipe: o 2 e o 3 que serviriam para ele encaixam ==melhor no 4==.',
      },
      { type: 'heading', text: 'Outros casos' },
      {
        type: 'text',
        md: "- **Honra que já saiu** nos descartes vale menos: sobram menos cópias para virar par.\n- **Yakus como Hon'itsu e Chanta** mudam tudo: aí honras e terminais podem valer mais.",
      },
    ],
  },
  {
    id: 'contagem-pedras',
    section: 'estrategia',
    title: 'Quantas pedras ajudam',
    termos: ['ryanmen'],
    blocks: [
      {
        type: 'text',
        md: 'Por que essa ordem? Conte quantas pedras transformam uma pedra solta em par ou em meio grupo. Quanto mais pedras ajudam, mais vale guardar.',
      },
      {
        type: 'table',
        headers: ['Pedra solta', 'Pedras que ajudam'],
        rows: [
          ['Honra', '3 (só vira par)'],
          ['1 e 9', '11'],
          ['2 e 8', '15'],
          ['3 a 7', '19'],
        ],
      },
      {
        type: 'hand',
        mpsz: '1p',
        caption: '1 de Pin solto: o par, o 2 e o 3 ajudam',
        after: '1p2p3p',
        afterLabel: 'ajudam',
      },
      {
        type: 'hand',
        mpsz: '5p',
        caption: '5 de Pin solto: o par e do 3 ao 7 ajudam',
        after: '3p4p5p6p7p',
        afterLabel: 'ajudam',
      },
      {
        type: 'tip',
        md: 'Só pela conta: 3 a 7 > 2 e 8 > 1 e 9 > honras. O que tira uma honra do fim da fila é o yaku que ela pode dar.',
      },
      { type: 'heading', text: 'Prefira esperas de dois lados' },
      {
        type: 'text',
        md: 'Conte quantas pedras servem: cada tipo tem 4 cópias.',
      },
      {
        type: 'hand',
        mpsz: '23m',
        caption: 'Dois lados: até 8 pedras',
        after: '14m',
        afterLabel: 'espera',
      },
      {
        type: 'hand',
        mpsz: '13m',
        caption: 'No meio: até 4 pedras',
        after: '2m',
        afterLabel: 'espera',
      },
      {
        type: 'hand',
        mpsz: '12m',
        caption: 'Na ponta: até 4 pedras',
        after: '3m',
        afterLabel: 'espera',
      },
    ],
  },
  {
    id: 'formas-espera',
    section: 'estrategia',
    title: 'Formas de espera',
    termos: ['ryanmen', 'kanchan', 'penchan', 'shanpon', 'tanki', 'shanten', 'ukeire'],
    blocks: [
      { type: 'text', md: 'Na hora de escolher o descarte, pense em **quantas pedras** ainda completam cada forma. Quanto mais, mais rápido a mão anda.' },
      { type: 'heading', text: 'As cinco esperas' },
      { type: 'hand', mpsz: '45s', after: '36s', afterLabel: 'espera', caption: 'Ryanmen: dois lados, até 8 pedras' },
      { type: 'hand', mpsz: '57p', after: '6p', afterLabel: 'espera', caption: 'Kanchan: no meio, até 4 pedras' },
      { type: 'hand', mpsz: '12m', after: '3m', afterLabel: 'espera', caption: 'Penchan: no canto, até 4 pedras' },
      { type: 'hand', mpsz: '77p 99m', after: '7p9m', afterLabel: 'espera', caption: 'Shanpon: dois pares, até 4 pedras' },
      { type: 'hand', mpsz: '1z', after: '1z', afterLabel: 'espera', caption: 'Tanki: espera o par, até 3 pedras' },
      { type: 'text', md: '==Ryanmen > kanchan > penchan==. O kanchan vira ryanmen com uma compra, o penchan precisa de duas.' },
      { type: 'tip', md: 'Mais avançadas: **nobetan** (3456 espera 3 ou 6), **sanmenchan** (23456 espera 1, 4 ou 7) e **entotsu** (444-56 com 88). Estão no Guia de bolso, em Formas de espera.' },
      { type: 'heading', text: 'Shanten e ukeire' },
      { type: 'text', md: '**Shanten** é quantas pedras faltam para o tenpai. **Ukeire** são as pedras que baixam o shanten e quantas delas ainda podem vir.' },
      { type: 'text', md: 'Entre dois descartes, fique com o que deixa mais ukeire. Por isso honras e terminais soltos saem antes: aceitam menos pedras.' },
      { type: 'heading', text: 'Shanten perfeito' },
      { type: 'hand', mpsz: '123p 789s 445m 67p 22z', caption: '1-shanten perfeito: dois ryanmen e dois pares' },
      { type: 'text', md: 'Com dois ryanmen e dois pares, a mão chega ao tenpai por chi, pon ou compra, sempre com espera de dois lados. Com três ryanmen e três pares, é um **2-shanten perfeito**.' },
      { type: 'appLink', tool: 'calculadora', label: 'Analisar descarte na Calculadora' },
    ],
  },
  {
    id: 'quando-defender',
    section: 'estrategia',
    title: 'Atacar ou defender?',
    termos: ['tenpai', 'riichi'],
    blocks: [
      {
        type: 'text',
        md: 'Quando alguém declara Riichi, olhe para a sua mão. **Shanten** é quanto falta para o tenpai: em 1-shanten falta uma pedra, em 2-shanten faltam duas.',
      },
      {
        type: 'hand',
        mpsz: '234m 567p 11s 345s 78p',
        caption: 'Tenpai: espera o 6 ou o 9 de Pin',
      },
      {
        type: 'hand',
        mpsz: '234m 567p 11s 34s 78p 9m',
        caption: '1-shanten: falta uma pedra para o tenpai',
      },
      {
        type: 'text',
        md: '- **Em tenpai**: atacar costuma valer a pena, ainda mais se você é o oya. Depende de quanto a sua mão vale.\n- **1-shanten**: pense se muitas pedras ainda ajudam e se a mão vale o risco.\n- **2-shanten ou mais**: ==defenda==.',
      },
      { type: 'heading', text: 'O que pesar' },
      {
        type: 'text',
        md: '- Quantas doras estão à vista?\n- Quem está em tenpai é o oya? Ele ganha 1,5×.\n- Quanto vale a sua mão?\n- Como está o placar?\n- Quantas mãos faltam para a partida acabar?',
      },
    ],
  },
  {
    id: 'defesa',
    section: 'estrategia',
    title: 'Defesa: genbutsu',
    termos: ['riichi', 'furiten'],
    blocks: [
      {
        type: 'text',
        md: 'Defender é descartar a pedra com ==menos chance== de ser a espera de quem declarou Riichi.',
      },
      {
        type: 'text',
        md: 'A base de tudo é o **furiten**: se ==qualquer== pedra da espera dele está nos descartes dele, ele não pode fazer ron com nenhuma das esperas, nem com as outras.',
      },
      {
        type: 'hand',
        mpsz: '45s',
        caption: 'Se ele espera com 4-5 de Sou e já descartou o 3…',
        after: '3s6s',
        afterLabel: 'furiten nas duas',
      },
      { type: 'heading', text: 'Genbutsu: as pedras dele' },
      {
        type: 'text',
        md: 'Tudo o que o jogador em Riichi ==já descartou== é 100% seguro contra ele: se essa pedra fosse uma espera dele, ele estaria em furiten e não poderia fazer ron.',
      },
      {
        type: 'hand',
        mpsz: '9m 2z 7p 3s',
        caption: 'Descartes dele: todas são seguras contra ele',
      },
      {
        type: 'tip',
        md: 'Só genbutsu é 100%. Suji, kabe e o resto não garantem nada, mas são muito mais seguros que uma pedra qualquer.',
      },
      {
        type: 'text',
        md: '**Na dúvida**: genbutsu primeiro, depois honras que já saíram duas ou três vezes, depois suji. Desistir de uma mão fraca é jogar bem.',
      },
    ],
  },
  {
    id: 'suji',
    section: 'estrategia',
    title: 'Defesa: suji',
    termos: ['furiten', 'ryanmen'],
    blocks: [
      {
        type: 'text',
        md: 'Os descartes de quem declarou Riichi mostram pedras mais seguras para você. Se ele descartou um 4, o ==1 e o 7== do mesmo naipe ficam mais seguros.',
      },
      {
        type: 'text',
        md: 'Esses números de 3 em 3 (1-4-7, 2-5-8 e 3-6-9) se chamam **suji**. Eles protegem contra a espera de dois lados, a mais comum.',
      },
      { type: 'heading', text: 'Por que funciona' },
      {
        type: 'text',
        md: 'Ele descartou o **5 de Pin**. Se esperasse com 3-4 ou com 6-7 de Pin, o 5 seria uma das esperas e ele estaria em furiten. Então ele ==não espera== por essas duas formas:',
      },
      {
        type: 'hand',
        mpsz: '34p',
        caption: '3-4 esperaria o 2 ou o 5: impossível',
        after: '2p5p',
        afterLabel: 'espera',
      },
      {
        type: 'hand',
        mpsz: '67p',
        caption: '6-7 esperaria o 5 ou o 8: impossível',
        after: '5p8p',
        afterLabel: 'espera',
      },
      {
        type: 'text',
        md: 'Por isso o **2 e o 8 de Pin** ficam mais seguros: são os suji do 5.',
      },
      { type: 'heading', text: 'As três referências' },
      {
        type: 'text',
        md: 'O 4, o 5 e o 6 são as referências porque cada um corta ==duas== esperas de dois lados. Se ele descartou um deles, ==descartar os suji== dele é mais seguro para você:',
      },
      {
        type: 'hand',
        mpsz: '4p',
        caption: 'Ele descartou o 4: você pode soltar o 1 e o 7 com menos risco',
        after: '1p7p',
        afterLabel: 'mais seguras',
      },
      {
        type: 'hand',
        mpsz: '5p',
        caption: 'Ele descartou o 5: o 2 e o 8 ficam mais seguros',
        after: '2p8p',
        afterLabel: 'mais seguras',
      },
      {
        type: 'hand',
        mpsz: '6p',
        caption: 'Ele descartou o 6: o 3 e o 9 ficam mais seguros',
        after: '3p9p',
        afterLabel: 'mais seguras',
      },
      { type: 'heading', text: 'O que o suji não cobre' },
      {
        type: 'hand',
        mpsz: '46p',
        caption: 'No meio: 4-6 espera o 5 mesmo com o 2 e o 8 descartados',
        after: '5p',
        afterLabel: 'espera',
      },
      {
        type: 'text',
        md: 'Suji não protege contra espera no meio, na ponta (1-2 esperando 3), no par ou em trinca.',
      },
      {
        type: 'tip',
        md: 'É justamente aí que mora a **armadilha de suji**: quem conhece a regra pode esperar num suji de propósito. Você vai ver como, logo depois do meio suji.',
      },
      { type: 'heading', text: 'Nem todo suji é igual' },
      {
        type: 'text',
        md: '- **1 e 9**: os mais seguros. Só podem ser esperados no par ou numa trinca.\n- **2 e 8**: também podem ser esperados no meio (o 2 com 1-3).\n- **3 e 7**: os menos seguros. Também podem ser esperados no meio e na ponta (o 3 com 1-2).',
      },
      {
        type: 'text',
        md: 'Cuidado com o suji da ==pedra do Riichi==. Quem tem 1-3-5 e solta o 5 para declarar fica esperando o 2, que parece seguro pelo suji do 5. Isso não vale para o 1 e o 9.',
      },
      {
        type: 'tip',
        md: 'Quanto mais suji já saíram nos descartes dele, mais perigosas ficam as outras pedras: se ele espera dos dois lados, a espera está num dos suji que faltam.',
      },
    ],
  },
  {
    id: 'meio-suji',
    section: 'estrategia',
    title: 'Defesa: meio suji e nakasuji',
    termos: ['ryanmen'],
    blocks: [
      { type: 'heading', text: 'Meio suji' },
      {
        type: 'hand',
        mpsz: '8m',
        caption: 'Ele descartou só o 8: o 5 fica só um pouco mais seguro',
        after: '5m',
        afterLabel: 'meio seguro',
      },
      {
        type: 'text',
        md: 'O 8 corta o 6-7 (que esperaria 5 ou 8), mas não o 3-4. Ele ainda pode esperar o 5 com 3-4:',
      },
      {
        type: 'hand',
        mpsz: '34m',
        caption: 'Ainda possível: espera o 2 ou o 5',
        after: '2m5m',
        afterLabel: 'espera',
      },
      {
        type: 'text',
        md: 'Por isso o 5 é só **meio suji**: mais seguro que nada, menos que um suji de verdade.',
      },
      { type: 'heading', text: 'Nakasuji' },
      {
        type: 'hand',
        mpsz: '2s8s',
        caption: 'Ele descartou o 2 e o 8: o 5 fica tão seguro quanto um suji',
        after: '5s',
        afterLabel: 'mais segura',
      },
      {
        type: 'text',
        md: 'Com o 2 **e** o 8 descartados, o 3-4 e o 6-7 ficam impossíveis. O 5 fica protegido dos dois lados e vale como ==um suji de verdade==. O mesmo vale para o 4 (1 e 7) e o 6 (3 e 9).',
      },
    ],
  },
  {
    id: 'armadilha-suji',
    section: 'estrategia',
    title: 'Ataque: armadilha de suji',
    termos: ['riichi', 'furiten'],
    blocks: [
      {
        type: 'text',
        md: 'Agora do outro lado da mesa: quem defende com suji acha que, se você descartou um 4, o 1 e o 7 são seguros. A **armadilha de suji** é ==esperar justamente nesse suji==, com uma forma que o suji não cobre.',
      },
      { type: 'heading', text: 'Como montar' },
      {
        type: 'hand',
        mpsz: '4m 68m',
        caption: 'Você tem o 4 e o 6-8 de Man',
      },
      {
        type: 'steps',
        items: [
          '**Descarte a isca**: o 4 de Man. Para os outros, o 1 e o 7 de Man passam a parecer seguros.',
          'Fique com a espera **no meio**: o 6-8 espera o 7, o suji do 4 que você soltou.',
          'Quem defende com suji descarta o 7 achando que está seguro, e você faz ron.',
        ],
      },
      {
        type: 'hand',
        mpsz: '68m',
        caption: 'Espera o 7, que parece seguro por causa do 4 descartado',
        after: '7m',
        afterLabel: 'espera',
      },
      { type: 'heading', text: 'Outras formas que funcionam' },
      {
        type: 'hand',
        mpsz: '89m',
        caption: 'Na ponta: 8-9 espera o 7',
        after: '7m',
        afterLabel: 'espera',
      },
      {
        type: 'hand',
        mpsz: '11m 55p',
        caption: 'Dois pares: espera o 1 (suji do 4) ou o 5 de Pin',
        after: '1m5p',
        afterLabel: 'espera',
      },
      {
        type: 'text',
        md: 'O que ==não funciona== é a espera de dois lados: com o 4 descartado, um 5-6 esperando 4 ou 7 deixa você em **furiten**, porque o 4 está nos seus descartes.',
      },
      {
        type: 'hand',
        mpsz: '56m',
        caption: 'Furiten: o 4 é uma das esperas e já está nos seus descartes',
        after: '4m7m',
        afterLabel: 'não serve',
      },
      { type: 'heading', text: 'A isca mais forte' },
      {
        type: 'text',
        md: 'Declarar Riichi ==com a própria isca==. Todo mundo olha a pedra do Riichi e confia nos suji dela. Uma isca descartada cedo também ajuda, porque soma o sotogawa: o lado de fora parece ainda mais seguro.',
      },
      { type: 'heading', text: 'Cuidados' },
      {
        type: 'text',
        md: '- Espera no meio ou na ponta aceita **menos pedras** (até 4) que a de dois lados (até 8). Só vale trocar quando a armadilha compensa.\n- Funciona contra quem **defende com suji**. Iniciantes descartam sem ler os seus descartes, e jogadores experientes desconfiam de suji perto do Riichi.\n- Não exagere: se você sempre faz armadilha, os outros param de confiar nos seus suji.',
      },
    ],
  },
  {
    id: 'kabe',
    section: 'estrategia',
    title: 'Defesa: kabe',
    termos: ['ryanmen'],
    blocks: [
      {
        type: 'text',
        md: '**Kabe** quer dizer parede. É olhar onde estão as 4 cópias de uma pedra: nos descartes, nas chamadas, no indicador de dora e na sua mão. Quando ==as 4 estão à vista==, ninguém mais pode ter um grupo que precise dela.',
      },
      {
        type: 'hand',
        mpsz: '3333p',
        caption: 'As 4 cópias do 3 de Pin estão à vista',
      },
      {
        type: 'hand',
        mpsz: '23p 34p 13p',
        caption: 'Nenhum destes é possível: todos precisam de um 3',
      },
      {
        type: 'hand',
        mpsz: '3p',
        caption: 'Atrás da parede',
        after: '1p2p',
        afterLabel: 'mais seguras',
      },
      {
        type: 'tip',
        md: 'Kabe não deixa a pedra 100% segura: ela ainda pode ser esperada no par ou numa trinca. Mas ela fica bem mais segura que uma pedra qualquer.',
      },
      { type: 'heading', text: 'Quais pedras ficam mais seguras' },
      {
        type: 'table',
        headers: ['As 4 à vista', 'Ficam mais seguras'],
        rows: [
          ['2', '1'],
          ['3', '1 e 2'],
          ['4', '2 e 3'],
          ['5', '3 e 7'],
          ['6', '7 e 8'],
          ['7', '8 e 9'],
          ['8', '9'],
        ],
      },
      {
        type: 'text',
        md: 'Com 2, 3 ou 4, as duas pedras de ==antes== ficam mais seguras. Com 6, 7 ou 8, as duas de ==depois==. Com o 5, o 3 e o 7.',
      },
      {
        type: 'hand',
        mpsz: '1111s',
        caption: 'Terminal: as 4 cópias à vista não protegem nada',
      },
      { type: 'heading', text: 'No chance e one chance' },
      {
        type: 'hand',
        mpsz: '6666m',
        caption: 'No chance: as 4 à vista',
      },
      {
        type: 'hand',
        mpsz: '666m',
        caption: 'One chance: 3 das 4 à vista',
      },
      {
        type: 'text',
        md: '- **No chance**: não há chance de espera de dois lados com ela, e vale também contra espera no meio. É tão seguro quanto suji, ou mais.\n- **One chance**: é menos provável que alguém tenha a última, mas pode ter. Vale mais no começo e no meio da mão. Perto do fim, a última cópia já pode estar na mão de alguém.',
      },
    ],
  },
  {
    id: 'sotogawa',
    section: 'estrategia',
    title: 'Defesa: sotogawa',
    termos: ['riichi'],
    blocks: [
      {
        type: 'text',
        md: '**Sotogawa** é o lado de fora. Quem descarta uma pedra do meio ==logo no começo== (na primeira fileira) provavelmente não guardava as pedras entre ela e a ponta do naipe: se guardasse, ela seria útil.',
      },
      {
        type: 'hand',
        mpsz: '233m 334m',
        caption: 'Com um destes, ele não soltaria o 3 de Man cedo',
      },
      {
        type: 'text',
        md: 'Se soltou, provavelmente já completou o grupo. As pedras até 2 números de distância, ==indo para a ponta==, ficam um pouco mais seguras:',
      },
      {
        type: 'hand',
        mpsz: '3m',
        caption: 'Ele descartou o 3 cedo: o 1 e o 2 (lado de fora) ficam um pouco mais seguros',
        after: '1m2m',
        afterLabel: 'mais seguras',
      },
      {
        type: 'table',
        headers: ['Descartou cedo', 'Lado de fora'],
        rows: [
          ['2', '1'],
          ['3', '1 e 2'],
          ['4', '2 e 3'],
          ['5', '3 e 7'],
          ['6', '7 e 8'],
          ['7', '8 e 9'],
          ['8', '9'],
        ],
      },
      {
        type: 'text',
        md: '- Funciona melhor contra quem joga bem: a ideia supõe que o jogador descarta com eficiência.\n- Uma pedra que é sotogawa **e** suji ao mesmo tempo é mais segura.\n- Não vale para a pedra com que ele declarou Riichi, mesmo que cedo.',
      },
      {
        type: 'hand',
        mpsz: '3p5p',
        caption: 'Ele descartou o 3 e o 5: o 2 é sotogawa do 3 e suji do 5',
        after: '2p',
        afterLabel: 'bem mais segura',
      },
    ],
  },
  {
    id: 'matagi-suji',
    section: 'estrategia',
    title: 'Defesa: matagi suji',
    termos: ['riichi'],
    blocks: [
      {
        type: 'text',
        md: '**Matagi suji** é o contrário do sotogawa: mostra as pedras ==mais perigosas==. Olha para os descartes do fim, em especial a pedra com que ele declarou Riichi.',
      },
      {
        type: 'hand',
        mpsz: '3m',
        caption: 'Declarou Riichi soltando o 3 de Man',
      },
      {
        type: 'hand',
        mpsz: '233m 334m',
        caption: 'Pode ter saído de um destes',
      },
      {
        type: 'hand',
        mpsz: '23m 34m',
        caption: 'Sobrou na mão um 2-3 ou um 3-4',
      },
      {
        type: 'hand',
        mpsz: '3m',
        caption: 'Então as esperas mais prováveis são 1-4 e 2-5',
        after: '1m4m2m5m',
        afterLabel: 'mais perigosas',
      },
      {
        type: 'text',
        md: 'Vale para qualquer pedra: as perigosas são as esperas de dois lados que ==passam por cima== dela.',
      },
      {
        type: 'tip',
        md: 'Não precisa decorar o matagi suji. Na defesa a ordem é genbutsu, depois suji e kabe, depois sotogawa. O matagi suji ajuda a decidir entre atacar ou recuar.',
      },
      {
        type: 'text',
        md: `Para ir mais fundo: [Suji in mahjong, do NPMahjong](${ARTIGO_SUJI}), em inglês.`,
      },
    ],
  },
]

const moduloRegras = criarModuloRegras(topicosRegras)
const modulo = criarBuscaModulo(modulos)

export const tutorialParts: TutorialPart[] = [
  {
    id: 'primeiras-partidas',
    number: 1,
    title: 'Primeiras partidas',
    cover: 'O essencial para jogar sua primeira partida, ainda sem yaku e sem contar pontos.',
    modules: ['pedras', 'mesa', 'mao', 'turno', 'fim-partida'].map(modulo),
  },
  {
    id: 'ir-alem',
    number: 2,
    title: 'Para ir além',
    cover:
      'Yaku: as regras do jogo de verdade, ainda sem contar pontos.',
    milestone: {
      title: 'Você já pode jogar!',
      md: 'Antes de seguir, ==jogue uma rodada== (um tonpuusen). Por enquanto, sem yaku e sem contar pontos: quem completa a mão ganha, e o Leste passa adiante como você acabou de ver.\nO que você viu até aqui é a **base**. O jogo completo vai além, e os próximos módulos mostram o resto.',
    },
    modules: ['yakus'].map(modulo),
  },
  {
    id: 'pontos-parte',
    number: 3,
    title: 'Pontos',
    cover: 'Quanto vale cada mão, com dora e kan.',
    milestone: {
      title: 'Jogue de novo!',
      md: 'Antes dos pontos, ==jogue uma partida== já valendo o yaku. Ainda sem contar pontos: anote quem vence cada mão e, no fim, vence quem ganhou mais mãos.',
    },
    modules: ['pontos', 'dora', 'kan'].map(modulo),
  },
  {
    id: 'aprofundando',
    number: 4,
    title: 'Aprofundando',
    cover:
      'Mais regras que também valem em toda partida.',
    modules: [
      moduloRegras(
        'regras',
        11,
        'Mais regras',
        'Detalhes que também fazem parte do jogo.',
        [
          {
            type: 'quiz',
            question: 'Você espera o 1 ou o 4 de Man e já descartou um 4 de Man. Alguém descarta o 1 de Man. Pode declarar ron?',
            hand: '23m 456p 789s 111z 55p',
            options: simNao(false),
            answer: 'Não. O 4 de Man nos seus descartes deixa você em furiten, e o furiten vale para todas as esperas, inclusive o 1.',
          },
          {
            type: 'quiz',
            question: 'Em furiten, você compra do muro a pedra que completa a mão. Pode vencer?',
            options: simNao(true),
            answer: 'Sim. O furiten só impede o ron. Por tsumo você vence normalmente.',
          },
          {
            type: 'quiz',
            question: 'Você declarou ron, mas a mão não tem nenhum yaku. O que acontece?',
            options: [
              { label: 'Vence mesmo assim, valendo só a dora' },
              { label: 'É chombo: a mão é anulada', correct: true },
              { label: 'Nada, o jogo segue' },
            ],
            answer: 'É chombo. Sem yaku a mão não pode vencer, e declarar vitória assim anula a mão.',
          },
        ],
      ),
    ],
  },
  {
    id: 'estrategia-parte',
    number: 5,
    title: 'Estratégia',
    cover: 'Para jogar melhor: o que descartar e quando se defender.',
    modules: [
      moduloRegras(
        'estrategia',
        12,
        'Estratégia',
        'Para jogar melhor depois das primeiras partidas.',
        [
          {
            type: 'quiz',
            question: 'Sua mão tem 6 blocos. Qual deles você desmancha primeiro?',
            hand: '345m 24m 55p 46p 778s 12s',
            options: [
              { label: '1-2 de Sou', mpsz: '12s', correct: true },
              { label: '2-4 de Man', mpsz: '24m' },
              { label: '7-7-8 de Sou', mpsz: '778s' },
            ],
            answer:
              'O 1-2 de Sou. Ele espera na ponta e só o 3 de Sou completa. O 2-4 de Man ainda pode virar dois lados, e o 7-7-8 aceita três pedras diferentes.',
          },
          {
            type: 'quiz',
            question: 'Você comprou e precisa descartar. Qual pedra sai primeiro?',
            hand: '234m 9m 55p 678p 45s 79s 4z',
            options: [
              { label: 'Norte', mpsz: '4z', correct: true },
              { label: '9 de Man', mpsz: '9m' },
              { label: '7 de Sou', mpsz: '7s' },
            ],
            answer:
              'O Norte (se ele não for o seu vento nem o da rodada). Sozinho ele só vira par e não vale yaku. O 9 de Man ainda pode virar 7-8-9 e o 7-9 de Sou espera o 8.',
          },
          {
            type: 'quiz',
            question: 'O 1 e o 4 de Pin estão sozinhos no naipe. Qual sai?',
            hand: '14p',
            options: [
              { label: '1 de Pin', mpsz: '1p', correct: true },
              { label: '4 de Pin', mpsz: '4p' },
            ],
            answer:
              'O 1 de Pin. O 2 e o 3 que ajudariam o 1 encaixam melhor no 4, que ainda aceita o 5 e o 6.',
          },
          {
            type: 'quiz',
            question:
              'Alguém declarou Riichi. Sua mão está em 2-shanten e não vale muito. O que fazer?',
            options: [{ label: 'Defender', correct: true }, { label: 'Atacar' }],
            answer:
              'Defender. Faltam duas pedras para o tenpai: a chance de chegar lá antes de pagar a mão dele é pequena.',
          },
          {
            type: 'quiz',
            question: 'Ele descartou só o 8 de Man. O 5 de Man é suji?',
            hand: '8m',
            options: [{ label: 'Sim, é suji' }, { label: 'Não, é só meio suji', correct: true }],
            answer:
              'Só meio suji. Ele ainda pode ter 3-4 de Man esperando o 2 ou o 5. Para o 5 valer como suji de verdade, o 2 também precisa ter saído.',
          },
          {
            type: 'quiz',
            question:
              'Você quer montar uma armadilha esperando o 7 de Man com 6-8. Qual pedra é a melhor isca para descartar?',
            hand: '68m',
            options: [
              { label: '4 de Man', mpsz: '4m', correct: true },
              { label: '5 de Man', mpsz: '5m' },
              { label: '9 de Man', mpsz: '9m' },
            ],
            answer:
              'O 4 de Man. O 7 é suji do 4: quem defende com suji acha o 7 seguro e descarta ele para você.',
          },
          {
            type: 'quiz',
            question:
              'Alguém declarou Riichi e as 4 cópias do 3 de Pin estão à vista. Qual destas é a mais segura?',
            hand: '3333p',
            options: [
              { label: '1 de Pin', mpsz: '1p', correct: true },
              { label: '4 de Pin', mpsz: '4p' },
              { label: '6 de Pin', mpsz: '6p' },
            ],
            answer:
              'O 1 de Pin. Ele só seria esperado por um 2-3, e com os quatro 3 à vista ninguém tem 2-3. O 4 e o 6 ainda podem ser esperados de vários jeitos.',
          },
          {
            type: 'quiz',
            question:
              'Você é o oya, na rodada do Leste. Tem um Leste e um Dragão verde soltos. Qual guarda por mais tempo?',
            hand: '1z 6z',
            options: [
              { label: 'Leste', mpsz: '1z', correct: true },
              { label: 'Verde', mpsz: '6z' },
            ],
            answer:
              'O Leste. Para o oya na rodada do Leste, ele é o vento do assento e o da rodada: uma trinca dele vale 2 han.',
          },
        ],
      ),
    ],
  },
  {
    id: 'sanma-parte',
    number: 6,
    title: 'Três jogadores',
    cover: 'Riichi com 3 jogadores. Se a sua mesa só joga com 4, pode pular.',
    optional: 'Opcional',
    modules: [moduloRegras('tres-jogadores', 13, 'Sanma', 'O que muda quando só 3 jogam.')],
  },
]

trocarReferencias(tutorialParts)

/** Verbetes do Glossário do app, mais os termos de mesa que só o guia usa. */
export const glossary: TermoGlossarioGuia[] = [
  { term: 'Chombo', definition: doGlossario('chombo') },
  { term: 'Dora', definition: doGlossario('dora') },
  { term: 'Fu', definition: doGlossario('fu') },
  { term: 'Furiten', definition: doGlossario('furiten') },
  {
    term: 'Genbutsu',
    definition: 'Pedra que o jogador em Riichi já descartou: segura contra ele.',
  },
  { term: 'Han', definition: doGlossario('han') },
  { term: 'Hanchan', definition: doGlossario('hanchan') },
  { term: 'Honba', definition: doGlossario('honba') },
  { term: 'Ko', definition: doGlossario('ko') },
  { term: 'Menzen', definition: doGlossario('menzen') },
  {
    term: 'Muro morto',
    definition: doGlossario('muro-morto') },
  { term: 'Oya', definition: doGlossario('oya') },
  {
    term: 'Suji',
    definition:
      'Números de 3 em 3 no mesmo naipe (1-4-7, 2-5-8, 3-6-9). Mais seguros contra espera de dois lados.',
  },
  { term: 'Tenpai', definition: doGlossario('tenpai') },
  { term: 'Tonpuusen', definition: doGlossario('tonpuusen') },
  { term: 'Yaku', definition: doGlossario('yaku') },
]

export const conteudoPtBR: ConteudoTutorial = {
  tutorialParts,
  leitura: {
    id: 'riichi-book',
    number: '',
    title: 'Para estudar mais',
    blocks: [{ type: 'riichiBook', qrNaCapa: true }],
  },
  glossary,
  ranks: ['Novato', 'Adepto', 'Veterano', 'Especialista', '1º dan'],
  ilustracoes: {
    colunaDuasPedras: '1 coluna = 2 pedras',
    umaSobreOutra: 'uma deitada em cima da outra',
    comprimentoMuro: '17 pedras de comprimento',
    conteDireitaEsquerda: 'conte da direita para a esquerda',
    abertura: 'abertura',
    esquerda: '← esquerda',
    suaDireita: 'sua direita →',
    voceSentado: 'você, sentado de frente para o seu muro',
    indicadorDora: 'indicador de dora',
    reposicaoKan: 'reposição do kan',
    kanDora: 'kan dora',
    compras: '← compras',
    muroMorto: 'muro morto (14 pedras)',
    muroMortoCurto: 'muro morto',
    ponChamada: 'pon (chamada)',
    ordem: 'ordem',
    daVez: 'da vez',
    ventos: { leste: 'Leste', sul: 'Sul', oeste: 'Oeste', norte: 'Norte' },
    sufixoOya: ' (oya)',
    dadosExemplo: '2 + 3 = 5 → Leste (o oya)',
    dadosExemploCurto: '2 + 3 = 5 → Leste',
    direitaLeste: '1 = a direita do Leste',
    contaEsquerda: '← conta para a esquerda',
    abreDepois: 'abre depois da 5ª ↘',
    colunasLeste: '5 colunas no Leste',
    colunasSul: '+ 2 no Sul ↘',
    seusDescartes: 'seus descartes: fileiras de 6',
    suaMao: 'sua mão',
    muro: 'muro',
    chamadas: 'chamadas',
    descartes: 'descartes',
  },
}
