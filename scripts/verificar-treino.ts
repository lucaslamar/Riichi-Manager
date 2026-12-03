/**
 * Testes do Treino (Aprender → Treino): geradores das perguntas, correção e XP.
 *
 * Uso: npm run test:treino
 */
import assert from 'node:assert/strict'
import { parseMao } from '../src/compartilhado/mahjong/notacao'
import { pedrasQueCompletam } from '../src/dominios/analisador-descarte/logica/esperas'
import { codigoPedra, contar as contarPedras } from '../src/dominios/analisador-descarte/logica/pedras'
import { shantenContagem } from '../src/dominios/analisador-descarte/logica/shanten'
import {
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
  eventoDaSessaoPerfeita,
  eventoDoAcerto,
  formaDaEspera,
  gerarSessao,
  mesmoConjunto,
  PERGUNTAS_POR_SESSAO,
  pedrasUteis,
} from '../src/dominios/centro-treinamento/logica/sessao'
import { MODOS_TREINO } from '../src/dominios/centro-treinamento/logica/modos'
import { DIFICULDADES, type Dificuldade } from '../src/dominios/centro-treinamento/logica/tipos'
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
  const primeira = gerarSessao('shanten', 2, comSemente(7))
  const segunda = gerarSessao('shanten', 2, comSemente(7))
  assert.deepEqual(primeira, segunda)
})

teste('sessão: 10 perguntas sem repetir mão', () => {
  const sessao = gerarSessao('shanten', 1, comSemente(3))
  assert.equal(sessao.length, PERGUNTAS_POR_SESSAO)
  assert.equal(new Set(sessao.map(({ mao }) => mao)).size, PERGUNTAS_POR_SESSAO)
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
  assert.equal(gerarSessao('esperas', 3, comSemente(9)).length, PERGUNTAS_POR_SESSAO)
})

teste('XP: 2 × dificuldade por acerto, uma vez só, até 150 por dia', () => {
  const hoje = '2026-12-03'
  let perfil = criarPerfil('Teste', new Date(2026, 11, 3))
  const evento = eventoDoAcerto('s1', 0, 3)
  assert.equal(evento.xp, 6)
  perfil = aplicarEventoXp(perfil, evento, hoje).perfil
  assert.equal(perfil.xp, 6)
  assert.equal(aplicarEventoXp(perfil, evento, hoje).ganho, 0, 'o mesmo acerto não conta duas vezes')
  for (let indice = 1; indice < 40; indice++) perfil = aplicarEventoXp(perfil, eventoDoAcerto('s1', indice, 3), hoje).perfil
  assert.equal(perfil.xp, 150, 'o limite do dia vale para todos os modos')
  assert.equal(aplicarEventoXp(perfil, eventoDoAcerto('s2', 0, 1), '2026-12-04').ganho, 2, 'no dia seguinte volta a contar')
})

teste('XP: +10 na sessão com 10 acertos, fora do limite dos acertos', () => {
  const hoje = '2026-12-03'
  let perfil = criarPerfil('Teste', new Date(2026, 11, 3))
  perfil = { ...perfil, xpDoDia: { data: hoje, porFonte: { [FONTES_XP.treinoAcerto.id]: 150 } } }
  const { ganho } = aplicarEventoXp(perfil, eventoDaSessaoPerfeita('s1'), hoje)
  assert.equal(ganho, 10)
})

teste('trilha: 7 modos e só os prontos abrem sessão', () => {
  assert.equal(MODOS_TREINO.length, 7)
  assert.deepEqual(
    MODOS_TREINO.filter(({ disponivel }) => disponivel).map(({ id }) => id),
    ['shanten', 'esperas'],
  )
  for (const { exemplo } of MODOS_TREINO) assert.ok(parseMao(exemplo).length > 0)
})

console.log(`\n${testes} testes do Treino passaram.`)
