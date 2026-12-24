/**
 * Testes do sorteio de mesas do clube, da lista de presença e dos cards de placar.
 *
 * Uso: npm run test:clube
 */
import assert from 'node:assert/strict'
import { REGRAS_SANMA_PADRAO } from '../src/compartilhado/mahjong/variante'
import { configDoPreset } from '../src/dominios/centerpiece/logica/configMesa'
import {
  adicionarNaEspera,
  agruparAbertas,
  comecarDiaDoZero,
  ehMesaSanma,
  formarMesaDaEspera,
  historicoDoDia,
  RELOGIO_ZERADO,
  marcarMesaRegistrada,
  mesasRegistradas,
  mesasParaGuardar,
  rodadasDoDia,
  situacaoDoDia,
  sortearDoDia,
  tirarDaEspera,
  type EncontroClube,
  type SorteioClube,
} from '../src/dominios/centerpiece/logica/encontroClube'
import { contarPares, contarVentos, jogadoresDaChave } from '../src/compartilhado/sorteio/contagens'
import { faixasDaTabela, tabelaEmTexto } from '../src/compartilhado/sorteio/tabelaMesas'
import { linhaComVento, textoDosGrupos } from '../src/compartilhado/sorteio/textoMesas'
import { planoDeMesas } from '../src/dominios/centerpiece/logica/ficaDeFora'
import { iniciar, pausar, segundosCorridos } from '../src/dominios/torneio/logica/relogio'
import {
  acrescentarNomes,
  chaveDaEntrada,
  ehConvidado,
  entradasDaLista,
  jogadorDaLinha,
  limparLista,
  sugestoesParaLinha,
  gruposDaTabela,
  textoDasMesas,
  tirarDaLista,
  type EntradaLista,
} from '../src/dominios/centerpiece/logica/listaClube'
import {
  criarPartida,
  declararRiichi,
  finalizarPartida,
  KANJI_VENTO,
  ORDEM_VENTOS,
  registrarRon,
  registrarTsumo,
  type Partida,
} from '../src/dominios/centerpiece/logica/partida'
import { criarPartidaManual } from '../src/dominios/centerpiece/logica/partidaManual'
import {
  contadoresDaPartida,
  linhasDoHistorico,
  linhasEmAndamento,
  maiorMao,
  patamarDaMao,
} from '../src/dominios/centerpiece/logica/resumoPartida'
import {
  contagemDeMesas,
  embaralhar,
  inteiroAleatorioSeguro,
  sortearMesas,
} from '../src/dominios/centerpiece/logica/sorteioClube'
import type { Jogador } from '../src/dominios/jogadores/logica/jogadores'

let testes = 0
function teste(nome: string, corpo: () => void) {
  try {
    corpo()
    testes += 1
  } catch (erro) {
    console.error(`Falhou: ${nome}`)
    throw erro
  }
}

const nomes = (quantidade: number) => Array.from({ length: quantidade }, (_, indice) => `J${indice + 1}`)

// ─── Sorteio ────────────────────────────────────────────────────────────────
teste('sorteio: só com total múltiplo de 4 e pelo menos 4', () => {
  assert.deepEqual(sortearMesas(nomes(0)), { ok: false, erro: 'poucos' })
  assert.deepEqual(sortearMesas(nomes(3)), { ok: false, erro: 'poucos' })
  assert.deepEqual(sortearMesas(nomes(5)), { ok: false, erro: 'naoMultiplo' })
  assert.deepEqual(sortearMesas(nomes(14)), { ok: false, erro: 'naoMultiplo' })
  for (const total of [4, 8, 12, 40]) {
    const resultado = sortearMesas(nomes(total))
    assert.ok(resultado.ok)
    assert.equal(resultado.mesas.length, total / 4)
  }
})

teste('sorteio: ninguém repetido e ninguém perdido', () => {
  for (let rodada = 0; rodada < 200; rodada += 1) {
    const lista = nomes(4 * (1 + (rodada % 10)))
    const resultado = sortearMesas(lista)
    assert.ok(resultado.ok)
    const sorteados = resultado.mesas.flatMap((mesa) => mesa.assentos.map((assento) => assento.jogador))
    assert.equal(sorteados.length, lista.length)
    assert.equal(new Set(sorteados).size, lista.length)
    assert.deepEqual([...sorteados].sort(), [...lista].sort())
  }
})

teste('sorteio: cada mesa tem os 4 ventos, na ordem Leste, Sul, Oeste, Norte', () => {
  const resultado = sortearMesas(nomes(16))
  assert.ok(resultado.ok)
  resultado.mesas.forEach((mesa, indice) => {
    assert.equal(mesa.numero, indice + 1)
    assert.equal(mesa.assentos.length, 4)
    assert.deepEqual(
      mesa.assentos.map((assento) => assento.vento),
      ORDEM_VENTOS,
    )
  })
})

