/**
 * Validador de grades do All Leste: confere qualquer grade gerada em todos os tamanhos
 * de 8 a 172 (múltiplos de 4), as grades prontas e a construção sem repetição.
 *
 * Uso: npm run test:grades
 */
import assert from 'node:assert/strict'
import { gradeSemRepeticao } from '../src/compartilhado/sorteio/buscaLocal'
import { minimoDeRepetidas } from '../src/compartilhado/sorteio/minimos'
import { gerarRodizio } from '../src/dominios/torneio/logica/formatos/rodizio/rodizio'
import { gradePronta } from '../src/dominios/torneio/logica/formatos/rodizio/gradesProntas'
import type { RodadaTorneio } from '../src/dominios/torneio/logica/tipos'

interface Relatorio {
  repetidos: number
  maxVezesMesmaDupla: number
  mesaFisicaRepetida: number
  semEncontroNemIndireto: number
}

/** Falha se a grade quebrar as regras. Devolve o que serve para comparar grades. */
export function validarGrade(rodadas: readonly (readonly (readonly string[])[])[], jogadores: readonly string[]): Relatorio {
  const n = jogadores.length
  const ventos = new Map(jogadores.map((id) => [id, [0, 0, 0, 0]]))
  const mesas = new Map(jogadores.map((id) => [id, new Set<number>()]))
  const pares = new Map<string, number>()
  let mesaFisicaRepetida = 0
  rodadas.forEach((rodada, indice) => {
    const sentados = rodada.flat()
    assert.equal(sentados.length, n, `rodada ${indice + 1}: todos sentam`)
    assert.equal(new Set(sentados).size, n, `rodada ${indice + 1}: ninguém duas vezes`)
    rodada.forEach((mesa, numero) => {
      assert.equal(mesa.length, 4, 'mesa de 4')
      mesa.forEach((id, vento) => {
        ventos.get(id)![vento]++
        if (mesas.get(id)!.has(numero)) mesaFisicaRepetida++
        mesas.get(id)!.add(numero)
      })
      for (let a = 0; a < 4; a++)
        for (let b = a + 1; b < 4; b++) {
          const chave = [mesa[a], mesa[b]].sort().join('|')
          pares.set(chave, (pares.get(chave) ?? 0) + 1)
        }
    })
  })
  for (const [id, vezes] of ventos) {
    assert.deepEqual(vezes, [1, 1, 1, 1], `${id}: uma vez em cada vento`)
  }
  const adversarios = new Map(jogadores.map((id) => [id, new Set<string>()]))
  for (const chave of pares.keys()) {
    const [a, b] = chave.split('|')
    adversarios.get(a)!.add(b)
    adversarios.get(b)!.add(a)
  }
  let semEncontroNemIndireto = 0
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      const [x, y] = [jogadores[a], jogadores[b]]
      if (adversarios.get(x)!.has(y)) continue
      if (![...adversarios.get(x)!].some((comum) => adversarios.get(y)!.has(comum))) semEncontroNemIndireto++
    }
  return {
    repetidos: [...pares.values()].reduce((soma, vezes) => soma + vezes - 1, 0),
    maxVezesMesmaDupla: Math.max(...pares.values()),
    mesaFisicaRepetida,
    semEncontroNemIndireto,
  }
}

const ids = (n: number) => Array.from({ length: n }, (_, indice) => `j${indice + 1}`)
const comoGrade = (rodadas: readonly RodadaTorneio[]) => rodadas.map((rodada) => rodada.mesas.map((mesa) => mesa.assentos))

let maiorTempo = { n: 0, ms: 0 }
for (let n = 8; n <= 172; n += 4) {
  const jogadores = ids(n)
  const inicio = performance.now()
  const { rodadas } = gerarRodizio(jogadores, 4, '')
  const ms = performance.now() - inicio
  if (ms > maiorTempo.ms) maiorTempo = { n, ms }
  const { repetidos, maxVezesMesmaDupla } = validarGrade(comoGrade(rodadas), jogadores)
  assert.equal(repetidos, minimoDeRepetidas(n, 4, 4) ?? 0, `${n} jogadores: duplas repetidas no mínimo`)
  assert.ok(maxVezesMesmaDupla <= 2, `${n} jogadores: ninguém junto 3 vezes`)
}
// Prazo de 150 ms por sorteio no aparelho, com folga para o computador dos testes.
assert.ok(maiorTempo.ms < 400, `All Leste demorou ${maiorTempo.ms.toFixed(0)} ms com ${maiorTempo.n}`)
console.log(`All Leste de 8 a 172 jogadores: grades válidas, mais lento ${maiorTempo.ms.toFixed(0)} ms (${maiorTempo.n})`)

for (const n of [8, 12, 16, 24]) {
  const jogadores = ids(n)
  const primeira = gradePronta(jogadores, 4)!
  const { repetidos } = validarGrade(primeira, jogadores)
  assert.equal(repetidos, minimoDeRepetidas(n, 4, 4) ?? 0, `grade pronta de ${n}`)
  const outra = gradePronta(jogadores, 4)!
  assert.notDeepEqual(outra, primeira, `grade pronta de ${n} sai diferente a cada sorteio`)
}
assert.equal(gradePronta(ids(20), 4), null, 'sem grade pronta de 20')
assert.equal(gradePronta(ids(12), 3), null, 'só para 4 rodadas')
console.log('Grades prontas: ok')

for (const k of [5, 7, 11, 13, 17, 19, 23, 25, 29, 31, 35, 37, 41, 43]) {
  const n = k * 4
  const jogadores = ids(n)
  const lugares = gradeSemRepeticao(
    jogadores.map((_, indice) => indice % 4),
    jogadores.map((_, indice) => Math.floor(indice / 4)),
    4,
  )!
  const grade = lugares.map((lugar) =>
    Array.from({ length: k }, (_, mesa) => Array.from(lugar.slice(mesa * 4, mesa * 4 + 4), (indice) => jogadores[indice])),
  )
  assert.equal(validarGrade(grade, jogadores).repetidos, 0, `construção com ${k} mesas`)
}
for (const k of [2, 3, 4, 6, 8, 9, 10, 12]) {
  assert.equal(gradeSemRepeticao(Array(k * 4).fill(0), Array(k * 4).fill(0), 4), null, `sem construção com ${k} mesas`)
}
console.log('Construção sem repetição: ok')
