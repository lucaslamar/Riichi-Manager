/**
 * Testes do Treino (modos no Aprender): geradores, pedras dos ajustes, base de
 * mãos sem repetir, correção e XP.
 *
 * Uso: npm run test:treino
 */
import assert from 'node:assert/strict'
import { parseMao } from '../src/compartilhado/mahjong/notacao'
import { pedrasQueCompletam } from '../src/dominios/analisador-descarte/logica/esperas'
import { codigoPedra, contar as contarPedras } from '../src/dominios/analisador-descarte/logica/pedras'
import { shantenContagem } from '../src/dominios/analisador-descarte/logica/shanten'
import BASE from '../src/dominios/centro-treinamento/dados/base-treino.json'
import {
  cabeNasPedras,
  contagemEmMpsz,
  dificuldadeDasEsperas,
  dificuldadeDoShanten,
  dificuldadeDoUkeire,
  formaMaisProxima,
  gerarEsperas,
  classificarDescartes,
  gerarDescarte,
  gerarDescarteIishanten,
  gerarShanten,
  gerarUkeire,
  opcoesDeDescarte,
  maoCompleta,
  ukeireDaMao,
  type Aleatorio,
} from '../src/dominios/centro-treinamento/logica/geradores'
import {
  acertou,
  eventoDaSequencia,
  eventoDoAcerto,
  formaDaEspera,
  guardarMao,
  LIMITE_MAOS_SALVAS,
  mesmoConjunto,
  notaDaResposta,
  pedrasUteis,
  perguntaDaMao,
  proximaPergunta,
  servePara,
  type ModoComPerguntas,
} from '../src/dominios/centro-treinamento/logica/sessao'
import { MODOS_TREINO } from '../src/dominios/centro-treinamento/logica/modos'
import { PEDRAS_TREINO, type MaoBase } from '../src/dominios/centro-treinamento/logica/tipos'
import { aplicarEventoXp, FONTES_XP } from '../src/dominios/gamificacao/logica/xp'
import { criarPerfil } from '../src/dominios/perfil/logica/perfil'

/** Sorteio com semente (mulberry32), para os testes darem sempre o mesmo resultado. */
function comSemente(semente: number): Aleatorio {
  let estado = semente
  return () => {
    estado = (estado + 0x6d2b79f5) | 0
    let mistura = Math.imul(estado ^ (estado >>> 15), 1 | estado)
    mistura = (mistura + Math.imul(mistura ^ (mistura >>> 7), 61 | mistura)) ^ mistura
    return ((mistura ^ (mistura >>> 14)) >>> 0) / 4294967296
  }
}

function pedrasValidas(mao: string, tamanho: number) {
  const pedras = parseMao(mao)
  assert.equal(pedras.length, tamanho, `${mao} tem ${pedras.length} pedras`)
  assert.ok(contarPedras(pedras).every((quantidade) => quantidade <= 4), `${mao} tem mais de 4 cópias`)
}

let testes = 0
function teste(nome: string, corpo: () => void) {
  corpo()
  testes++
  console.log(`ok - ${nome}`)
}

teste('mão completa: 14 pedras, nunca mais de 4 iguais, e completa', () => {
  const aleatorio = comSemente(1)
  for (const estilo of [{ naipes: [0, 1, 2], honras: true }, { naipes: [1], honras: false }]) {
    for (let vez = 0; vez < 200; vez++) {
      const contagem = maoCompleta(aleatorio, estilo)
      pedrasValidas(contagemEmMpsz(contagem), 14)
      assert.equal(shantenContagem(contagem, 0), -1)
    }
  }
})

teste('notação compacta volta igual pelo parseMao', () => {
  const contagem = contarPedras(parseMao('77888m12334s666z'))
  assert.equal(contagemEmMpsz(contagem), '77888m12334s666z')
})

