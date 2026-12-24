import type { ConteudoGuiaBolso } from './tipos'

// Termos de mesa em lituano sem revisão nativa: ver src/compartilhado/i18n/REVISAR.md.

const IPPATSU = 'Laimėti per vieną ratą po Riichi, kai tarpe niekas nešaukė.'

export const conteudo: ConteudoGuiaBolso = {
  categorias: {
    sequencias: 'Pagal sekas',
    'terminais-honras': 'Pagal kraštinius / garbės akmenis',
    'trincas-pares': 'Pagal poras / trejetus / ketvertus',
    naipes: 'Pagal rūšis',
    outros: 'Kiti yaku',
  },

  yakus: {
    iipeikou: {
      nome: 'Dviguba gryna seka',
      descricao: 'Dvi vienodos sekos tos pačios rūšies. Tik uždara ranka.',
    },
    ryanpeikou: {
      nome: 'Dvi dvigubos grynos sekos',
      descricao: 'Du Iipeikou toje pačioje rankoje. Tik uždara ranka. Nesijungia su Chiitoitsu.',
    },
    pinfu: {
      nome: 'Ranka be fu',
      descricao:
        '4 sekos + pora, kuri nėra drakonas, raundo vėjas ar jūsų vėjas, laimint su ryanmen laukimu. Kitų vėjų pora tinka. Tik uždara ranka.',
    },
    'sanshoku-doujun': {
      nome: 'Trijų spalvų seka',
      descricao: 'Ta pati seka visose trijose rūšyse (pvz., 234 iš Man, Pin ir Sou).',
    },
    ittsuu: { nome: 'Gryna tiesė', descricao: '123, 456 ir 789 tos pačios rūšies.' },
    tanyao: {
      nome: 'Vien paprasti',
      descricao:
        'Tik akmenys nuo 2 iki 8. Be kraštinių ir be garbės akmenų. Pagal EMA galioja ir atvira (kuitan).',
    },
    yakuhai: {
      nome: 'Vertingas trejetas',
      descricao:
        'Drakono, raundo vėjo (bakaze) ar jūsų vėjo (jikaze) trejetas arba ketvertas. 1 han už trejetą. Dvigubas vėjas vertas 2.',
    },
    shousangen: {
      nome: 'Trys maži drakonai',
      descricao: 'Du drakonų trejetai + trečiojo drakono pora (Yakuhai skaičiuojami papildomai).',
    },
    daisangen: { nome: 'Trys dideli drakonai', descricao: 'Visų trijų drakonų trejetai.' },
    shousuushii: {
      nome: 'Keturi maži vėjai',
      descricao: 'Trys vėjų trejetai + ketvirtojo vėjo pora.',
    },
    daisuushii: { nome: 'Keturi dideli vėjai', descricao: 'Visų keturių vėjų trejetai.' },
    chanta: {
      nome: 'Kraštiniai ir garbės visur',
      descricao:
        'Kiekvienoje grupėje ir poroje yra kraštinis ar garbės akmuo. Reikia bent vienos sekos.',
    },
    junchan: {
      nome: 'Kraštiniai visur',
      descricao: 'Kiekvienoje grupėje ir poroje yra kraštinis akmuo. Be garbės akmenų.',
    },
    honroutou: {
      nome: 'Kraštiniai ir garbės',
      descricao: 'Tik kraštiniai ir garbės akmenys (visada kartu su Toitoi arba Chiitoitsu).',
    },
    chinroutou: { nome: 'Vien kraštiniai', descricao: 'Ranka tik iš 1 ir 9.' },
    tsuuiisou: { nome: 'Vien garbės', descricao: 'Ranka tik iš vėjų ir drakonų.' },
    kokushi: {
      nome: 'Trylika našlaičių',
      descricao:
        'Po vieną kiekvieno kraštinio ir garbės akmens (13 akmenų) + vienas pasikartojantis. Tik uždara.',
    },
    chiitoitsu: {
      nome: 'Septynios poros',
      descricao:
        'Septynios skirtingos poros. Tik uždara ranka. Keturi vienodi akmenys nesiskaičiuoja kaip dvi poros.',
      dica: 'Verta bandyti, kai pradinėje rankoje jau yra 4 poros. Geriausia pradėti nuo 5. Priklausomai nuo rankos, gali būti geriau siekti Toitoi.',
    },
    toitoi: { nome: 'Vien trejetai', descricao: '4 trejetai (arba ketvertai) + 1 pora.' },
    sanankou: {
      nome: 'Trys paslėpti trejetai',
      descricao: 'Trys trejetai, surinkti nešaukiant akmenų (likusi ranka gali būti atvira).',
    },
    suuankou: {
      nome: 'Keturi paslėpti trejetai',
      descricao: 'Keturi trejetai, surinkti nešaukiant akmenų. Tik uždara.',
    },
    'sanshoku-doukou': {
      nome: 'Trijų spalvų trejetas',
      descricao: 'Tas pats skaičių trejetas visose trijose rūšyse.',
    },
    sankantsu: { nome: 'Trys ketvertai', descricao: 'Trys ketvertai, atviri ar uždari.' },
    suukantsu: { nome: 'Keturi ketvertai', descricao: 'Keturi ketvertai.' },
    honitsu: { nome: 'Pusiau vienos rūšies', descricao: 'Viena rūšis kartu su garbės akmenimis.' },
    chinitsu: { nome: 'Vienos rūšies', descricao: 'Viena rūšis, be garbės akmenų.' },
    ryuuiisou: {
      nome: 'Vien žalia',
      descricao: 'Tik Sou 2, 3, 4, 6, 8 ir Žaliasis drakonas.',
    },
    chuuren: {
      nome: 'Devyneri vartai',
      descricao: 'Vienos rūšies 1112345678999 + bet kuris tos pačios rūšies akmuo. Tik uždara.',
    },
    riichi: {
      nome: 'Pasiruošimo skelbimas',
      descricao:
        'Paskelbiama esant tenpai su uždara ranka, statant 1 000 taškų. Įjungia Ippatsu ir Ura-dora.',
    },
    'double-riichi': {
      nome: 'Dvigubas Riichi',
      descricao: 'Riichi, paskelbtas su pirmuoju išmetimu, kai prieš tai niekas nešaukė.',
    },
    ippatsu: { nome: 'Vienu šūviu', descricao: IPPATSU },
    'menzen-tsumo': {
      nome: 'Uždaras tsumo',
      descricao: 'Laimėti savo paimtu akmeniu (tsumo) su visiškai uždara ranka.',
    },
    haitei: { nome: 'Jūros dugne', descricao: 'Laimėti tsumo su paskutiniu sienos akmeniu.' },
    houtei: { nome: 'Upės dugne', descricao: 'Laimėti su paskutiniu rankos išmestu akmeniu.' },
    rinshan: {
      nome: 'Gėlė ant kalno',
      descricao: 'Laimėti su pakaitiniu akmeniu, paimtu paskelbus kan.',
    },
    chankan: {
      nome: 'Pavogtas kan',
      descricao:
        'Laimėti su akmeniu, kurį kitas žaidėjas prideda prie pon, kad sudarytų kan. Uždarą kan galima pavogti tik dėl Kokushi.',
    },
    tenhou: { nome: 'Dangaus palaima', descricao: 'Dalintojas laimi su pradine ranka.' },
    chiihou: {
      nome: 'Žemės palaima',
      descricao: 'Ne dalintojas laimi tsumo pirmuoju ėmimu, kai prieš tai niekas nešaukė.',
    },
    renhou: {
      nome: 'Žmogaus palaima',
      descricao:
        'Laimėti ron prieš pirmąjį savo ėmimą, kai prieš tai niekas nešaukė. Nesumuojama su kitais yaku ar dora (EMA).',
    },
  },

  notaDora:
    'Dora nėra yaku: ji prideda han tik tada, kai ranka jau turi bent vieną yaku. Indikatorius rodo kitą akmenį (9→1, Š→R, Raudonas→Baltas).',
  notaKazoe:
    '**Kazoe yakuman** nėra yaku: tai ranka, surinkusi 13 han ar daugiau (yaku ir dora), kuri skaičiuojama kaip Yakuman. Ne prie kiekvieno stalo jis naudojamas: be jo ranka sustoja ties Sanbaiman.',

  iniciante: [
    { titulo: 'Būtiniausi yaku', subtitulo: 'Pradėkite nuo šių' },
    { titulo: 'Kitam žingsniui', subtitulo: 'Dažnai pasitaiko prie stalo' },
  ],

  ciclosDora: {
    numeros: { titulo: 'Skaičiai', detalhe: 'Vienu daugiau, po 9 vėl 1.' },
    ventos: { titulo: 'Vėjai', detalhe: 'Rytai → Pietūs → Vakarai → Šiaurė → Rytai.' },
    dragoes: { titulo: 'Drakonai', detalhe: 'Baltas → Žalias → Raudonas → Baltas.' },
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
    ventos: { Ton: 'Rytų', Nan: 'Pietų', Sha: 'Vakarų', Pei: 'Šiaurės' },
    dragoes: { Haku: 'Baltasis drakonas', Hatsu: 'Žaliasis drakonas', Chun: 'Raudonasis drakonas' },
    tituloRodada: 'Raundo vėjas',
    tituloAssento: 'Jūsų vėjas',
    textoDragao: 'Trejetas arba ketvertas: {{dragao}}. Vertas 1 han.',
    textoVentoRodada:
      '{{vento}} vėjo trejetas arba ketvertas, dabartinio raundo vėjas. Vertas 1 han.',
    textoVentoAssento: '{{vento}} vėjo trejetas arba ketvertas, jūsų vėjas. Vertas 1 han.',
    dicaVentoDuploRodada:
      'Kadangi šis vėjas yra ir jūsų vėjas, tas pats trejetas skaičiuojamas du kartus (dvigubas vėjas) ir iš viso vertas 2 han.',
    dicaVentoDuploAssento:
      'Kadangi šis vėjas yra ir raundo vėjas, tas pats trejetas skaičiuojamas du kartus (dvigubas vėjas) ir iš viso vertas 2 han.',
  },

  secoes: {
    naipes: {
      titulo: 'Rūšys',
      intro: 'Akmenys su skaičiais nuo 1 iki 9, trijų rūšių.',
      aliases: ['rūšis', 'rūšies', 'rūšį', 'rūšys', 'rūšių', 'rūšyse'],
      itens: {
        man: { nome: 'Man', apelido: 'Simboliai', aliases: ['man', 'manzu'] },
        pin: { nome: 'Pin', apelido: 'Apskritimai', aliases: ['pin', 'pinzu'] },
        sou: { nome: 'Sou', apelido: 'Bambukai', aliases: ['sou', 'souzu'] },
        terminais: {
          nome: 'Kraštiniai ir paprasti',
          topicos: ['1 ir 9 yra **kraštiniai**.', 'Nuo 2 iki 8 yra **paprasti**.'],
          aliases: [
            'kraštinis',
            'kraštiniai',
            'kraštinio',
            'kraštinių',
            'kraštiniais',
            'routouhai',
            'paprasti',
            'paprastų',
            'chunchanpai',
          ],
        },
      },
    },
    honras: {
      titulo: 'Garbės akmenys',
      intro: 'Akmenys be skaičių: vėjai ir drakonai.',
      aliases: [
        'garbės akmuo',
        'garbės akmenys',
        'garbės akmenų',
        'garbės akmenimis',
        'garbės',
        'jihai',
      ],
      itens: {
        ventos: {
          nome: 'Vėjai',
          texto: 'Ton (Rytai), Nan (Pietūs), Shaa (Vakarai), Pei (Šiaurė)',
          aliases: ['vėjas', 'vėjo', 'vėją', 'vėjai', 'vėjų', 'vėjais', 'kazehai'],
        },
        dragoes: {
          nome: 'Drakonai',
          texto: 'Haku (Baltas), Hatsu (Žalias), Chun (Raudonas)',
          aliases: ['drakonas', 'drakono', 'drakoną', 'drakonai', 'drakonų', 'sangenpai'],
        },
      },
    },
    mao: {
      titulo: 'Rankos sudėtis',
      intro: 'Įprasta ranka turi 4 grupes (sekas ar trejetus) + 1 porą. Šios formulės nesilaiko tik Chiitoitsu ir Kokushi.',
      rotulosExemplo: ['Seka', 'Seka', 'Trejetas', 'Trejetas', 'Pora'],
      itens: {
        sequencia: {
          nome: 'Seka',
          texto:
            'Trys iš eilės einantys tos pačios rūšies skaičiai (pvz., Pin 3-4-5). Gali būti iš chi.',
          aliases: ['seka', 'sekos', 'seką', 'sekas', 'sekų', 'shuntsu'],
        },
        trinca: {
          nome: 'Trejetas',
          texto: 'Trys vienodi akmenys. Gali būti iš pon.',
          aliases: ['trejetas', 'trejeto', 'trejetą', 'trejetai', 'trejetų', 'trejetus', 'koutsu'],
        },
        par: {
          nome: 'Pora',
          texto: 'Du vienodi akmenys.',
          aliases: ['pora', 'poros', 'porą', 'poras', 'porų', 'jantou'],
        },
      },
    },
    chamadas: {
      titulo: 'Šaukimai',
      itens: {
        chamada: {
          nome: 'Šaukimas',
          leitura: 'naki',
          texto:
            'Paimti kito žaidėjo išmestą akmenį ir sudaryti grupę su chi, pon ar kan. Kiekvienas šaukimas ranką padaro atvirą.',
          aliases: ['šaukimas', 'šaukimo', 'šaukimą', 'šaukimai', 'šaukimų', 'šaukti', 'naki'],
        },
        menzen: {
          nome: 'Uždara / atvira ranka',
          leitura: 'menzen',
          texto:
            'Ranka yra **uždara**, kol grupei sudaryti nepaimate nė vieno išmesto akmens. Šaukimas ją padaro **atvirą**.',
          topicos: [
            '**Uždaras kan** sudaromas tik iš jūsų akmenų, ir ranka lieka uždara.',
            'Laimėjimas **ron** būdu ranką palieka uždarą.',
            'Riichi, Menzen Tsumo, Pinfu ir Iipeikou galioja tik su uždara ranka.',
          ],
          aliases: ['menzen', 'uždara ranka', 'atvira ranka', 'uždaros rankos', 'atviros rankos'],
        },
        chi: {
          nome: 'Chi',
          texto:
            'Paimti kairėje sėdinčio žaidėjo išmestą akmenį ir sudaryti seką. Paskelbus galioja kuikae.',
          aliases: ['chi', 'chii'],
        },
        pon: {
          nome: 'Pon',
          texto: 'Paimti bet kurio žaidėjo išmestą akmenį ir sudaryti trejetą.',
          aliases: ['pon'],
        },
        kan: {
          nome: 'Kan',
          texto:
            'Keturi vienodi akmenys. Paimate pakaitinį akmenį ir atverčiate dar vieną dora indikatorių. Kan negalima skelbti, kai siena baigėsi: nebėra pakaitinio akmens.',
          topicos: [
            '**Atviras kan** (daiminkan): turite tris vienodus ir paimate ketvirtą iš kito žaidėjo išmesto akmens. Ranka tampa atvira.',
            '**Pridėtas kan** (shouminkan): prie jau turimo Pon pridedate ketvirtą akmenį. Ranka jau buvo atvira, o kitas žaidėjas gali laimėti su tuo akmeniu (Chankan).',
            '**Uždaras kan** (ankan): visi keturi akmenys jūsų. Ranka lieka uždara. Po Riichi galima tik jei nesikeičia laukimas.',
          ],
          aliases: [
            'kan',
            'kantsu',
            'ketvertas',
            'ketverto',
            'ketvertą',
            'ketvertai',
            'ketvertų',
            'atviras kan',
            'pridėtas kan',
            'uždaras kan',
            'daiminkan',
            'shouminkan',
            'ankan',
          ],
        },
        kuikae: {
          nome: 'Kuikae',
          texto:
            'Paskelbęs tą patį ėjimą negali išmesti paimto akmens. Po Chi negali išmesti ir akmens kitame sekos gale: turint 3-4 ir paėmus 2, negalima išmesti nei kito 2, nei 5. Po Pon negalima išmesti tokio paties akmens.',
          aliases: ['kuikae'],
        },
        kuitan: {
          nome: 'Kuitan',
          texto:
            "Tan'yao su atvira ranka. Leidžiama pagal EMA taisykles, bet prie kai kurių stalų žaidžiama be jo (kuitan nashi).",
          aliases: ['kuitan'],
        },
      },
    },
    vitoria: {
      titulo: 'Laukimas ir laimėjimas',
      itens: {
        tenpai: {
          nome: 'Tenpai',
          texto: 'Iki užbaigtos rankos trūksta tik vieno akmens.',
          aliases: ['tenpai', 'tempai'],
        },
        riichi: {
          nome: 'Riichi',
          texto:
            'Paskelbti tenpai su uždara ranka, statant 1 000 taškų. Verta 1 han. Reikia turėti bent 1 000 taškų ir, pagal dažniausią taisyklę, kad sienoje liktų 4 ar daugiau akmenų.',
          aliases: ['riichi'],
        },
        ippatsu: { nome: 'Ippatsu', aliases: ['ippatsu', 'ipatsu'] },
        tsumo: {
          nome: 'Tsumo',
          texto: 'Laimėti su akmeniu, kurį paėmėte patys.',
          aliases: ['tsumo'],
        },
        ron: { nome: 'Ron', texto: 'Laimėti su kito žaidėjo išmestu akmeniu.', aliases: ['ron'] },
        'ron-duplo': {
          nome: 'Dvigubas ron',
          leitura: 'daburon',
          texto:
            'Du žaidėjai skelbia ron dėl to paties išmesto akmens ir abu laimi. Išmetęs žaidėjas moka kiekvienam iš jų.',
          topicos: [
            '**Atamahane**: prie kai kurių stalų dvigubas ron negalimas ir laimi tik vienas: tas, kurio eilė pirmoji po išmetusio.',
            'Kai trys skelbia ron dėl to paties akmens, prie daugelio stalų ranka anuliuojama (sanchahou).',
          ],
          aliases: ['dvigubas ron', 'double ron', 'daburon', 'atamahane'],
        },
        furiten: {
          nome: 'Furiten',
          texto: 'Jei vienas iš jūsų laukiamų akmenų yra tarp jūsų išmestų, negalite laimėti ron būdu, tik tsumo. Tai galioja **visiems** laukiamiems akmenims, ne tik išmestajam.',
          topicos: [
            '**Dėl išmestų akmenų**: akmuo, kuris užbaigtų jūsų ranką, yra tarp jūsų išmestų.',
            '**Laikinas**: praleidote akmenį, kuris užbaigtų jūsų ranką. Galioja iki kito jūsų išmetimo.',
            '**Po Riichi**: po Riichi praleidote akmenį, kuris užbaigtų jūsų ranką. Galioja iki rankos pabaigos.',
            'Paskelbti ron esant furiten yra chombo.',
          ],
          aliases: ['furiten'],
        },
      },
    },
    esperas: {
      titulo: 'Laukimo formos',
      intro: 'Kaip tenpai ranka laukia paskutinio akmens ir kaip pamatuoti, kiek iki jo liko.',
      itens: {
        ryanmen: {
          nome: 'Ryanmen',
          texto:
            'Dvipusis laukimas: du iš eilės einantys skaičiai, kuriuos užbaigia akmuo iš bet kurios pusės (3-4 laukia 2 arba 5).',
          aliases: ['ryanmen'],
        },
        kanchan: {
          nome: 'Kanchan',
          texto:
            'Laukimas per vidurį: du skaičiai su tarpu (5-7 laukia tik 6). 1 rūšis, iki 4 akmenų. Vienu traukimu tampa ryanmen (5-7 su 4 arba 8).',
          aliases: ['kanchan'],
        },
        penchan: {
          nome: 'Penchan',
          texto:
            'Laukimas krašte: 1-2 laukia tik 3, o 8-9 tik 7. 1 rūšis, iki 4 akmenų. Kad taptų ryanmen, reikia dviejų traukimų, todėl tai silpniausias iš trijų.',
          aliases: ['penchan'],
        },
        shanpon: {
          nome: 'Shanpon',
          texto:
            'Dvi poros laukia: kuri tampa trejetu, ta užbaigia ranką, o kita lieka pora (7p7p ir 9m9m laukia 7p arba 9m). 2 rūšys, iki 4 akmenų.',
          aliases: ['shanpon'],
        },
        tanki: {
          nome: 'Tanki',
          texto:
            'Poros laukimas: keturios grupės baigtos, o vienas akmuo laukia tokio paties. 1 rūšis, iki 3 akmenų. Lengva pakeisti geresniu.',
          aliases: ['tanki'],
        },
        nobetan: {
          nome: 'Nobetan',
          texto:
            'Pažengusiems: keturi skaičiai iš eilės, kurių bet kuris galas tampa pora (3456 laukia 3 arba 6). 2 rūšys, iki 6 akmenų.',
          aliases: ['nobetan'],
        },
        sanmenchan: {
          nome: 'Sanmenchan',
          texto:
            'Pažengusiems: penki skaičiai iš eilės, ryanmen prie grupės (23456 laukia 1, 4 arba 7). 3 rūšys, iki 11 akmenų.',
          aliases: ['sanmenchan'],
        },
        entotsu: {
          nome: 'Entotsu',
          texto:
            'Pažengusiems: trejetas prie dviejų skaičių ir dar pora (444-56 su 88 laukia 4, 7 arba 8). Sujungia ryanmen ir shanpon.',
          aliases: ['entotsu'],
        },
        shanten: {
          nome: 'Shanten',
          texto:
            'Kiek akmenų trūksta iki tenpai. 1-shanten trūksta vieno, 2-shanten dviejų. Praktikoje 3-shanten ir daugiau yra panašu: ranka dar toli.',
          aliases: ['shanten', '1-shanten', '2-shanten'],
        },
        'shanten-perfeito': {
          nome: 'Tobulas shanten',
          texto:
            '**Tobulas 1-shanten**: du ryanmen ir dvi poros. Tenpai pasiekia per chi, pon arba traukimą ir visada leidžia rinktis dvipusį laukimą. **Tobulas 2-shanten**: trys ryanmen ir trys poros, kurios visada gali tapti tobulu 1-shanten.',
          aliases: ['tobulas shanten', 'tobulas 1-shanten', 'tobulas 2-shanten'],
        },
        ukeire: {
          nome: 'Ukeire',
          texto:
            'Priėmimas: akmenys, kurie sumažina shanten, ir kiek jų dar gali ateiti. Skaičiuokite po 4 ir atimkite tuos, kuriuos jau matote rankoje, išmestuose, skelbimuose ir doros indikatoriuje.',
          aliases: ['ukeire'],
        },
        eficiencia: {
          nome: 'Efektyvumas',
          texto:
            'Rinktis metimą, po kurio lieka daugiausia ukeire. Todėl ryanmen (iki 8 akmenų) geresnis už kanchan ar penchan (iki 4), o pavienės garbės ir kraštiniai akmenys metami pirmi: jie sudaro mažiau grupių.',
          aliases: ['efektyvumas'],
        },
      },
    },
    dora: {
      titulo: 'Dora',
      itens: {
        dora: {
          nome: 'Dora',
          texto:
            'Premijinis akmuo, kurį rodo indikatorius. Kiekvienas vertas 1 han, bet tai nėra yaku.',
          topicos: [
            '**Indikatorius** yra atverstas akmuo mirusioje sienoje.',
            'Dora yra kitas akmuo pagal žemiau esančią tvarką (indikatorius Pin 7 → dora Pin 8).',
          ],
          aliases: [
            'dora',
            'indikatorius',
            'indikatoriaus',
            'indikatorių',
            'indikatoriai',
            'dora indikatorius',
          ],
        },
        'kan-dora': {
          nome: 'Kan-dora',
          texto: 'Kiekvienas kan atverčia dar vieną indikatorių.',
          aliases: ['kan-dora', 'kandora', 'kan dora'],
        },
        'ura-dora': {
          nome: 'Ura-dora',
          texto:
            'Akmuo po kiekvienu indikatoriumi. Atverčiamas tik tam, kuris laimi paskelbęs Riichi.',
          aliases: ['ura-dora', 'uradora', 'ura dora'],
        },
        'aka-dora': {
          nome: 'Aka dora',
          apelido: 'raudonas 5',
          texto:
            'Kiekvienas raudonas 5 vertas 1 dora. Skaičiuojamas tik įjungus Aka dora taisyklę.',
          aliases: ['aka dora', 'aka-dora', 'akadora', 'raudonas 5', 'raudoni 5', 'raudonų 5'],
        },
        'dora-flamejante': {
          nome: 'Liepsnojanti dora',
          texto:
            'Vietinė taisyklė: kai dora indikatorius yra raudonas 5, kiekviena to indikatoriaus dora verta 2 han. Galioja tik su įjungta Aka dora.',
          aliases: ['liepsnojanti dora', 'flaming dora'],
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
      titulo: 'Taškai',
      itens: {
        yaku: {
          nome: 'Yaku',
          texto: 'Taškų sąlyga. Kiekvienai rankai laimėti reikia bent vieno yaku.',
          aliases: ['yaku'],
        },
        han: {
          nome: 'Han',
          texto: 'Kiekvieno yaku ir dora vertė. Kuo daugiau han, tuo daugiau taškų.',
          aliases: ['han'],
        },
        fu: {
          nome: 'Fu',
          texto:
            'Taškai už rankos formą (trejetus, laukimą, laimėjimo būdą). Jie koreguoja vertę iki 4 han.',
          aliases: ['fu'],
        },
      },
    },
    patamares: {
      titulo: 'Taškų ribos',
      aliases: ['taškų riba', 'taškų ribos', 'taškų ribų'],
      itens: {
        mangan: {
          nome: 'Mangan',
          texto:
            '5 han, arba 4 han su 40 fu ar daugiau, arba 3 han su 70 fu ar daugiau. Vertas {{ko}} ({{oya}} dalintojui).',
          aliases: ['mangan'],
        },
        haneman: {
          nome: 'Haneman',
          texto: '6 arba 7 han. Vertas {{ko}} ({{oya}} dalintojui).',
          aliases: ['haneman'],
        },
        baiman: {
          nome: 'Baiman',
          texto: 'Nuo 8 iki 10 han. Vertas {{ko}} ({{oya}} dalintojui).',
          aliases: ['baiman'],
        },
        sanbaiman: {
          nome: 'Sanbaiman',
          texto: '11 arba 12 han. Vertas {{ko}} ({{oya}} dalintojui).',
          aliases: ['sanbaiman'],
        },
        yakuman: {
          nome: 'Yakuman',
          texto: 'Didžiausia ranka. Vertas {{ko}} ({{oya}} dalintojui).',
          aliases: ['yakuman', 'kazoe yakuman'],
        },
      },
    },
    mesa: {
      titulo: 'Stalas',
      itens: {
        muro: {
          nome: 'Siena',
          texto:
            'Apversti akmenys dviem sluoksniais, iš kurių visi traukia.',
          aliases: ['siena', 'sienos', 'sieną'],
        },
        'muro-morto': {
          nome: 'Mirusi siena',
          leitura: 'wanpai',
          texto:
            '14 akmenų, atskirtų atidarant ir įprastai netraukiamų. Ten yra dora indikatoriai ir kan pakaitiniai akmenys.',
          aliases: ['mirusi siena', 'mirusios sienos', 'mirusią sieną', 'wanpai'],
        },
        descartes: {
          nome: 'Išmesti akmenys',
          leitura: 'kawa',
          texto:
            'Akmenys, kuriuos kiekvienas žaidėjas išmeta, atversti priešais jį, eilėmis po 6.',
          aliases: ['išmesti akmenys', 'išmestų akmenų', 'kawa'],
        },
        oya: {
          nome: 'Oya',
          texto:
            'Dalintojas, visada Rytai. Laimėjęs gauna 1,5×. Jei laimi ar lygiųjų metu yra tenpai, daro renchan.',
          aliases: ['oya', 'dalintojas', 'dalintojo', 'dalintoją', 'dalintojui', 'dalintojai'],
        },
        renchan: {
          nome: 'Renchan',
          texto:
            'Kai oya lieka dalintoju ir kitoje rankoje. Taip būna, jei jis laimi arba lygiųjų metu yra tenpai. Žaidėjų vėjai nesikeičia, o honba skaitiklis didėja.',
          aliases: ['renchan'],
        },
        ko: {
          nome: 'Ko',
          texto: 'Kiti trys žaidėjai, kurie nėra dalintojai.',
          aliases: ['ko'],
        },
        honba: {
          nome: 'Honba',
          texto:
            'Papildomų rankų skaitiklis. Didėja po kiekvieno renchan ar lygiųjų ir nusinulina, kai laimi ko. Kiekvienas honba prideda 300 taškų kitam laimėtojui (tsumo atveju po 100 iš kiekvieno žaidėjo).',
          aliases: ['honba'],
        },
        empate: {
          nome: 'Lygiosios / Ryuukyoku',
          texto: 'Ranka baigiasi be laimėtojo, kai baigiasi siena.',
          aliases: ['lygiosios', 'lygiųjų', 'lygiosiomis', 'ryuukyoku'],
        },
        'empate-abortivo': {
          nome: 'Nutrauktos lygiosios',
          leitura: 'tochuu ryuukyoku',
          texto:
            'Ranka anuliuojama nesibaigus sienai. Oya lieka, o honba didėja. EMA taisyklės nutrauktų lygiųjų nenaudoja, bet daugelis stalų naudoja. Dažniausi atvejai:',
          topicos: [
            '**Kyuushu kyuuhai**: pradinėje rankoje 9 skirtingi kraštiniai ar garbės akmenys. Žaidėjas gali anuliuoti ranką.',
            '**Suufon renda**: pirmajame rate visi keturi žaidėjai išmeta tą patį vėją.',
            '**Suucha riichi**: visi keturi žaidėjai paskelbia Riichi.',
            '**Suukaikan**: keturi skirtingų žaidėjų kan.',
            '**Sanchahou**: trys žaidėjai skelbia ron dėl to paties išmesto akmens.',
          ],
          aliases: [
            'nutrauktos lygiosios',
            'nutrauktų lygiųjų',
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
          texto: 'Rimta klaida, kuri panaikina ranką: pergalė be yaku, su nebaigta ranka ar esant furiten, Riichi be tenpai, sienos nuvertimas. Ranka žaidžiama iš naujo su tuo pačiu honba.',
          topicos: [
            'Dažniausia bauda: Mangan, sumokamas kaip per tsumo. Ko moka 4 000 oya ir po 2 000 kitiems, o oya moka po 4 000 kiekvienam.',
            'Turnyruose bauda paprastai didesnė. Susitarkite prieš žaisdami.',
          ],
          aliases: ['chombo'],
        },
        pao: {
          nome: 'Pao',
          texto:
            'Atsakomybė už yakuman: kas atiduoda paskutinį matomą trejetą, užbaigiantį Daisangen (trys drakonai) arba Daisuushii (keturi vėjai), atsako už jo apmokėjimą.',
          topicos: [
            'Per tsumo atsakingas žaidėjas vienas sumoka visą yakuman.',
            'Per ron nuo kito žaidėjo atsakingas ir išmetęs plytelę moka po pusę, o honba moka išmetęs.',
            'Kai kurios taisyklės įtraukia ir Suukantsu. Susitarkite prieš žaisdami.',
          ],
          aliases: ['pao', 'sekinin barai'],
        },
        tobi: {
          nome: 'Tobi',
          texto:
            'Kai kas nors lieka su neigiamais taškais, partija baigiasi iš karto, net prieš paskutinį ratą. Kai kurios taisyklės, pvz. WRC, jo nenaudoja ir leidžia žaisti toliau.',
          aliases: ['tobi'],
        },
        tonpuusen: {
          nome: 'Tonpuusen',
          texto:
            'Trumpa partija, tik Rytų ratas: kiekvienas žaidėjas bent kartą būna oya.',
          aliases: ['tonpuusen'],
        },
        hanchan: {
          nome: 'Hanchan',
          texto:
            'Įprasta klubų ir turnyrų partija: Rytų ratas, paskui Pietų.',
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
      titulo: 'Taisyklės ir organizacijos',
      itens: {
        ema: {
          nome: 'EMA',
          texto:
            'European Mahjong Association, organizacija, kuri rūpinasi varžybiniu mahjongu Europoje. Ji leidžia RCR (Riichi Competition Rules), Riichi taisyklių rinkinį, kuriuo remiasi daugelis klubų už Japonijos ribų.',
          aliases: ['ema', 'rcr'],
        },
        'm-league': {
          nome: 'M.League',
          texto:
            'Japonijos profesionalų Riichi lyga, įkurta 2018 m. Remiamos komandos suburia profesionalus iš įvairių asociacijų, o rungtynės transliuojamos tiesiogiai su komentarais ir kameromis, rodančiomis kiekvieno žaidėjo ranką. Tai geriausia vieta pamatyti aukšto lygio žaidimą.',
          aliases: ['m.league', 'm league', 'mleague'],
        },
      },
    },
  },
}