teste('sorteio: grupos de 4 na ordem embaralhada', () => {
  // Aleatório que sempre devolve 0: Fisher-Yates gira a lista de um jeito previsível.
  const fixo = () => 0
  const ordem = embaralhar(nomes(8), fixo)
  const resultado = sortearMesas(nomes(8), fixo)
  assert.ok(resultado.ok)
  assert.deepEqual(
    resultado.mesas.flatMap((mesa) => mesa.assentos.map((assento) => assento.jogador)),
    ordem,
  )
})

teste('embaralhar: não mexe na lista original', () => {
  const lista = nomes(12)
  const copia = [...lista]
  embaralhar(lista)
  assert.deepEqual(lista, copia)
})

teste('aleatório seguro: sempre dentro do limite', () => {
  for (const limite of [1, 2, 3, 7, 52, 1000]) {
    for (let vez = 0; vez < 500; vez += 1) {
      const valor = inteiroAleatorioSeguro(limite)
      assert.ok(Number.isInteger(valor) && valor >= 0 && valor < limite, `${valor} em ${limite}`)
    }
  }
})

teste('embaralhar: distribuição sem viés grosseiro', () => {
  const contagem = new Map<string, number>()
  const vezes = 24000
  for (let vez = 0; vez < vezes; vez += 1) {
    const chave = embaralhar(['a', 'b', 'c', 'd']).join('')
    contagem.set(chave, (contagem.get(chave) ?? 0) + 1)
  }
  assert.equal(contagem.size, 24)
  for (const quantidade of contagem.values()) assert.ok(quantidade > 700 && quantidade < 1300)
})

teste('contagem: mesas, falta e sobra', () => {
  assert.deepEqual(contagemDeMesas(0), { mesas: 0, faltam: 4, sobram: 0, podeSortear: false })
  assert.deepEqual(contagemDeMesas(3), { mesas: 0, faltam: 1, sobram: 3, podeSortear: false })
  assert.deepEqual(contagemDeMesas(12), { mesas: 3, faltam: 0, sobram: 0, podeSortear: true })
  assert.deepEqual(contagemDeMesas(13), { mesas: 3, faltam: 3, sobram: 1, podeSortear: false })
})

// ─── Lista ──────────────────────────────────────────────────────────────────
const cadastro: Jogador[] = [
  { id: 'ana', nome: 'Ana Souza', apelido: 'Ana', criadoEm: '', arquivado: false },
  { id: 'jose', nome: 'José Lima', criadoEm: '', arquivado: false },
  { id: 'velho', nome: 'Antônio', criadoEm: '', arquivado: true },
]

teste('lista: ignora vazias e remove repetidos sem acento e sem maiúsculas', () => {
  const limpa = limparLista('Bruno\n\n  bruno \nJOSE LIMA\njosé lima\nCarla\n', cadastro)
  assert.deepEqual(limpa.nomes, ['Bruno', 'JOSE LIMA', 'Carla'])
  assert.equal(limpa.repetidos, 2)
})

teste('lista: nome e apelido do mesmo cadastro contam como repetido', () => {
  const limpa = limparLista('Ana\nAna Souza', cadastro)
  assert.deepEqual(limpa.nomes, ['Ana'])
  assert.equal(limpa.repetidos, 1)
})

teste('lista: vincula ao cadastro e deixa os outros como convidados', () => {
  assert.deepEqual(entradasDaLista('ana souza\nDiego\njose lima', cadastro), [
    { nome: 'Ana', jogadorId: 'ana' },
    { nome: 'Diego' },
    { nome: 'José Lima', jogadorId: 'jose' },
  ])
  // Arquivado não vincula.
  assert.equal(jogadorDaLinha(cadastro, 'Antonio'), undefined)
})

teste('lista: sugestões começam pelo texto e pulam quem já está na lista', () => {
  assert.deepEqual(
    sugestoesParaLinha(cadastro, 'a', new Set()).map((jogador) => jogador.id),
    ['ana', 'jose'],
  )
  assert.deepEqual(sugestoesParaLinha(cadastro, 'li', new Set(['jose'])), [])
  assert.deepEqual(sugestoesParaLinha(cadastro, 'Ana', new Set()), [])
  assert.deepEqual(sugestoesParaLinha(cadastro, '', new Set()), [])
})

teste('lista: acrescentar no fim sem repetir', () => {
  const resultado = acrescentarNomes('Bruno\nAna', ['Ana', 'José Lima'], cadastro)
  assert.equal(resultado.texto, 'Bruno\nAna\nJosé Lima')
  assert.equal(resultado.repetidos, 1)
})

teste('lista: inserir na linha do cursor', () => {
  const resultado = acrescentarNomes('Bruno\n\nCarla', ['José Lima'], cadastro, 1)
  assert.equal(resultado.texto, 'Bruno\nJosé Lima\nCarla')
  assert.equal(acrescentarNomes('Bruno', ['Ana'], cadastro, 0).texto, 'Ana\nBruno')
})