teste('contar shanten: 13 pedras, misturadas de Tenpai a 4-shanten, com a dificuldade da própria mão', () => {
  const aleatorio = comSemente(2)
  const vistos = new Set<number>()
  const naipes = new Set<number>()
  for (let vez = 0; vez < 300; vez++) {
    const pergunta = gerarShanten(aleatorio)
    pedrasValidas(pergunta.mao, 13)
    const contagem = contarPedras(parseMao(pergunta.mao))
    assert.equal(pergunta.resposta, shantenContagem(contagem, 0))
    assert.equal(pergunta.dificuldade, dificuldadeDoShanten(pergunta.resposta, contagem))
    vistos.add(pergunta.resposta)
    naipes.add(new Set(pergunta.mao.replace(/\d/g, '')).size)
  }
  assert.deepEqual([...vistos].sort(), [0, 1, 2, 3, 4], 'todos os shanten aparecem')
  assert.ok(naipes.has(1) && naipes.size >= 3, 'mãos de um naipe só e de vários')
})

teste('dificuldade do shanten: 0 e 1 fácil, 2 médio, 3 e 4 difícil, um naipe sobe um nível', () => {
  const mistura = contarPedras(parseMao('123m456p789s1123z'))
  assert.equal(dificuldadeDoShanten(0, mistura), 1)
  assert.equal(dificuldadeDoShanten(2, mistura), 2)
  assert.equal(dificuldadeDoShanten(4, mistura), 3)
  assert.equal(dificuldadeDoShanten(1, contarPedras(parseMao('1112345678999p'))), 2)
})

teste('mesma semente, mesmas perguntas', () => {
  assert.deepEqual(gerarShanten(comSemente(7)), gerarShanten(comSemente(7)))
})

teste('pedras dos ajustes: sem honras, só man e pin e um naipe só, nos três modos', () => {
  const aleatorio = comSemente(11)
  for (const pedras of PEDRAS_TREINO) {
    for (let vez = 0; vez < 120; vez++) {
      for (const pergunta of [gerarShanten(aleatorio, pedras), gerarEsperas(aleatorio, pedras), gerarUkeire(aleatorio, pedras)]) {
        pedrasValidas(pergunta.mao, 13)
        const contagem = contarPedras(parseMao(pergunta.mao))
        assert.ok(cabeNasPedras(contagem, pedras), `${pergunta.mao} não cabe em ${pedras}`)
        if (pedras !== 'todas') assert.ok(!pergunta.mao.includes('z'), `${pergunta.mao} tem honra`)
        if (pedras === 'doisNaipes') assert.ok(!pergunta.mao.includes('s'), `${pergunta.mao} tem sou`)
        if (pedras === 'umNaipe') assert.match(pergunta.mao, /^\d+[mps]$/, `${pergunta.mao} tem mais de um naipe`)
      }
    }
  }
})

teste('base: 100 mãos por modo, sem repetir, respostas do motor e todas as pedras dos ajustes', () => {
  for (const modo of ['shanten', 'esperas', 'ukeire', 'descarte', 'descarteIishanten'] as ModoComPerguntas[]) {
    const base = BASE[modo] as MaoBase[]
    assert.equal(base.length, 100)
    assert.equal(new Set(base.map(({ mao }) => mao)).size, 100, `${modo} repete mão`)
    for (const item of base) {
      pedrasValidas(item.mao, modo.startsWith('descarte') ? 14 : 13)
      const pergunta = perguntaDaMao(modo, item)
      const contagem = contarPedras(parseMao(item.mao))
      if (pergunta.tipo === 'shanten') assert.ok(pergunta.resposta >= 0 && pergunta.resposta <= 4, item.mao)
      else if (pergunta.tipo === 'esperas') {
        assert.ok(pergunta.resposta.length >= 1, item.mao)
        assert.equal(pergunta.dificuldade, dificuldadeDasEsperas(pergunta.resposta.length, contagem), item.mao)
      } else if (pergunta.tipo === 'ukeire') {
        assert.equal(shantenContagem(contagem, 0), 1, item.mao)
        assert.ok(pergunta.resposta.length >= 1, item.mao)
      } else {
        assert.ok(pergunta.resposta.length >= 1 && pergunta.resposta.length <= 2, item.mao)
      }
    }
    for (const pedras of PEDRAS_TREINO) {
      assert.ok(base.filter((item) => servePara(item, { pedras })).length >= 10, `${modo} com poucas mãos em ${pedras}`)
    }
  }
})

