import type { ConteudoGuiaBolso } from './tipos'

const IPPATSU = 'Vencer dentro da primeira volta após o Riichi, sem chamadas no meio.'

export const conteudo: ConteudoGuiaBolso = {
  categorias: {
    sequencias: 'Baseados em sequências',
    'terminais-honras': 'Baseados em terminais / honras',
    'trincas-pares': 'Baseados em pares / trincas / quads',
    naipes: 'Baseados em naipes',
    outros: 'Yakus especiais',
  },

  yakus: {
    iipeikou: {
      nome: 'Sequência dupla pura',
      descricao: 'Duas sequências idênticas no mesmo naipe. Só mão fechada.',
    },
    ryanpeikou: {
      nome: 'Duas sequências duplas puras',
      descricao: 'Dois Iipeikou na mesma mão. Só mão fechada. Não acumula com Chiitoitsu.',
    },
    pinfu: {
      nome: 'Mão sem fu',
      descricao:
        '4 sequências + par que não seja de dragão, do vento da rodada nem do vento do seu assento, vencendo com espera ryanmen. Par dos outros ventos pode. Só mão fechada.',
    },
    'sanshoku-doujun': {
      nome: 'Três sequências coloridas',
      descricao: 'A mesma sequência nos três naipes (ex.: 234 de Man, Pin e Sou).',
    },
    ittsuu: { nome: 'Reta pura', descricao: '123, 456 e 789 do mesmo naipe.' },
    tanyao: {
      nome: 'Tudo simples',
      descricao:
        'Apenas pedras de 2 a 8. Sem terminais e sem honras. Vale aberta pela EMA (kuitan).',
    },
    yakuhai: {
      nome: 'Trinca de valor',
      descricao:
        'Trinca ou quad de dragão, do vento da rodada (bakaze) ou do vento do seu assento (jikaze). 1 han por trinca. Vento duplo vale 2.',
    },
    shousangen: {
      nome: 'Três dragões pequenos',
      descricao: 'Duas trincas de dragão + par do terceiro dragão (soma também os Yakuhai).',
    },
    daisangen: { nome: 'Três dragões grandes', descricao: 'Trincas dos três dragões.' },
    shousuushii: {
      nome: 'Quatro ventos pequenos',
      descricao: 'Três trincas de vento + par do quarto vento.',
    },
    daisuushii: { nome: 'Quatro ventos grandes', descricao: 'Trincas dos quatro ventos.' },
    chanta: {
      nome: 'Terminais e honras em tudo',
      descricao:
        'Todo grupo e o par contêm um terminal ou uma honra. Precisa ter pelo menos uma sequência.',
    },
    junchan: {
      nome: 'Terminais em tudo',
      descricao: 'Todo grupo e o par contêm um terminal. Sem honras.',
    },
    honroutou: {
      nome: 'Terminais e honras',
      descricao: 'Só terminais e honras (sempre combina com Toitoi ou Chiitoitsu).',
    },
    chinroutou: { nome: 'Só terminais', descricao: 'Mão formada apenas por 1s e 9s.' },
    tsuuiisou: { nome: 'Só honras', descricao: 'Mão formada apenas por ventos e dragões.' },
    kokushi: {
      nome: 'Treze órfãos',
      descricao: 'Um de cada terminal e honra (13 pedras) + uma repetida. Só fechada.',
    },
    chiitoitsu: {
      nome: 'Sete pares',
      descricao:
        'Sete pares diferentes. Só mão fechada. Quatro pedras iguais não contam como dois pares.',
      dica: 'Vale tentar quando a mão inicial já tem 4 pares. O ideal é começar com 5. Dependendo da mão, pode ser melhor ir para Toitoi.',
    },
    toitoi: { nome: 'Todas trincas', descricao: '4 trincas (ou quads) + 1 par.' },
    sanankou: {
      nome: 'Três trincas ocultas',
      descricao: 'Três trincas formadas sem chamar pedras (o resto da mão pode ser aberto).',
    },
    suuankou: {
      nome: 'Quatro trincas ocultas',
      descricao: 'Quatro trincas formadas sem chamar pedras. Só fechada.',
    },
    'sanshoku-doukou': {
      nome: 'Três trincas coloridas',
      descricao: 'A mesma trinca numérica nos três naipes.',
    },
    sankantsu: { nome: 'Três quads', descricao: 'Três quads, abertos ou fechados.' },
    suukantsu: { nome: 'Quatro quads', descricao: 'Quatro quads.' },
    honitsu: { nome: 'Meio flush', descricao: 'Um único naipe misturado com honras.' },
    chinitsu: { nome: 'Flush completo', descricao: 'Um único naipe, sem honras.' },
    ryuuiisou: {
      nome: 'Tudo verde',
      descricao: 'Apenas 2, 3, 4, 6, 8 de Sou e Dragão Verde.',
    },
    chuuren: {
      nome: 'Nove portões',
      descricao: '1112345678999 de um naipe + qualquer pedra do mesmo naipe. Só fechada.',
    },
    riichi: {
      nome: 'Declarar pronto',
      descricao:
        'Declare em tenpai com a mão fechada, apostando 1.000 pontos. Habilita Ippatsu e Ura-dora.',
    },
    'double-riichi': {
      nome: 'Riichi duplo',
      descricao: 'Riichi declarado no primeiro descarte, sem chamadas antes.',
      apelidos: ['riichi duplo'],
    },
    ippatsu: { nome: 'Ippatsu', descricao: IPPATSU },
    'menzen-tsumo': {
      nome: 'Tsumo fechado',
      descricao: 'Vencer por compra própria (tsumo) com a mão totalmente fechada.',
    },
    haitei: { nome: 'Debaixo do mar', descricao: 'Vencer por tsumo com a última pedra do muro.' },
    houtei: { nome: 'Debaixo do rio', descricao: 'Vencer com o último descarte da mão.' },
    rinshan: {
      nome: 'Flor no topo da montanha',
      descricao: 'Vencer com a pedra de reposição após declarar um kan.',
    },
    chankan: {
      nome: 'Roubando o kan',
      descricao:
        'Vencer com a pedra que outro jogador adiciona a um pon para formar kan. Kan fechado só pode ser roubado para Kokushi.',
    },
    tenhou: { nome: 'Mão celestial', descricao: 'O dealer vence com a mão inicial.' },
    chiihou: {
      nome: 'Mão terrestre',
      descricao: 'Não-dealer vence por tsumo na primeira compra, sem chamadas antes.',
    },
    renhou: {
      nome: 'Mão humana',
      descricao:
        'Vencer por ron antes da sua primeira compra, sem chamadas antes. Não soma outros yakus nem dora (EMA).',
    },
  },

  notaDora:
    'Dora não é yaku: só soma han se a mão já tiver pelo menos um yaku. O indicador aponta a próxima pedra (9→1, N→E, Vermelho→Branco).',
  notaKazoe:
    '**Kazoe yakuman** não é um yaku: é a mão que soma 13 han ou mais (yakus e doras) e passa a valer um Yakuman. Nem toda mesa usa: sem ele, a mão para em Sanbaiman.',

  iniciante: [
    { titulo: 'Yakus essenciais', subtitulo: 'Comece por estes' },
    { titulo: 'Para o próximo passo', subtitulo: 'Aparecem bastante na mesa' },
  ],

  ciclosDora: {
    numeros: { titulo: 'Números', detalhe: 'Sobe um e o 9 volta para o 1.' },
    ventos: { titulo: 'Ventos', detalhe: 'Leste → Sul → Oeste → Norte → Leste.' },
    dragoes: { titulo: 'Dragões', detalhe: 'Branco → Verde → Vermelho → Branco.' },
  },

  nomesHonras: {
    '1z': 'Ton',
    '2z': 'Nan',
    '3z': 'Shaa',
    '4z': 'Pei',
    '5z': 'Haku',
    '6z': 'Hatsu',
    '7z': 'Chun',
  },

  yakuhai: {
    ventos: { Ton: 'Leste', Nan: 'Sul', Sha: 'Oeste', Pei: 'Norte' },
    dragoes: { Haku: 'Dragão branco', Hatsu: 'Dragão verde', Chun: 'Dragão vermelho' },
    tituloRodada: 'Vento da rodada',
    tituloAssento: 'Vento do assento',
    textoDragao: 'Trinca ou quad de {{dragao}}. Vale 1 han.',
    textoVentoRodada: 'Trinca ou quad de {{vento}}, o vento da rodada atual. Vale 1 han.',
    textoVentoAssento: 'Trinca ou quad de {{vento}}, o vento do seu assento. Vale 1 han.',
    dicaVentoDuploRodada:
      'Como esse vento também é o do seu assento, a mesma trinca conta duas vezes (vento duplo) e vale 2 han no total.',
    dicaVentoDuploAssento:
      'Como esse vento também é o da rodada, a mesma trinca conta duas vezes (vento duplo) e vale 2 han no total.',
  },

  secoes: {
    naipes: {
      titulo: 'Naipes',
      intro: 'Pedras numeradas de 1 a 9, em três naipes.',
      aliases: ['naipe', 'naipes'],
      itens: {
        man: { nome: 'Man', apelido: 'Caracteres', aliases: ['man', 'manzu'] },
        pin: { nome: 'Pin', apelido: 'Círculos', aliases: ['pin', 'pinzu'] },
        sou: { nome: 'Sou', apelido: 'Bambus', aliases: ['sou', 'souzu'] },
        terminais: {
          nome: 'Terminais e simples',
          topicos: ['1 e 9 são **terminais**.', '2 a 8 são **simples**.'],
          aliases: ['terminal', 'terminais', 'routouhai', 'simples', 'chunchanpai'],
        },
      },
    },
    honras: {
      titulo: 'Honras',
      intro: 'Pedras sem número: ventos e dragões.',
      aliases: ['honra', 'honras', 'jihai'],
      itens: {
        ventos: {
          nome: 'Ventos',
          texto: 'Ton (Leste), Nan (Sul), Shaa (Oeste), Pei (Norte)',
          aliases: ['vento', 'ventos', 'kazehai', 'leste', 'sul', 'oeste', 'norte'],
        },
        dragoes: {
          nome: 'Dragões',
          texto: 'Haku (Branco), Hatsu (Verde), Chun (Vermelho)',
          aliases: ['dragão', 'dragões', 'dragao', 'dragoes', 'sangenpai'],
        },
      },
    },
    mao: {
      titulo: 'Formação da mão',
      intro: 'A mão comum tem 4 grupos (sequências ou trincas) + 1 par. Só o Chiitoitsu e o Kokushi fogem dessa fórmula.',
      rotulosExemplo: ['Sequência', 'Sequência', 'Trinca', 'Trinca', 'Par'],
      itens: {
        sequencia: {
          nome: 'Sequência',
          texto: 'Três números seguidos do mesmo naipe (ex.: 3-4-5 de Pin). Pode vir de um chi.',
          aliases: ['sequência', 'sequências', 'sequencia', 'sequencias', 'shuntsu'],
        },
        trinca: {
          nome: 'Trinca',
          texto: 'Três pedras iguais. Pode vir de um pon.',
          aliases: ['trinca', 'trincas', 'trio', 'trios', 'koutsu'],
        },
        par: { nome: 'Par', texto: 'Duas pedras iguais.', aliases: ['par', 'pares', 'jantou'] },
      },
    },
    chamadas: {
      titulo: 'Chamadas',
      itens: {
        chamada: {
          nome: 'Chamada',
          leitura: 'naki',
          texto:
            'Pegar o descarte de outro jogador para formar uma combinação com chi, pon ou kan. Toda chamada abre a mão.',
          aliases: [
            'chamada',
            'chamadas',
            'chamar',
            'chamou',
            'chamando',
            'chamado',
            'chamados',
            'naki',
          ],
        },
        menzen: {
          nome: 'Mão fechada / aberta',
          leitura: 'menzen',
          texto:
            'A mão é **fechada** enquanto você não pega nenhum descarte para formar grupo. Uma chamada a deixa **aberta**.',
          topicos: [
            'O **kan fechado** usa só pedras suas e não abre a mão.',
            'Vencer por **ron** não abre a mão.',
            'Riichi, Menzen Tsumo, Pinfu e Iipeikou só valem com a mão fechada.',
          ],
          aliases: ['menzen', 'menzenchin', 'mão fechada', 'mão aberta', 'mao fechada', 'mao aberta'],
        },
        chi: {
          nome: 'Chi',
          texto:
            'Pegar o descarte do jogador à sua esquerda para formar uma sequência. Depois de chamar, vale o kuikae.',
          aliases: ['chi', 'chii'],
        },
        pon: {
          nome: 'Pon',
          texto: 'Pegar o descarte de qualquer jogador para formar uma trinca.',
          aliases: ['pon'],
        },
        kan: {
          nome: 'Kan',
          texto:
            'Quatro pedras iguais. Você compra uma pedra de reposição e revela mais um indicador de dora. Não dá para fazer kan quando o muro acabou: sem pedras, não há reposição.',
          topicos: [
            '**Kan aberto** (daiminkan): você tem três iguais e pega a quarta do descarte de outro jogador. Abre a mão.',
            '**Kan adicionado** (shouminkan): você junta a quarta pedra a um Pon que já tem. A mão já estava aberta, e outro jogador pode vencer com essa pedra (Chankan).',
            '**Kan fechado** (ankan): as quatro pedras são suas. Não abre a mão. Depois do Riichi, só pode se não mudar a sua espera.',
          ],
          aliases: [
            'kan',
            'kans',
            'kantsu',
            'quad',
            'quads',
            'kan aberto',
            'kan adicionado',
            'kan fechado',
            'daiminkan',
            'shouminkan',
            'ankan',
          ],
        },
        kuikae: {
          nome: 'Kuikae',
          texto:
            'Depois de chamar, você não pode descartar na mesma vez a pedra que pegou. No Chi também não pode descartar a da outra ponta da sequência: com 3-4 na mão, quem pega o 2 não pode descartar outro 2 nem o 5. No Pon, vale para a pedra igual.',
          aliases: ['kuikae'],
        },
        kuitan: {
          nome: 'Kuitan',
          texto:
            "Tan'yao com a mão aberta. Permitido pelas regras da EMA, mas algumas mesas jogam sem ele (kuitan nashi).",
          aliases: ['kuitan'],
        },
      },
    },
    vitoria: {
      titulo: 'Espera e vitória',
      itens: {
        tenpai: {
          nome: 'Tenpai',
          texto: 'Falta só uma pedra para completar a mão.',
          aliases: ['tenpai', 'tempai'],
        },
        riichi: {
          nome: 'Riichi',
          texto:
            'Declarar tenpai com a mão fechada, apostando 1.000 pontos. Vale 1 han. Precisa ter pelo menos 1.000 pontos e, na regra mais comum, 4 pedras ou mais no muro.',
          aliases: ['riichi'],
        },
        ippatsu: { nome: 'Ippatsu', aliases: ['ippatsu', 'ipatsu'] },
        tsumo: {
          nome: 'Tsumo',
          texto: 'Vencer com uma pedra comprada por você.',
          aliases: ['tsumo'],
        },
        ron: { nome: 'Ron', texto: 'Vencer com o descarte de outro jogador.', aliases: ['ron'] },
        'ron-duplo': {
          nome: 'Ron duplo',
          leitura: 'daburon',
          texto:
            'Dois jogadores dão ron no mesmo descarte e os dois vencem. Quem descartou paga cada um deles.',
          topicos: [
            '**Atamahane**: algumas mesas não aceitam ron duplo e só um vence. Ganha quem joga primeiro depois de quem descartou.',
            'Com três ron no mesmo descarte, muitas mesas anulam a rodada (sanchahou).',
          ],
          aliases: ['ron duplo', 'double ron', 'daburon', 'atamahane'],
        },
        furiten: {
          nome: 'Furiten',
          texto:
            'Se uma das suas esperas está entre os seus descartes, você não pode vencer por ron, só por tsumo. Vale para **todas** as esperas, não só para a pedra descartada.',
          topicos: [
            '**Pelos descartes**: uma pedra que completaria sua mão está entre os seus descartes.',
            '**Temporário**: você deixou passar uma pedra que completaria sua mão. Dura até o seu próximo descarte.',
            '**De Riichi**: depois do Riichi, você deixou passar uma pedra que completaria sua mão. Dura até o fim da rodada.',
            'Declarar ron em furiten é chombo.',
          ],
          aliases: ['furiten'],
        },
      },
    },
    esperas: {
      titulo: 'Formas de espera',
      intro: 'Como a mão em tenpai espera a última pedra e como medir quanto falta até lá.',
      itens: {
        ryanmen: {
          nome: 'Ryanmen',
          texto:
            'Espera de duas pontas: dois números seguidos que completam com a pedra de qualquer lado (3-4 espera 2 ou 5).',
          aliases: ['ryanmen'],
        },
        kanchan: {
          nome: 'Kanchan',
          texto:
            'Espera no meio: dois números com um buraco entre eles (5-7 espera só o 6). 1 tipo, até 4 pedras. Vira ryanmen com uma compra (5-7 com um 4 ou um 8).',
          aliases: ['kanchan'],
        },
        penchan: {
          nome: 'Penchan',
          texto:
            'Espera de canto: 1-2 espera só o 3, e 8-9 só o 7. 1 tipo, até 4 pedras. Precisa de duas compras para virar ryanmen, por isso é a mais fraca das três.',
          aliases: ['penchan'],
        },
        shanpon: {
          nome: 'Shanpon',
          texto:
            'Dois pares esperando: o que virar trinca fecha a mão e o outro fica de par (7p7p e 9m9m esperam 7p ou 9m). 2 tipos, até 4 pedras.',
          aliases: ['shanpon'],
        },
        tanki: {
          nome: 'Tanki',
          texto:
            'Espera do par: quatro grupos prontos e uma pedra sozinha esperando a igual. 1 tipo, até 3 pedras. É fácil trocar a pedra por outra melhor.',
          aliases: ['tanki'],
        },
        nobetan: {
          nome: 'Nobetan',
          texto:
            'Avançada: quatro números seguidos em que qualquer ponta vira o par (3456 espera 3 ou 6). 2 tipos, até 6 pedras.',
          aliases: ['nobetan'],
        },
        sanmenchan: {
          nome: 'Sanmenchan',
          texto:
            'Avançada: cinco números seguidos, um ryanmen colado num grupo (23456 espera 1, 4 ou 7). 3 tipos, até 11 pedras.',
          aliases: ['sanmenchan', 'sanmen'],
        },
        entotsu: {
          nome: 'Entotsu',
          texto:
            'Avançada: trinca encostada em dois números, mais um par (444-56 com 88 espera 4, 7 ou 8). Junta ryanmen e shanpon.',
          aliases: ['entotsu'],
        },
        shanten: {
          nome: 'Shanten',
          texto:
            'Quantas pedras faltam para o tenpai. Em 1-shanten falta uma, em 2-shanten faltam duas. Na prática, 3-shanten ou mais é tudo parecido: a mão ainda está longe.',
          aliases: ['shanten', '1-shanten', '2-shanten'],
        },
        'shanten-perfeito': {
          nome: 'Shanten perfeito',
          texto:
            '**1-shanten perfeito**: dois ryanmen e dois pares. Fica em tenpai por chi, pon ou compra, e sempre deixa escolher uma espera de dois lados. **2-shanten perfeito**: três ryanmen e três pares, que sempre podem virar um 1-shanten perfeito.',
          aliases: ['shanten perfeito', '1-shanten perfeito', '2-shanten perfeito'],
        },
        ukeire: {
          nome: 'Ukeire',
          texto:
            'Aceitação: as pedras que baixam o shanten e quantas delas ainda podem vir. Conta 4 de cada e tira as que você já vê na mão, nos descartes, nas chamadas e no indicador de dora.',
          aliases: ['ukeire', 'aceitação'],
        },
        eficiencia: {
          nome: 'Eficiência',
          texto:
            'Escolher o descarte que deixa mais ukeire. Por isso ryanmen (até 8 pedras) vale mais que kanchan ou penchan (até 4), e honras e terminais soltos saem primeiro: formam menos grupos.',
          aliases: ['eficiência', 'eficiencia'],
        },
      },
    },
    dora: {
      titulo: 'Dora',
      itens: {
        dora: {
          nome: 'Dora',
          texto: 'Pedra bônus apontada pelo indicador. Cada uma vale 1 han, mas não é yaku.',
          topicos: [
            'O **indicador** é a pedra virada no muro morto.',
            'A dora é a pedra seguinte na ordem abaixo (indicador 7 de Pin → dora 8 de Pin).',
          ],
          aliases: ['dora', 'doras', 'indicador', 'indicadores', 'indicador de dora'],
        },
        'kan-dora': {
          nome: 'Kan-dora',
          texto: 'Cada kan revela mais um indicador.',
          aliases: ['kan-dora', 'kandora', 'kan dora'],
        },
        'ura-dora': {
          nome: 'Ura-dora',
          texto:
            'Pedra embaixo de cada indicador. Só é revelada para quem vence depois de declarar Riichi.',
          aliases: ['ura-dora', 'uradora', 'ura dora'],
        },
        'aka-dora': {
          nome: 'Aka dora',
          apelido: '5 vermelho',
          texto: 'Cada 5 vermelho vale 1 dora. Só conta com a regra Aka dora ligada.',
          aliases: [
            'aka dora',
            'aka-dora',
            'akadora',
            '5 vermelho',
            '5 vermelhos',
            'cinco vermelho',
            'cincos vermelhos',
          ],
        },
        'dora-flamejante': {
          nome: 'Dora flamejante',
          texto:
            'Regra local: quando o indicador de dora é um 5 vermelho, cada dora daquele indicador vale 2 han. Só vale com o Aka dora ligado.',
          aliases: ['dora flamejante', 'flamejante'],
        },
        eclipse: {
          nome: 'Dora Eclipse / Sombra',
          texto:
            'Modo de mesa com mais dora e um castigo para quem guarda a própria pedra indicadora.',
          topicos: [
            'Pontuação inicial: 50.000.',
            '3 indicadores de dora abertos desde o início (máximo 5 com kans).',
            'Dora +2 han.',
            'Sombra −1 han (pedra igual ao indicador).',
            'Ura-dora e Sombra do ura valem com riichi.',
            'Dora e Sombra não contam como Yaku.',
            'A Sombra não reduz a mão abaixo de 1 han.',
            'Exemplo: Riichi + Tsumo + Pinfu + 2 Ura-dora − 1 Sombra = 4 han 20 fu = 5.200.',
          ],
          aliases: ['dora eclipse', 'eclipse', 'sombra'],
        },
      },
    },
    pontuacao: {
      titulo: 'Pontuação',
      itens: {
        yaku: {
          nome: 'Yaku',
          texto: 'Condição de pontuação. Toda mão precisa de pelo menos um yaku para vencer.',
          aliases: ['yaku', 'yakus'],
        },
        han: {
          nome: 'Han',
          texto: 'Valor de cada yaku e dora. Quanto mais han, mais pontos.',
          aliases: ['han'],
        },
        fu: {
          nome: 'Fu',
          texto:
            'Pontos pela forma da mão (trincas, espera, jeito de vencer). Ajustam o valor até 4 han.',
          aliases: ['fu'],
        },
      },
    },
    patamares: {
      titulo: 'Patamares de pontuação',
      aliases: ['patamar', 'patamares'],
      itens: {
        mangan: {
          nome: 'Mangan',
          texto:
            '5 han, ou 4 han com 40 fu ou mais, ou 3 han com 70 fu ou mais. Vale {{ko}} ({{oya}} sendo oya).',
          aliases: ['mangan', 'mangans'],
        },
        haneman: {
          nome: 'Haneman',
          texto: '6 ou 7 han. Vale {{ko}} ({{oya}} sendo oya).',
          aliases: ['haneman', 'hanemans'],
        },
        baiman: {
          nome: 'Baiman',
          texto: '8 a 10 han. Vale {{ko}} ({{oya}} sendo oya).',
          aliases: ['baiman', 'baimans'],
        },
        sanbaiman: {
          nome: 'Sanbaiman',
          texto: '11 ou 12 han. Vale {{ko}} ({{oya}} sendo oya).',
          aliases: ['sanbaiman', 'sanbaimans'],
        },
        yakuman: {
          nome: 'Yakuman',
          texto: 'Mão máxima. Vale {{ko}} ({{oya}} sendo oya).',
          aliases: ['yakuman', 'yakumans', 'kazoe yakuman'],
        },
      },
    },
    mesa: {
      titulo: 'Mesa',
      itens: {
        muro: {
          nome: 'Muro',
          texto:
            'As pedras viradas para baixo, em duas camadas, de onde todos compram.',
          aliases: ['muro', 'muros', 'parede'],
        },
        'muro-morto': {
          nome: 'Muro morto',
          leitura: 'wanpai',
          texto:
            '14 pedras separadas na abertura, fora das compras normais. Nele ficam os indicadores de dora e as reposições do kan.',
          aliases: ['muro morto', 'wanpai'],
        },
        descartes: {
          nome: 'Descartes',
          leitura: 'kawa',
          texto:
            'As pedras que cada jogador joga fora, viradas para cima à sua frente, em fileiras de 6.',
          aliases: ['descartes', 'kawa'],
        },
        oya: {
          nome: 'Oya',
          texto:
            'O dealer, sempre o Leste. Ganha 1,5× ao vencer. Se vencer ou ficar em tenpai no empate, faz renchan.',
          aliases: ['oya', 'dealer', 'dealers'],
        },
        renchan: {
          nome: 'Renchan',
          texto:
            'Quando o oya continua como dealer na mão seguinte. Acontece se ele vencer ou se ficar em tenpai num empate. O vento dos jogadores não gira e o contador de honba sobe.',
          aliases: ['renchan'],
        },
        ko: {
          nome: 'Ko',
          texto: 'Os outros três jogadores, que não são o dealer.',
          aliases: ['ko'],
        },
        honba: {
          nome: 'Honba',
          texto:
            'Contador de mãos extras. Sobe a cada renchan ou empate e zera quando um ko vence. Cada honba soma 300 pontos ao próximo vencedor (no tsumo, 100 de cada jogador).',
          aliases: ['honba', 'honbas'],
        },
        empate: {
          nome: 'Empate / Ryuukyoku',
          texto: 'Rodada termina sem vencedor quando o muro acaba.',
          aliases: ['empate', 'empates', 'empatada', 'empatado', 'ryuukyoku'],
        },
        'empate-abortivo': {
          nome: 'Empate abortivo',
          leitura: 'tochuu ryuukyoku',
          texto:
            'A rodada é anulada antes de o muro acabar. O oya continua e o honba sobe. As regras da EMA não usam empate abortivo, mas muitas mesas usam. Os casos comuns:',
          topicos: [
            '**Kyuushu kyuuhai**: 9 terminais ou honras diferentes na mão inicial. O jogador pode anular a rodada.',
            '**Suufon renda**: os quatro jogadores descartam o mesmo vento na primeira volta.',
            '**Suucha riichi**: os quatro jogadores declaram Riichi.',
            '**Suukaikan**: quatro kans de jogadores diferentes.',
            '**Sanchahou**: três jogadores dão ron no mesmo descarte.',
          ],
          aliases: [
            'empate abortivo',
            'empates abortivos',
            'tochuu ryuukyoku',
            'kyuushu kyuuhai',
            'suufon renda',
            'suucha riichi',
            'suukaikan',
            'sanchahou',
          ],
        },
        chombo: {
          nome: 'Chombo',
          texto: 'Erro grave que anula a mão: vencer sem yaku, sem a mão completa ou em furiten, Riichi sem tenpai, derrubar o muro. A mão é jogada de novo com o mesmo honba.',
          topicos: [
            'Multa mais comum: um Mangan pago como num tsumo. O ko paga 4.000 ao oya e 2.000 aos outros, e o oya paga 4.000 a cada um.',
            'Torneios costumam cobrar mais. Combine antes de jogar.',
          ],
          aliases: ['chombo'],
        },
        pao: {
          nome: 'Pao',
          texto:
            'Responsabilidade por um yakuman: quem deu a última trinca visível que completa Daisangen (três dragões) ou Daisuushii (quatro ventos) responde pelo pagamento dele.',
          topicos: [
            'No tsumo, o responsável paga sozinho o valor do yakuman.',
            'No ron de outra pessoa, o responsável e quem descartou pagam metade cada um, e o honba fica com quem descartou.',
            'Algumas regras incluem Suukantsu. Combine antes de jogar.',
          ],
          aliases: ['pao', 'sekinin barai'],
        },
        tobi: {
          nome: 'Tobi',
          texto:
            'Quando alguém fica com pontos negativos, a partida acaba na hora, mesmo antes da última rodada. Algumas regras, como a da WRC, não usam e deixam o jogo continuar.',
          aliases: ['tobi', 'pontos negativos', 'negativado'],
        },
        tonpuusen: {
          nome: 'Tonpuusen',
          texto:
            'Partida curta, só com a rodada do Leste: cada jogador é oya pelo menos uma vez.',
          aliases: ['tonpuusen', 'tonpu', 'east only'],
        },
        hanchan: {
          nome: 'Hanchan',
          texto:
            'Partida padrão de clubes e torneios: rodada do Leste e depois do Sul.',
          aliases: ['hanchan'],
        },
      },
    },
    sanma: {
      titulo: 'Sanma',
      itens: {
        sanma: {
          nome: 'Sanma',
          leitura: 'sanma',
          texto:
            'Riichi com 3 jogadores (Leste, Sul e Oeste), muito jogado no Japão e no Mahjong Soul. Saem as pedras de 2 a 8 de Man e ficam 108.',
          topicos: [
            'Não existe Chi. Pon e Kan continuam.',
            'O indicador 1m aponta o 9m como dora, e o 9m aponta o 1m.',
            'No tsumo só 2 pagam. No tsumo-son, a parte do Norte se perde.',
            'Sanshoku doujun e Ittsu de Man são impossíveis.',
          ],
          aliases: ['sanma', 'três jogadores', '3 jogadores'],
        },
        kita: {
          nome: 'Kita',
          leitura: 'kita',
          texto:
            'No Sanma, separar um Norte ao lado da mão e comprar uma reposição. Cada Kita vale 1 dora (nukidora) e não conta como chamada: a mão continua fechada.',
          aliases: ['kita', 'nukidora'],
        },
      },
    },
    regras: {
      titulo: 'Regras e entidades',
      itens: {
        ema: {
          nome: 'EMA',
          texto:
            'European Mahjong Association, entidade que organiza o mahjong competitivo na Europa. Publica o RCR (Riichi Competition Rules), regulamento de Riichi usado como referência por muitos clubes fora do Japão.',
          aliases: ['ema', 'rcr'],
        },
        'm-league': {
          nome: 'M.League',
          texto:
            'Liga profissional de Riichi do Japão, criada em 2018. Times patrocinados reúnem jogadores profissionais de várias associações, e as partidas são transmitidas ao vivo, com narração e câmeras mostrando a mão de cada um. É a melhor vitrine para ver jogo de alto nível.',
          aliases: ['m.league', 'm league', 'mleague'],
        },
      },
    },
  },
}