teste('compartilhar: texto simples com kanji, vento e nome', () => {
  const texto = textoDasMesas(
    [
      {
        numero: 1,
        assentos: ORDEM_VENTOS.map((vento, indice) => ({ vento, jogador: { nome: ['Ana', 'Bruno', 'Carla', 'Diego'][indice] } })),
      },
    ],
    {
      titulo: 'Riichi Manager · Mesas do clube · 05/11/2026',
      mesa: (numero) => `Mesa ${numero}`,
      vento: (vento) => ({ leste: 'Leste', sul: 'Sul', oeste: 'Oeste', norte: 'Norte' })[vento],
    },
  )
  assert.equal(
    texto,
    'Riichi Manager · Mesas do clube · 05/11/2026\n\nMesa 1\nLeste (東): Ana\nSul (南): Bruno\nOeste (西): Carla\nNorte (北): Diego',
  )
  assert.equal(KANJI_VENTO.leste, '東')
})

teste('compartilhar só os nomes: como o com ventos, um nome por linha, e quem fica de fora no fim', () => {
  const mesas = [
    {
      numero: 1,
      assentos: ORDEM_VENTOS.map((vento, indice) => ({ vento, jogador: { nome: `Jogador ${'ABCD'[indice]}` } })),
    },
  ]
  const rotulos = { titulo: 'Mesas do clube', mesa: (numero: number) => `Mesa ${numero}` }
  const nomes = 'Mesas do clube\n\nMesa 1\nJogador A\nJogador B\nJogador C\nJogador D'
  assert.equal(textoDasMesas(mesas, rotulos), nomes)
  assert.equal(textoDasMesas(mesas, { ...rotulos, foraDaRodada: { rotulo: 'Ficam de fora', linhas: [] } }), nomes)
  const foraDaRodada = { rotulo: 'Ficam de fora', linhas: ['Jogador E', 'Jogador F'] }
  assert.equal(textoDasMesas(mesas, { ...rotulos, foraDaRodada }), `${nomes}\n\nFicam de fora\nJogador E\nJogador F`)
  const comVentos = textoDasMesas(mesas, { ...rotulos, vento: (vento) => vento, foraDaRodada })
  assert.ok(comVentos.endsWith('norte (北): Jogador D\n\nFicam de fora\nJogador E\nJogador F'))
})

teste('tabela em texto: linhas alinhadas, vento, quem fica de fora e nome comprido cortado', () => {
  const mesas = [
    {
      numero: 1,
      assentos: ORDEM_VENTOS.map((vento, indice) => ({ vento, jogador: { nome: ['Ana', 'Zé', 'Jogador C', 'D'][indice] } })),
    },
  ]
  const mesa = (numero: number) => `Mesa ${numero}`
  const foraDaRodada = { rotulo: 'Fica de fora', linhas: ['Eva'] }
  assert.equal(
    tabelaEmTexto('T', gruposDaTabela(mesas, { mesa, foraDaRodada })),
    [
      'T', '', '```',
      '+--------------+', '| Mesa 1       |', '+--------------+',
      '| Ana          |', '| Zé           |', '| Jogador C    |', '| D            |',
      '+--------------+', '| Fica de fora |', '+--------------+', '| Eva          |', '+--------------+',
      '```',
    ].join('\n'),
  )
  const comVentos = tabelaEmTexto('T', gruposDaTabela(mesas, { mesa, vento: (vento) => vento, foraDaRodada: { rotulo: '', linhas: [] } }))
  assert.ok(comVentos.includes('| leste | Ana       |') && comVentos.includes('| sul   | Zé        |'), comVentos)

  const comprida = tabelaEmTexto('T', [{ rotulo: 'Mesa 1', pessoas: [{ nome: 'Nome muito comprido de alguém ```' }, { nome: '赤木しげる' }] }])
  const linhas = comprida.split('```')[1].trim().split('\n')
  assert.ok(linhas.every((linha) => [...linha].length <= 28) && comprida.includes('…'))
  assert.equal(comprida.split('```').length, 3, 'a crase do nome não fecha o bloco')
  assert.equal([...linhas[4]].length, 28 - 5, 'kanji conta duas casas')
})

teste('tabela em imagem: até 3 colunas por faixa, 4 viram 2 e 2', () => {
  const tamanhos = (total: number) => faixasDaTabela(Array.from({ length: total }, (_, indice) => indice)).map((faixa) => faixa.length)
  assert.deepEqual([1, 2, 3, 4, 5, 7].map(tamanhos), [[1], [2], [3], [2, 2], [3, 2], [3, 3, 1]])
})

teste('texto das mesas: cadeira vazia não entra e o vento que já é kanji não repete', () => {
  assert.equal(textoDosGrupos('T', [{ rotulo: 'Mesa 1', linhas: ['Ána', '', 'Silva, João'] }]), 'T\n\nMesa 1\nÁna\nSilva, João')
  assert.equal(linhaComVento('東', '東', 'Ana'), '東: Ana')
})