teste('próxima pergunta: mistura base e mãos novas, sem repetir as recentes, e só guarda a mão que não existia', () => {
  const aleatorio = comSemente(13)
  const ajustes = { pedras: 'todas' as const }
  let salvas: MaoBase[] = []
  const recentes: string[] = []
  let daBase = 0
  for (let vez = 0; vez < 200; vez++) {
    const conhecidas = [...(BASE.shanten as MaoBase[]), ...salvas]
    const { pergunta, nova } = proximaPergunta('shanten', ajustes, conhecidas, new Set(recentes.slice(-50)), aleatorio)
    assert.ok(!recentes.slice(-50).includes(pergunta.mao), 'repetiu uma mão recente')
    if (nova) {
      assert.ok(!conhecidas.some(({ mao }) => mao === nova.mao), 'guardou uma mão que já existia')
      salvas = guardarMao(salvas, nova)
    } else if (conhecidas.some(({ mao }) => mao === pergunta.mao)) daBase++
    recentes.push(pergunta.mao)
  }
  assert.ok(daBase > 40 && salvas.length > 40, `base ${daBase}, novas ${salvas.length}`)
})

teste('mãos salvas: no máximo 500 por modo, sai a mais antiga', () => {
  let salvas: MaoBase[] = []
  for (let numero = 0; numero < LIMITE_MAOS_SALVAS + 20; numero++) salvas = guardarMao(salvas, { mao: `m${numero}` })
  assert.equal(salvas.length, LIMITE_MAOS_SALVAS)
  assert.equal(salvas[0].mao, 'm20')
  assert.equal(guardarMao(salvas, { mao: 'm30' }).length, LIMITE_MAOS_SALVAS, 'a mesma mão não entra duas vezes')
})

teste('forma mais perto: padrão, Chiitoitsu e Kokushi (inclui no shanten)', () => {
  assert.equal(formaMaisProxima(contarPedras(parseMao('123m456p789s1123z'))), 'normal')
  assert.equal(formaMaisProxima(contarPedras(parseMao('1188m2299p3377s1z'))), 'chiitoitsu')
  assert.equal(formaMaisProxima(contarPedras(parseMao('19m19p19s1234567z'))), 'kokushi')
  assert.equal(shantenContagem(contarPedras(parseMao('19m19p19s1234567z')), 0), 0)
})

teste('correção do shanten e pedras úteis com quantas restam', () => {
  const pergunta = gerarShanten(comSemente(4))
  assert.equal(acertou(pergunta, pergunta.resposta), true)
  assert.equal(acertou(pergunta, pergunta.resposta + 1), false)
  // Tenpai na espera de 1m, 4m e 5z (motor.py): as pedras úteis são as esperas.
  const uteis = pedrasUteis('11123m456p789s55z')
  assert.deepEqual(uteis.map(({ pedra }) => pedra), ['1m', '4m', '5z'])
  assert.deepEqual(uteis.map(({ restantes }) => restantes), [1, 4, 2])
})

teste('esperas: 13 pedras em tenpai, misturando 1, 2 e 3 a 9 esperas', () => {
  const aleatorio = comSemente(5)
  const faixas = new Set<number>()
  for (let vez = 0; vez < 300; vez++) {
    const pergunta = gerarEsperas(aleatorio)
    pedrasValidas(pergunta.mao, 13)
    const contagem = contarPedras(parseMao(pergunta.mao))
    assert.equal(shantenContagem(contagem, 0), 0)
    const esperas = pedrasQueCompletam(contagem, 0)
    assert.deepEqual(pergunta.resposta, esperas.map(codigoPedra))
    assert.ok(esperas.length >= 1 && esperas.length <= 9)
    assert.equal(pergunta.dificuldade, dificuldadeDasEsperas(esperas.length, contagem))
    faixas.add(Math.min(3, esperas.length))
  }
  assert.deepEqual([...faixas].sort(), [1, 2, 3], 'uma, duas e três ou mais esperas aparecem')
})

