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
  formaMaisProxima,
  gerarEsperas,
  gerarShanten,
  maoCompleta,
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
  pedrasUteis,
  perguntaDaMao,
  proximaPergunta,
  servePara,
  type ModoComPerguntas,
} from '../src/dominios/centro-treinamento/logica/sessao'
import { MODOS_TREINO } from '../src/dominios/centro-treinamento/logica/modos'
import {
  DIFICULDADES,
  PEDRAS_TREINO,
  type Dificuldade,
  type MaoBase,
} from '../src/dominios/centro-treinamento/logica/tipos'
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
  for (const dificuldade of DIFICULDADES) {
    for (let vez = 0; vez < 200; vez++) {
      const contagem = maoCompleta(aleatorio, dificuldade)
      pedrasValidas(contagemEmMpsz(contagem), 14)
      assert.equal(shantenContagem(contagem, 0), -1)
    }
  }
})

teste('notação compacta volta igual pelo parseMao', () => {
  const contagem = contarPedras(parseMao('77888m12334s666z'))
  assert.equal(contagemEmMpsz(contagem), '77888m12334s666z')
})

teste('contar shanten: 13 pedras e shanten da dificuldade (0–1, 1–2, 2–3)', () => {
  const faixas: Record<Dificuldade, number[]> = { 1: [0, 1], 2: [1, 2], 3: [2, 3] }
  const aleatorio = comSemente(2)
  for (const dificuldade of DIFICULDADES) {
    for (let vez = 0; vez < 150; vez++) {
      const pergunta = gerarShanten(dificuldade, aleatorio)
      pedrasValidas(pergunta.mao, 13)
      const contagem = contarPedras(parseMao(pergunta.mao))
      assert.equal(pergunta.resposta, shantenContagem(contagem, 0))
      assert.ok(faixas[dificuldade].includes(pergunta.resposta))
      assert.equal(pergunta.dificuldade, dificuldade)
    }
  }
})

teste('mesma semente, mesmas perguntas', () => {
  assert.deepEqual(gerarShanten(2, comSemente(7)), gerarShanten(2, comSemente(7)))
})

teste('pedras dos ajustes: sem honras e só man e pin, nos dois modos e nas três dificuldades', () => {
  const aleatorio = comSemente(11)
  for (const pedras of PEDRAS_TREINO) {
    for (const dificuldade of DIFICULDADES) {
      for (let vez = 0; vez < 60; vez++) {
        for (const pergunta of [gerarShanten(dificuldade, aleatorio, pedras), gerarEsperas(dificuldade, aleatorio, pedras)]) {
          pedrasValidas(pergunta.mao, 13)
          const contagem = contarPedras(parseMao(pergunta.mao))
          assert.ok(cabeNasPedras(contagem, pedras), `${pergunta.mao} não cabe em ${pedras}`)
          if (pedras !== 'todas') assert.ok(!pergunta.mao.includes('z'), `${pergunta.mao} tem honra`)
          if (pedras === 'doisNaipes') assert.ok(!pergunta.mao.includes('s'), `${pergunta.mao} tem sou`)
        }
      }
    }
  }
})

teste('base: 100 mãos por modo, sem repetir, na dificuldade gravada e com todas as pedras dos ajustes', () => {
  const faixas: Record<Dificuldade, number[]> = { 1: [0, 1], 2: [1, 2], 3: [2, 3] }
  for (const modo of ['shanten', 'esperas'] as ModoComPerguntas[]) {
    const base = BASE[modo] as MaoBase[]
    assert.equal(base.length, 100)
    assert.equal(new Set(base.map(({ mao }) => mao)).size, 100, `${modo} repete mão`)
    for (const item of base) {
      pedrasValidas(item.mao, 13)
      const pergunta = perguntaDaMao(modo, item)
      const contagem = contarPedras(parseMao(item.mao))
      if (pergunta.tipo === 'shanten') assert.ok(faixas[item.dificuldade].includes(pergunta.resposta), item.mao)
      else assert.equal(dificuldadeDasEsperas(pergunta.resposta.length, contagem), item.dificuldade, item.mao)
    }
    for (const pedras of PEDRAS_TREINO) {
      for (const dificuldade of DIFICULDADES) {
        assert.ok(base.some((item) => servePara(item, { dificuldade, pedras })), `${modo} sem mão ${dificuldade}/${pedras}`)
      }
    }
  }
})

