/**
 * Gera a base do Treino: 100 mãos por modo, prontas no app para a primeira
 * pergunta sair na hora. Mistura as dificuldades e as pedras (todas, sem honras,
 * só man e pin), sem repetir mão. A resposta não fica na base: o app calcula
 * pelo motor do analisador.
 *
 * Uso: npm run gerar:base-treino
 */
import { writeFileSync } from 'node:fs'
import { gerarEsperas, gerarShanten, type Aleatorio } from '../src/dominios/centro-treinamento/logica/geradores'
import type { ModoComPerguntas } from '../src/dominios/centro-treinamento/logica/sessao'
import { DIFICULDADES, type MaoBase, type PedrasTreino } from '../src/dominios/centro-treinamento/logica/tipos'

const MAOS_POR_MODO = 100
const PEDRAS_EM_RODIZIO: PedrasTreino[] = ['todas', 'todas', 'semHonras', 'doisNaipes']

function comSemente(semente: number): Aleatorio {
  let estado = semente
  return () => {
    estado = (estado + 0x6d2b79f5) | 0
    let mistura = Math.imul(estado ^ (estado >>> 15), 1 | estado)
    mistura = (mistura + Math.imul(mistura ^ (mistura >>> 7), 61 | mistura)) ^ mistura
    return ((mistura ^ (mistura >>> 14)) >>> 0) / 4294967296
  }
}

const GERADORES = { shanten: gerarShanten, esperas: gerarEsperas }

function baseDoModo(modo: ModoComPerguntas, aleatorio: Aleatorio): MaoBase[] {
  const base: MaoBase[] = []
  const maos = new Set<string>()
  while (base.length < MAOS_POR_MODO) {
    const dificuldade = DIFICULDADES[base.length % DIFICULDADES.length]
    const pedras = PEDRAS_EM_RODIZIO[Math.floor(base.length / DIFICULDADES.length) % PEDRAS_EM_RODIZIO.length]
    const { mao } = GERADORES[modo](dificuldade, aleatorio, pedras)
    if (maos.has(mao)) continue
    maos.add(mao)
    base.push({ mao, dificuldade })
  }
  return base
}

const aleatorio = comSemente(20261203)
const base = { shanten: baseDoModo('shanten', aleatorio), esperas: baseDoModo('esperas', aleatorio) }
const destino = 'src/dominios/centro-treinamento/dados/base-treino.json'
const linhas = (lista: MaoBase[]) => lista.map((item) => `    ${JSON.stringify(item)}`).join(',\n')
writeFileSync(
  destino,
  `{\n  "shanten": [\n${linhas(base.shanten)}\n  ],\n  "esperas": [\n${linhas(base.esperas)}\n  ]\n}\n`,
)
console.log(`Base do Treino: ${base.shanten.length} de shanten e ${base.esperas.length} de esperas em ${destino}.`)