teste('pedras úteis: 13 pedras em 1-shanten, conjunto e total iguais ao motor e às pedras úteis da correção', () => {
  const aleatorio = comSemente(17)
  const faixas = new Set<number>()
  for (let vez = 0; vez < 300; vez++) {
    const pergunta = gerarUkeire(aleatorio)
    pedrasValidas(pergunta.mao, 13)
    const contagem = contarPedras(parseMao(pergunta.mao))
    assert.equal(shantenContagem(contagem, 0), 1)
    const uteis = pedrasUteis(pergunta.mao)
    assert.deepEqual(pergunta.resposta, uteis.map(({ pedra }) => pedra), pergunta.mao)
    assert.equal(pergunta.total, uteis.reduce((soma, { restantes }) => soma + restantes, 0))
    assert.equal(pergunta.dificuldade, dificuldadeDoUkeire(pergunta.resposta.length))
    faixas.add(dificuldadeDoUkeire(pergunta.resposta.length))
  }
  assert.deepEqual([...faixas].sort(), [1, 2, 3], 'poucas, algumas e muitas pedras úteis aparecem')
  // 1567p45777s1333z do banco (20261201-04): 1p, 3s, 6s e 1z, 14 no total.
  const banco = ukeireDaMao(contarPedras(parseMao('1567p45777s1333z')))
  assert.deepEqual(banco, { pedras: ['1p', '3s', '6s', '1z'], total: 14 })
  const pergunta = perguntaDaMao('ukeire', { mao: '1567p45777s1333z' })
  assert.equal(acertou(pergunta, ['6s', '1z', '1p', '3s']), true)
  assert.equal(acertou(pergunta, ['1p', '3s', '6s']), false, 'faltou uma')
})

teste('descarte: melhor, aceitável e errada pelo shanten e pelas pedras úteis (regra do banco)', () => {
  // 20261201-05 e -06 do banco: o motor.py dá 4z (33 pedras) e 5z (37 pedras).
  const banco = opcoesDeDescarte(contarPedras(parseMao('333678m23p23445s4z')))
  assert.deepEqual(banco[0], { pedra: '4z', shanten: 1, total: 33 })
  assert.deepEqual(banco[1], { pedra: '4s', shanten: 1, total: 17 })
  assert.deepEqual(opcoesDeDescarte(contarPedras(parseMao('11m5p3334788889s5z')))[0], { pedra: '5z', shanten: 1, total: 37 })
  const aleatorio = comSemente(18)
  const notas = new Set<number>()
  for (let vez = 0; vez < 120; vez++) {
    for (const pergunta of [gerarDescarte(aleatorio), gerarDescarteIishanten(aleatorio)]) {
      pedrasValidas(pergunta.mao, 14)
      const contagem = contarPedras(parseMao(pergunta.mao))
      const opcoes = opcoesDeDescarte(contagem)
      const { melhores, aceitaveis } = classificarDescartes(opcoes)
      assert.deepEqual(pergunta.resposta, melhores)
      assert.deepEqual(pergunta.aceitaveis, aceitaveis)
      const [melhor] = opcoes
      for (const pedra of aceitaveis) {
        const opcao = opcoes.find((outra) => outra.pedra === pedra)!
        assert.equal(opcao.shanten, melhor.shanten)
        assert.ok(melhor.total - opcao.total >= 1 && melhor.total - opcao.total <= 2)
      }
      if (pergunta.tipo === 'descarteIishanten') {
        assert.equal(melhor.shanten, 1)
        assert.ok(opcoes.filter(({ shanten }) => shanten === 1).length >= 3)
      } else assert.ok(melhor.shanten >= 1 && melhor.shanten <= 2)
      for (const { pedra } of opcoes) notas.add(notaDaResposta(pergunta, pedra))
    }
  }
  assert.deepEqual([...notas].sort(), [0, 0.5, 1], 'aparecem melhores, aceitáveis e erradas')
})