teste('próxima pergunta: mistura base e mãos novas, sem repetir as recentes, e só guarda a mão que não existia', () => {
  const aleatorio = comSemente(13)
  const ajustes = { dificuldade: 1 as Dificuldade, pedras: 'todas' as const }
  let salvas: MaoBase[] = []
  const recentes: string[] = []
  let daBase = 0
  for (let vez = 0; vez < 200; vez++) {
    const conhecidas = [...(BASE.shanten as MaoBase[]), ...salvas]
    const { pergunta, nova } = proximaPergunta('shanten', ajustes, conhecidas, new Set(recentes.slice(-50)), aleatorio)
    assert.ok(!recentes.slice(-50).includes(pergunta.mao), 'repetiu uma mão recente')
    assert.equal(pergunta.dificuldade, 1)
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
  for (let numero = 0; numero < LIMITE_MAOS_SALVAS + 20; numero++) salvas = guardarMao(salvas, { mao: `m${numero}`, dificuldade: 1 })
  assert.equal(salvas.length, LIMITE_MAOS_SALVAS)
  assert.equal(salvas[0].mao, 'm20')
  assert.equal(guardarMao(salvas, { mao: 'm30', dificuldade: 1 }).length, LIMITE_MAOS_SALVAS, 'a mesma mão não entra duas vezes')
})

teste('forma mais perto: padrão, Chiitoitsu e Kokushi (inclui no shanten)', () => {
  assert.equal(formaMaisProxima(contarPedras(parseMao('123m456p789s1123z'))), 'normal')
  assert.equal(formaMaisProxima(contarPedras(parseMao('1188m2299p3377s1z'))), 'chiitoitsu')
  assert.equal(formaMaisProxima(contarPedras(parseMao('19m19p19s1234567z'))), 'kokushi')
  assert.equal(shantenContagem(contarPedras(parseMao('19m19p19s1234567z')), 0), 0)
})

teste('correção do shanten e pedras úteis com quantas restam', () => {
  const pergunta = gerarShanten(1, comSemente(4))
  assert.equal(acertou(pergunta, pergunta.resposta), true)
  assert.equal(acertou(pergunta, pergunta.resposta + 1), false)
  // Tenpai na espera de 1m, 4m e 5z (motor.py): as pedras úteis são as esperas.
  const uteis = pedrasUteis('11123m456p789s55z')
  assert.deepEqual(uteis.map(({ pedra }) => pedra), ['1m', '4m', '5z'])
  assert.deepEqual(uteis.map(({ restantes }) => restantes), [1, 4, 2])
})

teste('esperas: 13 pedras em tenpai, de 1 a 9 esperas, na dificuldade pedida', () => {
  const aleatorio = comSemente(5)
  for (const dificuldade of DIFICULDADES) {
    for (let vez = 0; vez < 150; vez++) {
      const pergunta = gerarEsperas(dificuldade, aleatorio)
      pedrasValidas(pergunta.mao, 13)
      const contagem = contarPedras(parseMao(pergunta.mao))
      assert.equal(shantenContagem(contagem, 0), 0)
      const esperas = pedrasQueCompletam(contagem, 0)
      assert.deepEqual(pergunta.resposta, esperas.map(codigoPedra))
      assert.ok(esperas.length >= 1 && esperas.length <= 9)
      assert.equal(dificuldadeDasEsperas(esperas.length, contagem), dificuldade)
    }
  }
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
    ['shanten', 'esperas'],
  )
})

console.log(`\n${testes} testes do Treino passaram.`)