teste('convidado: reconhecido pelo prefixo do id', () => {
  assert.ok(ehConvidado('convidado-123'))
  assert.ok(!ehConvidado('ana'))
})

// ─── Encontro ───────────────────────────────────────────────────────────────
const CTX = { id: 'e', agora: '2026-11-05T22:30:00.000Z' }
const nova = (id: string, encontro?: Partida['encontro']): Partida => ({
  ...criarPartida(id, configDoPreset('padrao'), ['a', 'b', 'c', 'd'], CTX.agora),
  ...(encontro ? { encontro } : {}),
})

teste('encontro: mesas agrupadas e avulsas soltas, na ordem de criação', () => {
  const grupos = agruparAbertas([
    nova('solta1'),
    nova('m2', { id: 'enc', mesa: 2 }),
    nova('solta2'),
    nova('m1', { id: 'enc', mesa: 1 }),
  ])
  assert.deepEqual(
    grupos.map((grupo) =>
      grupo.tipo === 'avulsa' ? grupo.partida.id : grupo.partidas.map((partida) => partida.id),
    ),
    ['solta1', ['m1', 'm2'], 'solta2'],
  )
})

teste('encontro: marcar mesa registrada', () => {
  const sorteio = {
    encontro: { id: 'enc', criadoEm: CTX.agora, jogadores: [] },
    mesas: [
      { numero: 1, assentos: [] },
      { numero: 2, assentos: [] },
    ],
  }
  const marcado = marcarMesaRegistrada(sorteio, 2, 'p2')
  assert.equal(marcado.mesas[0].partidaId, undefined)
  assert.equal(marcado.mesas[1].partidaId, 'p2')
})

// ─── Cards de placar ────────────────────────────────────────────────────────
teste('patamar: Mangan a Yakuman pelo han e fu', () => {
  assert.equal(patamarDaMao(3, 30), null)
  assert.equal(patamarDaMao(4, 40), 'mangan')
  assert.equal(patamarDaMao(3, 70), 'mangan')
  assert.equal(patamarDaMao(5), 'mangan')
  assert.equal(patamarDaMao(6), 'haneman')
  assert.equal(patamarDaMao(8), 'baiman')
  assert.equal(patamarDaMao(11), 'sanbaiman')
  assert.equal(patamarDaMao(13), 'yakuman')
  assert.equal(patamarDaMao(undefined, undefined, 1), 'yakuman')
})

teste('card: em andamento na ordem dos ventos, dealer em destaque', () => {
  let partida = nova('p')
  // Cadeira 1 vence um ron de Haneman: o dealer passa para a cadeira 1.
  partida = registrarRon(partida, { pagador: 0, vencedores: [{ cadeira: 1, pontos: 12000, han: 6, fu: 30 }] }, CTX)
  const linhas = linhasEmAndamento(partida)
  assert.deepEqual(
    linhas.map((linha) => [linha.cadeira, linha.vento, linha.destaque]),
    [
      [1, 'leste', true],
      [2, 'sul', false],
      [3, 'oeste', false],
      [0, 'norte', false],
    ],
  )
  assert.equal(linhas[0].destaque, true)
  assert.deepEqual(maiorMao(partida), { cadeira: 1, patamar: 'haneman' })
})

teste('card: contadores de Riichi, ron, tsumo e deal-in', () => {
  let partida = nova('p')
  partida = declararRiichi(partida, 2, CTX)
  partida = registrarRon(partida, { pagador: 3, vencedores: [{ cadeira: 2, pontos: 3900, han: 3, fu: 30 }] }, CTX)
  partida = registrarTsumo(partida, { vencedor: 0, pagamentoDealer: 1000, pagamentoNaoDealer: 500, han: 2, fu: 30 }, CTX)
  const contadores = contadoresDaPartida(partida)
  assert.ok(contadores)
  assert.deepEqual(contadores[2], { riichi: 1, ron: 1, tsumo: 0, dealIn: 0 })
  assert.deepEqual(contadores[3], { riichi: 0, ron: 0, tsumo: 0, dealIn: 1 })
  assert.deepEqual(contadores[0], { riichi: 0, ron: 0, tsumo: 1, dealIn: 0 })
  assert.equal(maiorMao(partida), null)
})

teste('card: histórico pela colocação, com o 1º em destaque', () => {
  const jogada = registrarRon(nova('p'), { pagador: 0, vencedores: [{ cadeira: 3, pontos: 8000 }] }, CTX)
  const linhas = linhasDoHistorico(finalizarPartida(jogada, CTX.agora))
  // As cadeiras 1 e 2 empatam com 25.000 e dividem o 2º lugar.
  assert.deepEqual(
    linhas.map((linha) => linha.colocacao),
    [1, 2, 2, 4],
  )
  assert.equal(linhas[0].cadeira, 3)
  assert.equal(linhas[0].destaque, true)
  assert.equal(linhas.filter((linha) => linha.destaque).length, 1)
  assert.equal(linhas[3].cadeira, 0)
  assert.ok((linhas[3].delta ?? 0) < 0)
})

