import type { ConteudoGuiaBolso } from './tipos'

const IPPATSU = 'Win within one go-around after Riichi, with no calls in between.'

export const conteudo: ConteudoGuiaBolso = {
  categorias: {
    sequencias: 'Sequence-based',
    'terminais-honras': 'Terminal / honor-based',
    'trincas-pares': 'Pair / triplet / quad-based',
    naipes: 'Suit-based',
    outros: 'Special yaku',
  },

  yakus: {
    iipeikou: {
      nome: 'Pure double sequence',
      descricao: 'Two identical sequences in the same suit. Closed hand only.',
    },
    ryanpeikou: {
      nome: 'Twice pure double sequence',
      descricao:
        'Two Iipeikou in the same hand. Closed hand only. Does not combine with Chiitoitsu.',
    },
    pinfu: {
      nome: 'No-points hand',
      descricao:
        '4 sequences + a pair that is not a dragon, the round wind or your seat wind, won on a ryanmen wait. A pair of the other winds is fine. Closed hand only.',
    },
    'sanshoku-doujun': {
      nome: 'Mixed triple sequence',
      descricao: 'The same sequence in all three suits (e.g. 234 of Man, Pin and Sou).',
    },
    ittsuu: { nome: 'Pure straight', descricao: '123, 456 and 789 of the same suit.' },
    tanyao: {
      nome: 'All simples',
      descricao: 'Only tiles 2 to 8. No terminals and no honors. Counts open under EMA (kuitan).',
    },
    yakuhai: {
      nome: 'Value triplet',
      descricao:
        'Triplet or quad of a dragon, the round wind (bakaze) or your seat wind (jikaze). 1 han per triplet. A double wind is worth 2.',
    },
    shousangen: {
      nome: 'Little three dragons',
      descricao: 'Two dragon triplets + a pair of the third dragon (the Yakuhai also count).',
    },
    daisangen: { nome: 'Big three dragons', descricao: 'Triplets of all three dragons.' },
    shousuushii: {
      nome: 'Little four winds',
      descricao: 'Three wind triplets + a pair of the fourth wind.',
    },
    daisuushii: { nome: 'Big four winds', descricao: 'Triplets of all four winds.' },
    chanta: {
      nome: 'Half outside hand',
      descricao:
        'Every group and the pair contain a terminal or an honor. Needs at least one sequence.',
    },
    junchan: {
      nome: 'Fully outside hand',
      descricao: 'Every group and the pair contain a terminal. No honors.',
    },
    honroutou: {
      nome: 'All terminals and honors',
      descricao: 'Only terminals and honors (always goes with Toitoi or Chiitoitsu).',
    },
    chinroutou: { nome: 'All terminals', descricao: 'A hand made only of 1s and 9s.' },
    tsuuiisou: { nome: 'All honors', descricao: 'A hand made only of winds and dragons.' },
    kokushi: {
      nome: 'Thirteen orphans',
      descricao: 'One of each terminal and honor (13 tiles) + one duplicate. Closed only.',
    },
    chiitoitsu: {
      nome: 'Seven pairs',
      descricao:
        'Seven different pairs. Closed hand only. Four identical tiles do not count as two pairs.',
      dica: 'Worth trying when your starting hand already has 4 pairs. Ideally start with 5. Depending on the hand, going for Toitoi may be better.',
    },
    toitoi: { nome: 'All triplets', descricao: '4 triplets (or quads) + 1 pair.' },
    sanankou: {
      nome: 'Three concealed triplets',
      descricao: 'Three triplets formed without calling tiles (the rest of the hand can be open).',
    },
    suuankou: {
      nome: 'Four concealed triplets',
      descricao: 'Four triplets formed without calling tiles. Closed only.',
    },
    'sanshoku-doukou': {
      nome: 'Triple triplets',
      descricao: 'The same numbered triplet in all three suits.',
    },
    sankantsu: { nome: 'Three quads', descricao: 'Three quads, open or closed.' },
    suukantsu: { nome: 'Four quads', descricao: 'Four quads.' },
    honitsu: { nome: 'Half flush', descricao: 'A single suit mixed with honors.' },
    chinitsu: { nome: 'Full flush', descricao: 'A single suit, no honors.' },
    ryuuiisou: {
      nome: 'All green',
      descricao: 'Only 2, 3, 4, 6, 8 of Sou and the Green Dragon.',
    },
    chuuren: {
      nome: 'Nine gates',
      descricao: '1112345678999 of one suit + any tile of the same suit. Closed only.',
    },
    riichi: {
      nome: 'Ready declaration',
      descricao:
        'Declare in tenpai with a closed hand, betting 1,000 points. Enables Ippatsu and Ura-dora.',
    },
    'double-riichi': {
      nome: 'Double Riichi',
      descricao: 'Riichi declared on your first discard, with no calls before it.',
    },
    ippatsu: { nome: 'One shot', descricao: IPPATSU },
    'menzen-tsumo': {
      nome: 'Fully concealed hand',
      descricao: 'Win by self-draw (tsumo) with a fully closed hand.',
    },
    haitei: { nome: 'Under the sea', descricao: 'Win by tsumo on the last tile of the wall.' },
    houtei: { nome: 'Under the river', descricao: 'Win on the last discard of the hand.' },
    rinshan: {
      nome: 'After a kan',
      descricao: 'Win with the replacement tile drawn after declaring a kan.',
    },
    chankan: {
      nome: 'Robbing a kan',
      descricao:
        'Win on the tile another player adds to a pon to make a kan. A closed kan can only be robbed for Kokushi.',
    },
    tenhou: { nome: 'Blessing of heaven', descricao: 'The dealer wins with the starting hand.' },
    chiihou: {
      nome: 'Blessing of earth',
      descricao: 'A non-dealer wins by tsumo on their first draw, with no calls before it.',
    },
    renhou: {
      nome: 'Blessing of man',
      descricao:
        'Win by ron before your first draw, with no calls before it. Does not add other yaku or dora (EMA).',
    },
  },

  notaDora:
    'Dora is not a yaku: it only adds han if the hand already has at least one yaku. The indicator points to the next tile (9→1, N→E, Red→White).',
  notaKazoe:
    '**Kazoe yakuman** is not a yaku: it is a hand that adds up to 13 han or more (yaku and dora) and counts as a Yakuman. Not every table uses it: without it, the hand stops at Sanbaiman.',

  iniciante: [
    { titulo: 'Essential yaku', subtitulo: 'Start with these' },
    { titulo: 'For the next step', subtitulo: 'They show up a lot at the table' },
  ],

  ciclosDora: {
    numeros: { titulo: 'Numbers', detalhe: 'Goes up by one and 9 wraps to 1.' },
    ventos: { titulo: 'Winds', detalhe: 'East → South → West → North → East.' },
    dragoes: { titulo: 'Dragons', detalhe: 'White → Green → Red → White.' },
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
    ventos: { Ton: 'East', Nan: 'South', Sha: 'West', Pei: 'North' },
    dragoes: { Haku: 'White dragon', Hatsu: 'Green dragon', Chun: 'Red dragon' },
    tituloRodada: 'Round wind',
    tituloAssento: 'Seat wind',
    textoDragao: 'Triplet or quad of the {{dragao}}. Worth 1 han.',
    textoVentoRodada: 'Triplet or quad of {{vento}}, the wind of the current round. Worth 1 han.',
    textoVentoAssento: 'Triplet or quad of {{vento}}, your seat wind. Worth 1 han.',
    dicaVentoDuploRodada:
      'Since this wind is also your seat wind, the same triplet counts twice (double wind) and is worth 2 han in total.',
    dicaVentoDuploAssento:
      'Since this wind is also the round wind, the same triplet counts twice (double wind) and is worth 2 han in total.',
  },

  secoes: {
    naipes: {
      titulo: 'Suits',
      intro: 'Tiles numbered 1 to 9, in three suits.',
      aliases: ['suit', 'suits'],
      itens: {
        man: { nome: 'Man', apelido: 'Characters', aliases: ['man', 'manzu', 'characters'] },
        pin: { nome: 'Pin', apelido: 'Circles', aliases: ['pin', 'pinzu', 'circles', 'dots'] },
        sou: { nome: 'Sou', apelido: 'Bamboo', aliases: ['sou', 'souzu', 'bamboo', 'bamboos'] },
        terminais: {
          nome: 'Terminals and simples',
          topicos: ['1 and 9 are **terminals**.', '2 to 8 are **simples**.'],
          aliases: ['terminal', 'terminals', 'routouhai', 'simple', 'simples', 'chunchanpai'],
        },
      },
    },
    honras: {
      titulo: 'Honors',
      intro: 'Tiles without numbers: winds and dragons.',
      aliases: ['honor', 'honors', 'honour', 'honours', 'jihai'],
      itens: {
        ventos: {
          nome: 'Winds',
          texto: 'Ton (East), Nan (South), Shaa (West), Pei (North)',
          aliases: ['wind', 'winds', 'kazehai', 'east', 'south', 'west', 'north'],
        },
        dragoes: {
          nome: 'Dragons',
          texto: 'Haku (White), Hatsu (Green), Chun (Red)',
          aliases: ['dragon', 'dragons', 'sangenpai'],
        },
      },
    },
    mao: {
      titulo: 'Hand shape',
      intro: 'A standard hand has 4 groups (sequences or triplets) + 1 pair. Only Chiitoitsu and Kokushi break this formula.',
      rotulosExemplo: ['Sequence', 'Sequence', 'Triplet', 'Triplet', 'Pair'],
      itens: {
        sequencia: {
          nome: 'Sequence',
          texto:
            'Three consecutive numbers of the same suit (e.g. 3-4-5 of Pin). Can come from a chi.',
          aliases: ['sequence', 'sequences', 'shuntsu'],
        },
        trinca: {
          nome: 'Triplet',
          texto: 'Three identical tiles. Can come from a pon.',
          aliases: ['triplet', 'triplets', 'koutsu'],
        },
        par: { nome: 'Pair', texto: 'Two identical tiles.', aliases: ['pair', 'pairs', 'jantou'] },
      },
    },
    chamadas: {
      titulo: 'Calls',
      itens: {
        chamada: {
          nome: 'Call',
          leitura: 'naki',
          texto:
            "Taking another player's discard to form a group with chi, pon or kan. Every call opens the hand.",
          aliases: ['call', 'calls', 'calling', 'called', 'naki'],
        },
        menzen: {
          nome: 'Closed / open hand',
          leitura: 'menzen',
          texto:
            'A hand is **closed** while you have not taken any discard to make a group. A call makes it **open**.',
          topicos: [
            'A **closed kan** uses only your own tiles and does not open the hand.',
            'Winning by **ron** does not open the hand.',
            'Riichi, Menzen Tsumo, Pinfu and Iipeikou only count with a closed hand.',
          ],
          aliases: ['menzen', 'menzenchin', 'closed hand', 'open hand', 'concealed hand'],
        },
        chi: {
          nome: 'Chi',
          texto:
            'Take the discard of the player on your left to make a sequence. After calling, kuikae applies.',
          aliases: ['chi', 'chii'],
        },
        pon: {
          nome: 'Pon',
          texto: "Take any player's discard to make a triplet.",
          aliases: ['pon'],
        },
        kan: {
          nome: 'Kan',
          texto:
            'Four identical tiles. You draw a replacement tile and reveal one more dora indicator. You may not declare a kan once the wall is empty: there is no replacement tile left to draw.',
          topicos: [
            "**Open kan** (daiminkan): you hold three and call the fourth from another player's discard. Opens the hand.",
            '**Added kan** (shouminkan): you add the fourth tile to a Pon you already have. The hand was already open, and another player may win on that tile (Chankan).',
            '**Closed kan** (ankan): all four tiles are yours. Does not open the hand. After Riichi, only allowed if it does not change your wait.',
          ],
          aliases: [
            'kan',
            'kans',
            'kantsu',
            'quad',
            'quads',
            'open kan',
            'added kan',
            'closed kan',
            'daiminkan',
            'shouminkan',
            'ankan',
          ],
        },
        kuikae: {
          nome: 'Kuikae',
          texto:
            'After calling, you may not discard, on that same turn, the tile you took. After a Chi you also may not discard the tile at the other end of the sequence: with 3-4 in hand, taking a 2 means you may not discard another 2 or the 5. After a Pon, the same goes for the matching tile.',
          aliases: ['kuikae'],
        },
        kuitan: {
          nome: 'Kuitan',
          texto:
            "Tan'yao with an open hand. Allowed under EMA rules, but some tables play without it (kuitan nashi).",
          aliases: ['kuitan'],
        },
      },
    },
    vitoria: {
      titulo: 'Waiting and winning',
      itens: {
        tenpai: {
          nome: 'Tenpai',
          texto: 'Only one tile away from completing the hand.',
          aliases: ['tenpai', 'tempai'],
        },
        riichi: {
          nome: 'Riichi',
          texto:
            'Declaring tenpai with a closed hand, betting 1,000 points. Worth 1 han. You need at least 1,000 points and, under the most common rule, 4 or more tiles left in the wall.',
          aliases: ['riichi'],
        },
        ippatsu: { nome: 'Ippatsu', aliases: ['ippatsu', 'ipatsu'] },
        tsumo: {
          nome: 'Tsumo',
          texto: 'Win with a tile you drew yourself.',
          aliases: ['tsumo', 'self-draw'],
        },
        ron: { nome: 'Ron', texto: "Win on another player's discard.", aliases: ['ron'] },
        'ron-duplo': {
          nome: 'Double ron',
          leitura: 'daburon',
          texto:
            'Two players declare ron on the same discard and both win. The discarder pays each of them.',
          topicos: [
            '**Atamahane**: some tables do not allow double ron and only one player wins: the first in turn order after the discarder.',
            'With three ron declared on the same discard, many tables cancel the hand (sanchahou).',
          ],
          aliases: ['double ron', 'daburon', 'atamahane'],
        },
        furiten: {
          nome: 'Furiten',
          texto:
            'If one of your waits is among your discards, you cannot win by ron, only by tsumo. This applies to **all** your waits, not just the discarded tile.',
          topicos: [
            '**By discards**: a tile that would complete your hand is among your own discards.',
            '**Temporary**: you let a tile that would complete your hand go by. Lasts until your next discard.',
            '**Riichi**: after Riichi, you let a tile that would complete your hand go by. Lasts until the end of the hand.',
            'Declaring ron in furiten is chombo.',
          ],
          aliases: ['furiten'],
        },
      },
    },
    esperas: {
      titulo: 'Wait shapes',
      intro: 'How a tenpai hand waits for its last tile, and how to measure how far you are from it.',
      itens: {
        ryanmen: {
          nome: 'Ryanmen',
          texto:
            'Two-sided wait: two consecutive numbers completed by the tile on either side (3-4 waits on 2 or 5).',
          aliases: ['ryanmen', 'two-sided wait'],
        },
        kanchan: {
          nome: 'Kanchan',
          texto:
            'Closed wait: two numbers with a gap (5-7 waits only on 6). 1 type, up to 4 tiles. One draw turns it into a ryanmen (5-7 plus a 4 or an 8).',
          aliases: ['kanchan', 'closed wait'],
        },
        penchan: {
          nome: 'Penchan',
          texto:
            'Edge wait: 1-2 waits only on 3, and 8-9 only on 7. 1 type, up to 4 tiles. It needs two draws to become a ryanmen, so it is the weakest of the three.',
          aliases: ['penchan', 'edge wait'],
        },
        shanpon: {
          nome: 'Shanpon',
          texto:
            'Two pairs waiting: whichever becomes a triplet completes the hand and the other stays as the pair (7p7p and 9m9m wait on 7p or 9m). 2 types, up to 4 tiles.',
          aliases: ['shanpon'],
        },
        tanki: {
          nome: 'Tanki',
          texto:
            'Pair wait: four finished groups and one lone tile waiting for its match. 1 type, up to 3 tiles. Easy to swap for a better tile.',
          aliases: ['tanki', 'single wait'],
        },
        nobetan: {
          nome: 'Nobetan',
          texto:
            'Advanced: four numbers in a row where either end becomes the pair (3456 waits on 3 or 6). 2 types, up to 6 tiles.',
          aliases: ['nobetan'],
        },
        sanmenchan: {
          nome: 'Sanmenchan',
          texto:
            'Advanced: five numbers in a row, a ryanmen stuck to a group (23456 waits on 1, 4 or 7). 3 types, up to 11 tiles.',
          aliases: ['sanmenchan', 'three-sided wait'],
        },
        entotsu: {
          nome: 'Entotsu',
          texto:
            'Advanced: a triplet next to two numbers, plus a pair (444-56 with 88 waits on 4, 7 or 8). Mixes ryanmen and shanpon.',
          aliases: ['entotsu'],
        },
        shanten: {
          nome: 'Shanten',
          texto:
            'How many tiles you still need to reach tenpai. 1-shanten needs one, 2-shanten needs two. In practice, 3-shanten or worse all feel the same: the hand is still far.',
          aliases: ['shanten', '1-shanten', '2-shanten'],
        },
        'shanten-perfeito': {
          nome: 'Perfect shanten',
          texto:
            '**Perfect 1-shanten**: two ryanmen and two pairs. It reaches tenpai by chi, pon or a draw, and always lets you pick a two-sided wait. **Perfect 2-shanten**: three ryanmen and three pairs, which can always become a perfect 1-shanten.',
          aliases: ['perfect shanten', 'perfect 1-shanten', 'perfect 2-shanten'],
        },
        ukeire: {
          nome: 'Ukeire',
          texto:
            'Tile acceptance: the tiles that lower your shanten and how many of them can still come. Count 4 of each and take away the ones you already see in your hand, the discards, the calls and the dora indicator.',
          aliases: ['ukeire', 'tile acceptance'],
        },
        eficiencia: {
          nome: 'Efficiency',
          texto:
            'Picking the discard that leaves the most ukeire. That is why a ryanmen (up to 8 tiles) beats a kanchan or penchan (up to 4), and lone honors and terminals go first: they form fewer groups.',
          aliases: ['efficiency', 'tile efficiency'],
        },
      },
    },
    dora: {
      titulo: 'Dora',
      itens: {
        dora: {
          nome: 'Dora',
          texto:
            'Bonus tile shown by the indicator. Each one is worth 1 han, but it is not a yaku.',
          topicos: [
            'The **indicator** is the tile turned face up in the dead wall.',
            'The dora is the next tile in the order below (indicator 7 of Pin → dora 8 of Pin).',
          ],
          aliases: ['dora', 'doras', 'indicator', 'indicators', 'dora indicator'],
        },
        'kan-dora': {
          nome: 'Kan-dora',
          texto: 'Each kan reveals one more indicator.',
          aliases: ['kan-dora', 'kandora', 'kan dora'],
        },
        'ura-dora': {
          nome: 'Ura-dora',
          texto:
            'Tile under each indicator. Only revealed for a player who wins after declaring Riichi.',
          aliases: ['ura-dora', 'uradora', 'ura dora'],
        },
        'aka-dora': {
          nome: 'Aka dora',
          apelido: 'red 5',
          texto: 'Each red 5 is worth 1 dora. Only counts with the Aka dora rule on.',
          aliases: ['aka dora', 'aka-dora', 'akadora', 'red 5', 'red 5s', 'red five', 'red fives'],
        },
        'dora-flamejante': {
          nome: 'Flaming dora',
          texto:
            'Local rule: when the dora indicator is a red 5, each dora from that indicator is worth 2 han. Only with Aka dora on.',
          aliases: ['flaming dora', 'flaming'],
        },
        eclipse: {
          nome: 'Dora Eclipse / Shadow',
          texto: 'Table mode with more dora and a penalty for holding the indicator tile itself.',
          topicos: [
            'Starting score: 50,000.',
            '3 dora indicators open from the start (up to 5 with kans).',
            'Dora +2 han.',
            'Shadow −1 han (a tile equal to the indicator).',
            'Ura dora and the ura Shadow count with riichi.',
            'Dora and Shadow do not count as yaku.',
            'The Shadow never takes the hand below 1 han.',
            'Example: Riichi + Tsumo + Pinfu + 2 ura dora − 1 Shadow = 4 han 20 fu = 5,200.',
          ],
          aliases: ['dora eclipse', 'eclipse', 'shadow'],
        },
      },
    },
    pontuacao: {
      titulo: 'Scoring',
      itens: {
        yaku: {
          nome: 'Yaku',
          texto: 'Scoring condition. Every hand needs at least one yaku to win.',
          aliases: ['yaku', 'yakus'],
        },
        han: {
          nome: 'Han',
          texto: 'Value of each yaku and dora. The more han, the more points.',
          aliases: ['han'],
        },
        fu: {
          nome: 'Fu',
          texto:
            'Points for the shape of the hand (triplets, wait, way of winning). They adjust the value up to 4 han.',
          aliases: ['fu'],
        },
      },
    },
    patamares: {
      titulo: 'Scoring limits',
      aliases: ['limit', 'limits', 'limit hand', 'limit hands'],
      itens: {
        mangan: {
          nome: 'Mangan',
          texto:
            '5 han, or 4 han with 40 fu or more, or 3 han with 70 fu or more. Worth {{ko}} ({{oya}} as dealer).',
          aliases: ['mangan', 'mangans'],
        },
        haneman: {
          nome: 'Haneman',
          texto: '6 or 7 han. Worth {{ko}} ({{oya}} as dealer).',
          aliases: ['haneman', 'hanemans'],
        },
        baiman: {
          nome: 'Baiman',
          texto: '8 to 10 han. Worth {{ko}} ({{oya}} as dealer).',
          aliases: ['baiman', 'baimans'],
        },
        sanbaiman: {
          nome: 'Sanbaiman',
          texto: '11 or 12 han. Worth {{ko}} ({{oya}} as dealer).',
          aliases: ['sanbaiman', 'sanbaimans'],
        },
        yakuman: {
          nome: 'Yakuman',
          texto: 'Limit hand. Worth {{ko}} ({{oya}} as dealer).',
          aliases: ['yakuman', 'yakumans', 'kazoe yakuman'],
        },
      },
    },
    mesa: {
      titulo: 'Table',
      itens: {
        muro: {
          nome: 'Wall',
          texto:
            'The face-down tiles, in two layers, that everyone draws from.',
          aliases: ['wall', 'walls'],
        },
        'muro-morto': {
          nome: 'Dead wall',
          leitura: 'wanpai',
          texto:
            '14 tiles set aside at the opening, left out of the normal draws. The dora indicators and the kan replacements are there.',
          aliases: ['dead wall', 'wanpai'],
        },
        descartes: {
          nome: 'Discards',
          leitura: 'kawa',
          texto:
            'The tiles each player throws away, face up in front of them, in rows of 6.',
          aliases: ['discards', 'kawa', 'pond'],
        },
        oya: {
          nome: 'Oya',
          texto:
            'The dealer, always East. Gets 1.5× when winning. If they win or are tenpai in a draw, they get a renchan.',
          aliases: ['oya', 'dealer', 'dealers'],
        },
        renchan: {
          nome: 'Renchan',
          texto:
            'When the oya stays dealer for the next hand. Happens if they win or are tenpai in a draw. Seat winds do not rotate and the honba counter goes up.',
          aliases: ['renchan', 'dealer repeat'],
        },
        ko: {
          nome: 'Ko',
          texto: 'The other three players, who are not the dealer.',
          aliases: ['ko', 'non-dealer', 'non-dealers'],
        },
        honba: {
          nome: 'Honba',
          texto:
            'Counter of extra hands. Goes up with each renchan or draw and resets when a ko wins. Each honba adds 300 points for the next winner (on tsumo, 100 from each player).',
          aliases: ['honba', 'honbas'],
        },
        empate: {
          nome: 'Draw / Ryuukyoku',
          texto: 'The hand ends with no winner when the wall runs out.',
          aliases: ['exhaustive draw', 'exhaustive draws', 'ryuukyoku'],
        },
        'empate-abortivo': {
          nome: 'Abortive draw',
          leitura: 'tochuu ryuukyoku',
          texto:
            'The hand is cancelled before the wall runs out. The oya stays and the honba goes up. EMA rules do not use abortive draws, but many tables do. The common cases:',
          topicos: [
            '**Kyuushu kyuuhai**: 9 different terminals or honors in the starting hand. The player may cancel the hand.',
            '**Suufon renda**: all four players discard the same wind on the first go-around.',
            '**Suucha riichi**: all four players declare Riichi.',
            '**Suukaikan**: four kans by different players.',
            '**Sanchahou**: three players declare ron on the same discard.',
          ],
          aliases: [
            'abortive draw',
            'abortive draws',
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
          texto:
            'A serious mistake that voids the hand: winning without yaku, without a complete hand or in furiten, Riichi without tenpai, knocking over the wall. The hand is replayed with the same honba.',
          topicos: [
            'Most common penalty: a Mangan paid as if it were a tsumo. A ko pays 4,000 to the oya and 2,000 to the others, and the oya pays 4,000 to each player.',
            'Tournaments usually charge more. Agree on it before you play.',
          ],
          aliases: ['chombo'],
        },
        pao: {
          nome: 'Pao',
          texto:
            'Responsibility for a yakuman: whoever feeds the last visible set that completes Daisangen (three dragons) or Daisuushii (four winds) answers for its payment.',
          topicos: [
            'On a tsumo, the responsible player pays the whole yakuman alone.',
            'On a ron off someone else, the responsible player and the discarder pay half each, and the discarder covers the honba.',
            'Some rules include Suukantsu. Agree on it before you play.',
          ],
          aliases: ['pao', 'sekinin barai'],
        },
        tobi: {
          nome: 'Tobi',
          texto:
            'When someone goes below zero points, the game ends right away, even before the last round. Some rules, such as the WRC, do not use it and let play continue.',
          aliases: ['tobi', 'bust', 'busted'],
        },
        tonpuusen: {
          nome: 'Tonpuusen',
          texto:
            'Short game, East round only: each player is oya at least once.',
          aliases: ['tonpuusen', 'tonpu', 'east only'],
        },
        hanchan: {
          nome: 'Hanchan',
          texto:
            'The standard game in clubs and tournaments: East round, then South.',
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
            'Riichi with 3 players (East, South and West), widely played in Japan and on Mahjong Soul. The 2 to 8 of Man are removed, leaving 108 tiles.',
          topicos: [
            'There is no Chi. Pon and Kan stay.',
            'A 1m indicator makes 9m the dora, and 9m makes 1m the dora.',
            'On tsumo only 2 pay. With tsumo-son, the North share is lost.',
            'Sanshoku doujun and a Man Ittsu are impossible.',
          ],
          aliases: ['sanma', 'three players', '3 players'],
        },
        kita: {
          nome: 'Kita',
          leitura: 'kita',
          texto:
            'In Sanma, setting a North aside next to the hand and drawing a replacement. Each Kita is worth 1 dora (nukidora) and is not a call: the hand stays closed.',
          aliases: ['kita', 'nukidora'],
        },
      },
    },
    regras: {
      titulo: 'Rules and organizations',
      itens: {
        ema: {
          nome: 'EMA',
          texto:
            'European Mahjong Association, the body that runs competitive mahjong in Europe. It publishes the RCR (Riichi Competition Rules), a Riichi rulebook used as a reference by many clubs outside Japan.',
          aliases: ['ema', 'rcr'],
        },
        'm-league': {
          nome: 'M.League',
          texto:
            "Japan's professional Riichi league, founded in 2018. Sponsored teams bring together pro players from several associations, and matches are streamed live, with commentary and cameras showing each player's hand. It is the best showcase for high-level play.",
          aliases: ['m.league', 'm league', 'mleague'],
        },
      },
    },
  },
}
