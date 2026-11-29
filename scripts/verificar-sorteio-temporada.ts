/**
 * Brasileirão: o sorteio de cada encontro usa os anteriores só para desempatar.
 *
 * Uso: npm run test:sorteio-temporada
 */
import assert from 'node:assert/strict'
import type { RodadaDoSorteio } from '../src/compartilhado/sorteio/contagens'
import { sortearRodada } from '../src/compartilhado/sorteio/rodada'
import type { Partida } from '../src/dominios/centerpiece/logica/partida'
import { criarTemporada, historicoDaTemporada, novoEncontro } from '../src/dominios/torneio/logica/temporada'
import { criarRascunho } from '../src/dominios/torneio/logica/torneio'

const AGORA = new Date(2026, 10, 29)
const ids = Array.from({ length: 12 }, (_, indice) => `j${indice + 1}`)

function contarPares(rodadas: readonly RodadaDoSorteio[]) {
  const contagem = new Map<string, number>()
  for (const { mesas } of rodadas)
    for (const { assentos } of mesas)
      for (let a = 0; a < assentos.length; a++)
        for (let b = a + 1; b < assentos.length; b++) {
          const chave = [assentos[a], assentos[b]].sort().join('|')
          contagem.set(chave, (contagem.get(chave) ?? 0) + 1)
        }
  return contagem
}

/** Seis encontros de 4 rodadas: repetições por noite e a diferença entre as duplas na temporada. */
function simular(comHistorico: boolean) {
  const temporada: RodadaDoSorteio[] = []
  const repeticoesPorNoite: number[] = []
  for (let encontro = 0; encontro < 6; encontro++) {
    const noite: RodadaDoSorteio[] = []
    for (let rodada = 0; rodada < 4; rodada++) {
      noite.push({ mesas: sortearRodada(ids, noite, { comVentos: false, temporada: comHistorico ? temporada : [] }) })
    }
    repeticoesPorNoite.push([...contarPares(noite).values()].reduce((soma, vezes) => soma + vezes - 1, 0))
    temporada.push(...noite)
  }
  const contagem = contarPares(temporada)
  const todas = [...contagem.values(), ...Array((ids.length * (ids.length - 1)) / 2 - contagem.size).fill(0)]
  const media = todas.reduce((soma, vezes) => soma + vezes, 0) / todas.length
  const desvio = Math.sqrt(todas.reduce((soma, vezes) => soma + (vezes - media) ** 2, 0) / todas.length)
  return { repeticoesPorNoite, desvio }
}

// A noite continua no mínimo de 12 jogadores em 4 rodadas (18), com ou sem histórico.
const media = (comHistorico: boolean) => {
  let desvio = 0
  for (let vez = 0; vez < 3; vez++) {
    const resultado = simular(comHistorico)
    assert.ok(resultado.repeticoesPorNoite.every((repeticoes) => repeticoes === 18), 'a noite fica no mínimo')
    desvio += resultado.desvio / 3
  }
  return desvio
}
const sem = media(false)
const com = media(true)
assert.ok(com < sem * 0.7, `temporada mais equilibrada: desvio ${com.toFixed(2)} contra ${sem.toFixed(2)}`)
console.log(`12 jogadores, 6 encontros: diferença entre as duplas ${sem.toFixed(2)} → ${com.toFixed(2)}, noite sempre no mínimo`)

// Histórico: só os outros encontros do mesmo Brasileirão, só mesas jogadas e sem WO.
const temporada = criarTemporada({ id: 's', nome: 'S', inicio: '', fim: '', agora: AGORA.toISOString() })
const primeiro = novoEncontro(temporada, { id: 'e1', agora: AGORA, nome: 'E1' })
const hoje = novoEncontro(temporada, { id: 'e2', agora: AGORA, nome: 'E2' })
const outro = { ...criarRascunho({ id: 'x', agora: AGORA, nome: 'X' }) }
const partida = (torneioId: string, extra: Partial<Partida> = {}) =>
  ({
    status: 'finalizada',
    vinculoTorneio: { torneioId, rodada: 0, mesa: 0 },
    resultado: ['j1', 'j2', 'j3', 'j4'].map((jogadorId) => ({ jogadorId })),
    ...extra,
  }) as unknown as Partida
const historico = historicoDaTemporada(hoje, [primeiro, hoje, outro], [
  partida('e1'),
  partida('e1', { status: 'em_andamento' }),
  partida('e1', { wo: { ausentes: [3] } }),
  partida('e2'),
  partida('x'),
])
assert.equal(historico.length, 1, 'só a mesa jogada do encontro anterior')
assert.deepEqual(historico[0].mesas[0].assentos, ['j1', 'j2', 'j3', 'j4'])
assert.deepEqual(historicoDaTemporada(outro, [primeiro, outro], [partida('e1')]), [], 'fora do Brasileirão não há histórico')
console.log('Histórico da temporada: ok')