teste('card: partida registrada à mão não tem contadores', () => {
  const config = configDoPreset('padrao')
  const manual = criarPartidaManual(
    'm',
    config,
    {
      jogadorIds: ['a', 'b', 'c', 'd'],
      nomes: ['A', 'B', 'C', 'D'],
      pontos: [40000, 30000, 20000, 10000],
      pontosPartida: config.pontosPartida,
      pontosRetorno: config.pontosRetorno,
      uma: config.uma,
    },
    CTX.agora,
  )
  assert.equal(contadoresDaPartida(manual), null)
})

const DIA = new Date(2026, 10, 22, 14, 0)
const doze = Array.from({ length: 12 }, (_, indice) =>
  indice % 2 ? { nome: `Pessoa ${indice}` } : { nome: `Pessoa ${indice}`, jogadorId: `p${indice}` },
)

/** Sorteia uma rodada do dia e guarda como o hook guarda. */
function sortearNoDia(encontros: EncontroClube[], jogadas: { encontro: { id: string } }[], lista = doze, dia = DIA) {
  const resultado = sortearDoDia(lista, rodadasDoDia(encontros, jogadas, dia, lista))
  assert.ok(resultado.ok)
  const encontro = { id: `e${encontros.length}`, criadoEm: dia.toISOString(), jogadores: lista }
  const sorteio: SorteioClube = { encontro, mesas: resultado.mesas }
  return { sorteio, guardado: { ...encontro, mesas: mesasParaGuardar(resultado.mesas) } as EncontroClube }
}

teste('clube: 3 sorteios no dia com 12 ficam no mínimo', () => {
  for (let vez = 0; vez < 30; vez++) {
    const encontros: EncontroClube[] = []
    const jogadas: { encontro: { id: string } }[] = []
    let ultimo: SorteioClube | null = null
    for (let rodada = 0; rodada < 3; rodada++) {
      const { sorteio, guardado } = sortearNoDia(encontros, jogadas)
      encontros.push(guardado)
      jogadas.push({ encontro: { id: guardado.id } })
      ultimo = sorteio
    }
    const rodadas = rodadasDoDia(encontros, jogadas, DIA, doze)
    const repetidas = [...contarPares(rodadas)].filter(([, vezes]) => vezes > 1)
    assert.equal(repetidas.length, 9)
    assert.ok(repetidas.every(([, vezes]) => vezes === 2), 'ninguém 3x')
    for (const entrada of doze) {
      const chave = chaveDaEntrada(entrada)
      assert.ok(repetidas.filter(([par]) => jogadoresDaChave(par).includes(chave)).length <= 2, 'até 2 repetidos')
    }
    for (const ventos of contarVentos(rodadas).values()) assert.ok(ventos[0] <= 1, 'Leste uma vez')
    const situacao = situacaoDoDia(ultimo!, encontros, jogadas, DIA)
    assert.equal(situacao.numero, 3)
    assert.equal(situacao.proxima, 4)
    assert.equal(situacao.estatistica?.nota, 'otima')
  }
})

teste('clube: só conta sorteio de hoje com mesa iniciada', () => {
  const { guardado } = sortearNoDia([], [])
  const jogada = [{ encontro: { id: guardado.id } }]
  assert.equal(rodadasDoDia([guardado], [], DIA, doze).length, 0, 'sem mesa iniciada')
  assert.equal(rodadasDoDia([guardado], jogada, DIA, doze).length, 1)
  assert.equal(rodadasDoDia([guardado], jogada, new Date(2026, 10, 23, 0, 5), doze).length, 0, 'ontem')
  assert.equal(rodadasDoDia([{ ...guardado, mesas: undefined }], jogada, DIA, doze).length, 0, 'encontro antigo')
})

teste('clube: começar do zero ignora o dia', () => {
  const { sorteio, guardado } = sortearNoDia([], [])
  const jogada = [{ encontro: { id: guardado.id } }]
  const zerado = comecarDiaDoZero([guardado], DIA)
  assert.equal(rodadasDoDia(zerado, jogada, DIA, doze).length, 0)
  assert.equal(situacaoDoDia(sorteio, zerado, jogada, DIA).proxima, 1)
  assert.equal(comecarDiaDoZero([guardado], new Date(2026, 10, 23))[0].foraDoDia, undefined, 'outro dia não muda')
})