teste('esperas: só o conjunto exato está certo, em qualquer ordem', () => {
  const pergunta = { tipo: 'esperas', dificuldade: 1, mao: '11123m456p789s55z', resposta: ['1m', '4m', '5z'] } as const
  const correta = { ...pergunta, resposta: [...pergunta.resposta] }
  assert.equal(acertou(correta, ['5z', '1m', '4m']), true)
  assert.equal(acertou(correta, ['1m', '4m']), false, 'faltou uma')
  assert.equal(acertou(correta, ['1m', '4m', '5z', '7m']), false, 'marcou uma a mais')
  assert.equal(acertou(correta, 0), false)
  assert.equal(mesmoConjunto(['1m', '1m'], ['1m']), true)
  // 1112345678999p: as 9 esperas do motor.py.
  assert.equal(pedrasQueCompletam(contarPedras(parseMao('1112345678999p')), 0).length, 9)
})

teste('esperas: dificuldade pela quantidade e pelo naipe mais cheio', () => {
  assert.equal(dificuldadeDasEsperas(1, contarPedras(parseMao('123m456p789s1155z'))), 1)
  assert.equal(dificuldadeDasEsperas(2, contarPedras(parseMao('123m456p789s1155z'))), 1)
  assert.equal(dificuldadeDasEsperas(2, contarPedras(parseMao('123456m789s11z'))), 2)
  assert.equal(dificuldadeDasEsperas(2, contarPedras(parseMao('12345678m11z'))), 3)
  assert.equal(dificuldadeDasEsperas(3, contarPedras(parseMao('123m456p789s1155z'))), 3)
})

teste('esperas: forma da espera na correção', () => {
  assert.equal(formaDaEspera('234567m234p88s45s'), 'ryanmen')
  assert.equal(formaDaEspera('234567m234p88s46s'), 'kanchan')
  assert.equal(formaDaEspera('11123m456p789s55z'), 'multipla')
  assert.equal(formaDaEspera('123m456p789s1235z'), null)
})

teste('XP: 2 × dificuldade por acerto, uma vez só, até 150 por dia', () => {
  const hoje = '2026-12-03'
  let perfil = criarPerfil('Teste', new Date(2026, 11, 3))
  const evento = eventoDoAcerto('s1', 1, 3)
  assert.equal(evento.xp, 6)
  perfil = aplicarEventoXp(perfil, evento, hoje).perfil
  assert.equal(perfil.xp, 6)
  assert.equal(aplicarEventoXp(perfil, evento, hoje).ganho, 0, 'o mesmo acerto não conta duas vezes')
  for (let numero = 2; numero <= 40; numero++) perfil = aplicarEventoXp(perfil, eventoDoAcerto('s1', numero, 3), hoje).perfil
  assert.equal(perfil.xp, 150, 'o limite do dia vale para todos os modos')
  assert.equal(aplicarEventoXp(perfil, eventoDoAcerto('s2', 1, 1), '2026-12-04').ganho, 2, 'no dia seguinte volta a contar')
})

teste('XP: o descarte aceitável vale metade (meio acerto)', () => {
  assert.equal(eventoDoAcerto('s1', 1, 3, 0.5).xp, 3)
  assert.equal(eventoDoAcerto('s1', 1, 1, 0.5).xp, 1)
})

teste('XP: +10 a cada 10 acertos seguidos, fora do limite dos acertos', () => {
  const hoje = '2026-12-03'
  let perfil = criarPerfil('Teste', new Date(2026, 11, 3))
  perfil = { ...perfil, xpDoDia: { data: hoje, porFonte: { [FONTES_XP.treinoAcerto.id]: 150 } } }
  const primeiro = aplicarEventoXp(perfil, eventoDaSequencia('s1', 10), hoje)
  assert.equal(primeiro.ganho, 10)
  assert.equal(aplicarEventoXp(primeiro.perfil, eventoDaSequencia('s1', 10), hoje).ganho, 0, 'a mesma sequência não conta duas vezes')
  assert.equal(aplicarEventoXp(primeiro.perfil, eventoDaSequencia('s1', 20), hoje).ganho, 10)
})

teste('modos: 7 e só os prontos abrem o treino', () => {
  assert.equal(MODOS_TREINO.length, 7)
  assert.deepEqual(
    MODOS_TREINO.filter(({ disponivel }) => disponivel).map(({ id }) => id),
    ['shanten', 'esperas', 'ukeire', 'descarte', 'descarteIishanten'],
  )
})

console.log(`\n${testes} testes do Treino passaram.`)