teste('clube: quem chega depois entra sem histórico e quem saiu não conta', () => {
  const { guardado } = sortearNoDia([], [])
  const jogada = [{ encontro: { id: guardado.id } }]
  const tarde = [...doze.slice(0, 11), { nome: 'Recém-chegada' }]
  const rodadas = rodadasDoDia([guardado], jogada, DIA, tarde)
  const vistos = new Set(rodadas.flatMap((rodada) => rodada.mesas.flatMap((mesa) => mesa.assentos)))
  assert.ok(!vistos.has(chaveDaEntrada({ nome: 'Recém-chegada' })))
  assert.ok(!vistos.has(chaveDaEntrada(doze[11])))
  const novo = sortearDoDia(tarde, rodadas)
  assert.ok(novo.ok)
  assert.equal(new Set(novo.mesas.flatMap((mesa) => mesa.assentos.map(({ jogador }) => jogador.nome))).size, 12)
})

teste('clube: convidado com o mesmo nome é a mesma pessoa', () => {
  const manha = [{ nome: 'Dudu' }, ...doze.slice(1)]
  const { guardado } = sortearNoDia([], [], manha)
  const jogada = [{ encontro: { id: guardado.id } }]
  for (const entrada of [{ nome: 'dudú' }, { nome: 'Dudu', jogadorId: 'cadastrado-depois' }]) {
    const rodadas = rodadasDoDia([guardado], jogada, DIA, [entrada, ...doze.slice(1)])
    const sentados = rodadas[0].mesas.flatMap((mesa) => mesa.assentos)
    assert.ok(sentados.includes(chaveDaEntrada(entrada)), entrada.nome)
    assert.ok(!sentados.includes(''))
  }
})

// ─── Quem fica de fora e mesa de Sanma ─────────────────────────────────────
/** Aleatório com semente, para o mesmo sorteio sair sempre igual. */
function semeado(semente: number) {
  let estado = semente
  return (limite: number) => {
    estado = (estado * 1103515245 + 12345) % 2147483648
    return estado % limite
  }
}
const pessoas = (quantidade: number) =>
  Array.from({ length: quantidade }, (_, indice) => ({ nome: `Jogador ${indice + 1}`, jogadorId: `j${indice + 1}` }))

teste('plano de mesas: quem fica de fora e Sanma só quando sobram 3', () => {
  assert.deepEqual(planoDeMesas(12, false), { mesas: 3, sanma: false, ficamDeFora: 0, podeSortear: true })
  assert.deepEqual(planoDeMesas(13, false), { mesas: 3, sanma: false, ficamDeFora: 1, podeSortear: true })
  assert.deepEqual(planoDeMesas(15, false), { mesas: 3, sanma: false, ficamDeFora: 3, podeSortear: true })
  assert.deepEqual(planoDeMesas(15, true), { mesas: 3, sanma: true, ficamDeFora: 0, podeSortear: true })
  assert.deepEqual(planoDeMesas(14, true), { mesas: 3, sanma: false, ficamDeFora: 2, podeSortear: true })
  assert.deepEqual(planoDeMesas(3, true), { mesas: 0, sanma: true, ficamDeFora: 0, podeSortear: true })
  assert.deepEqual(planoDeMesas(3, false), { mesas: 0, sanma: false, ficamDeFora: 3, podeSortear: false })
})

/** Rodadas de um dia, guardadas como o hook guarda, com quem ficou de fora. */
function diaDeClube(lista: EntradaLista[], rodadas: number, opcoes: { sanma?: boolean; semente?: number } = {}) {
  const encontros: EncontroClube[] = []
  const jogadas: { encontro: { id: string } }[] = []
  const resultados = []
  for (let rodada = 0; rodada < rodadas; rodada++) {
    const anteriores = historicoDoDia(encontros, jogadas, DIA, lista)
    const resultado = sortearDoDia(lista, anteriores, {
      sanma: opcoes.sanma,
      aleatorio: opcoes.semente === undefined ? undefined : semeado(opcoes.semente + rodada),
    })
    assert.ok(resultado.ok)
    const id = `d${rodada}`
    encontros.push({
      id,
      criadoEm: DIA.toISOString(),
      jogadores: lista,
      mesas: mesasParaGuardar(resultado.mesas),
      ficaramDeFora: resultado.ficamDeFora.map(chaveDaEntrada),
    })
    jogadas.push({ encontro: { id } })
    resultados.push(resultado)
  }
  return resultados
}

teste('fica de fora: 13, 14, 15 e 17 pessoas, ninguém repetido nem perdido', () => {
  for (const [total, fora] of [[13, 1], [14, 2], [15, 3], [17, 1], [12, 0]] as const) {
    const lista = pessoas(total)
    const [resultado] = diaDeClube(lista, 1)
    assert.ok(resultado.ok)
    assert.equal(resultado.ficamDeFora.length, fora, `${total}`)
    assert.equal(resultado.mesas.length, Math.floor(total / 4))
    assert.ok(resultado.mesas.every((mesa) => mesa.assentos.length === 4))
    const todos = [...resultado.mesas.flatMap((mesa) => mesa.assentos.map(({ jogador }) => jogador.nome)), ...resultado.ficamDeFora.map((entrada) => entrada.nome)]
    assert.equal(new Set(todos).size, total)
  }
})

teste('fica de fora: quem ficou de fora joga a próxima e o rodízio passa por todos', () => {
  for (let vez = 0; vez < 20; vez++) {
    const lista = pessoas(13)
    const resultados = diaDeClube(lista, 13)
    const fora = resultados.map((resultado) => (resultado.ok ? resultado.ficamDeFora[0].nome : ''))
    for (let rodada = 1; rodada < fora.length; rodada++) assert.notEqual(fora[rodada], fora[rodada - 1], 'joga a próxima')
    assert.equal(new Set(fora).size, 13, 'ninguém fica de fora duas vezes antes de todos ficarem uma')
  }
  const tres = diaDeClube(pessoas(13), 3).map((resultado) => (resultado.ok ? resultado.ficamDeFora[0].nome : ''))
  assert.equal(new Set(tres).size, 3)
})

teste('chegou depois do sorteio: espera com quem ficou de fora, e 4 esperando formam mesa', () => {
  const lista = pessoas(6)
  const resultado = sortearDoDia(lista, [])
  assert.ok(resultado.ok)
  const sorteio: SorteioClube = {
    encontro: { id: 'x', criadoEm: DIA.toISOString(), jogadores: lista, ficaramDeFora: resultado.ficamDeFora.map(chaveDaEntrada) },
    mesas: resultado.mesas,
  }
  assert.equal(formarMesaDaEspera(sorteio), sorteio, 'com 2 esperando não forma')
  assert.equal(adicionarNaEspera(sorteio, [lista[0]]), sorteio, 'quem já está não entra de novo')
  const novos = ['X', 'Y', 'Z', 'X'].map((letra) => ({ nome: `Convidado ${letra}` }))
  const cheio = adicionarNaEspera(sorteio, novos)
  assert.equal(cheio.encontro.jogadores.length, 9)
  assert.equal(cheio.encontro.ficaramDeFora?.length, 5)
  assert.equal(cheio.encontro.chegouGente, true)
  assert.equal(sorteio.encontro.jogadores.length, 6, 'o original não muda')

  const formado = formarMesaDaEspera(cheio)
  assert.deepEqual(formado.mesas.slice(0, 1), sorteio.mesas, 'a mesa que já existia não muda')
  assert.equal(formado.mesas[1].numero, 2)
  assert.deepEqual(formado.mesas[1].assentos.map(({ vento }) => vento), [...ORDEM_VENTOS])
  assert.deepEqual(
    formado.mesas[1].assentos.map(({ jogador }) => chaveDaEntrada(jogador)).sort(),
    cheio.encontro.ficaramDeFora?.slice(0, 4).sort(),
    'os 4 que esperam há mais tempo',
  )
  assert.deepEqual(formado.encontro.ficaramDeFora, cheio.encontro.ficaramDeFora?.slice(4))
})

teste('quem estava de fora foi embora: sai do encontro e da lista, e quem joga não sai', () => {
  const jogadores = ['Ana', 'Bia', 'Caio', 'Davi', 'Eva', 'Gabi'].map((nome): EntradaLista => ({ nome }))
  const chaves = jogadores.map(chaveDaEntrada)
  const sorteio: SorteioClube = {
    encontro: { id: 'e', criadoEm: '2026-12-24T12:00:00.000Z', jogadores, ficaramDeFora: chaves.slice(4) },
    mesas: [],
  }
  const depois = tirarDaEspera(sorteio, chaves[5])
  assert.deepEqual(depois.encontro.ficaramDeFora, [chaves[4]])
  assert.equal(depois.encontro.jogadores.length, 5)
  assert.equal(tirarDaEspera(sorteio, chaves[0]), sorteio)
  assert.equal(tirarDaLista('Ana\nGabi\nEva', chaves[5], []), 'Ana\nEva')
})

teste('fica de fora: com a mesma semente, o mesmo sorteio', () => {
  const um = diaDeClube(pessoas(14), 2, { semente: 7 })
  const outro = diaDeClube(pessoas(14), 2, { semente: 7 })
  assert.deepEqual(um, outro)
})

teste('fica de fora: sortear de novo mantém os mesmos de fora', () => {
  const lista = pessoas(14)
  const primeiro = sortearDoDia(lista, [])
  assert.ok(primeiro.ok)
  const chaves = primeiro.ficamDeFora.map(chaveDaEntrada)
  for (let vez = 0; vez < 10; vez++) {
    const deNovo = sortearDoDia(lista, [], { manterFora: chaves })
    assert.ok(deNovo.ok)
    assert.deepEqual(deNovo.ficamDeFora.map(chaveDaEntrada).sort(), [...chaves].sort())
  }
})

teste('Sanma: 7, 11 e 15 com a opção ligada fazem uma mesa de 3 e ninguém fica de fora', () => {
  for (const total of [3, 7, 11, 15]) {
    const [resultado] = diaDeClube(pessoas(total), 1, { sanma: true })
    assert.ok(resultado.ok)
    assert.equal(resultado.ficamDeFora.length, 0)
    const sanma = resultado.mesas.filter(ehMesaSanma)
    assert.equal(sanma.length, 1, `${total}`)
    assert.equal(resultado.mesas[resultado.mesas.length - 1], sanma[0], 'a mesa de Sanma é a última')
    assert.deepEqual(sanma[0].assentos.map((assento) => assento.vento), ['leste', 'sul', 'oeste'])
  }
  for (const total of [13, 14]) {
    const [resultado] = diaDeClube(pessoas(total), 1, { sanma: true })
    assert.ok(resultado.ok)
    assert.equal(resultado.mesas.filter(ehMesaSanma).length, 0, 'sobra 1 ou 2: fica de fora')
    assert.equal(resultado.ficamDeFora.length, total % 4)
  }
  const [desligado] = diaDeClube(pessoas(11), 1)
  assert.ok(desligado.ok)
  assert.equal(desligado.ficamDeFora.length, 3, 'opção desligada: os 3 ficam de fora')
})

teste('Sanma: no mesmo dia, quem já jogou Sanma joga menos', () => {
  const resultados = diaDeClube(pessoas(11), 3, { sanma: true })
  const naSanma = resultados.flatMap((resultado) =>
    resultado.ok ? resultado.mesas.filter(ehMesaSanma).flatMap((mesa) => mesa.assentos.map(({ jogador }) => jogador.nome)) : [],
  )
  assert.equal(new Set(naSanma).size, 9, '3 rodadas, 9 pessoas diferentes')
})

teste('Sanma: guardada com o Norte vazio e o histórico continua lendo', () => {
  const [resultado] = diaDeClube(pessoas(7), 1, { sanma: true })
  assert.ok(resultado.ok)
  const guardadas = mesasParaGuardar(resultado.mesas)
  assert.ok(guardadas.every((mesa) => mesa.assentos.length === 4))
  assert.equal(guardadas[1].assentos[3], '')
})

teste('Sanma: 7 pessoas, as duas mesas registradas concluem o encontro, e só a de Sanma já conta no dia', () => {
  const lista = pessoas(7)
  const [resultado] = diaDeClube(lista, 1, { sanma: true })
  assert.ok(resultado.ok)
  const encontro: EncontroClube = {
    id: 'e1',
    criadoEm: new Date(2026, 11, 24, 19).toISOString(),
    jogadores: lista,
    mesas: mesasParaGuardar(resultado.mesas),
  }
  const mesaSanma = resultado.mesas.find(ehMesaSanma)!
  const config = configDoPreset('padrao')
  const registrada = {
    ...criarPartidaManual(
      'sanma',
      config,
      {
        jogadorIds: mesaSanma.assentos.map(({ jogador }) => chaveDaEntrada(jogador)) as [string, string, string],
        nomes: mesaSanma.assentos.map(({ jogador }) => jogador.nome),
        pontos: [45000, 35000, 25000],
        pontosPartida: 35000,
        pontosRetorno: 40000,
        uma: config.uma,
        sanma: { regras: REGRAS_SANMA_PADRAO },
      },
      new Date(2026, 11, 24, 20).toISOString(),
    ),
    encontro: { id: 'e1', mesa: mesaSanma.numero },
  }
  const dia = new Date(2026, 11, 24, 21)
  assert.equal(historicoDoDia([encontro], [], dia, lista).length, 0, 'sem mesa registrada não conta')
  const [rodada] = historicoDoDia([encontro], [registrada], dia, lista)
  assert.equal(rodada.sanma.length, 3, 'só a mesa de Sanma registrada: a rodada conta')

  let sorteio: SorteioClube = { encontro, mesas: resultado.mesas }
  sorteio = marcarMesaRegistrada(sorteio, mesaSanma.numero, 'sanma')
  assert.equal(mesasRegistradas(sorteio, [registrada]), 1)
  sorteio = marcarMesaRegistrada(sorteio, resultado.mesas.find((mesa) => !ehMesaSanma(mesa))!.numero, 'quatro')
  assert.equal(mesasRegistradas(sorteio, [registrada, { id: 'quatro' }]), sorteio.mesas.length)
})

teste('cronômetro da rodada: conta para cima e pausa sem perder o tempo', () => {
  assert.equal(segundosCorridos(RELOGIO_ZERADO, 1_000_000), 0, 'parado em zero')
  const correndo = iniciar(RELOGIO_ZERADO, 1_000_000)
  assert.equal(segundosCorridos(correndo, 1_000_000 + 90_000), 90)
  const pausado = pausar(correndo, 1_000_000 + 600_000)
  assert.equal(segundosCorridos(pausado, 9_999_999_999), 600, 'pausado não anda')
  assert.equal(segundosCorridos(iniciar(pausado, 2_000_000), 2_000_000 + 60_000), 660, 'volta do mesmo ponto')
})

console.log(`Clube: ${testes} testes passaram.`)
