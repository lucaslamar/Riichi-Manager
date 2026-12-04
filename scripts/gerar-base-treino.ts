/**
 * Gera a base do Treino: 100 mãos por modo, prontas no app para a primeira
 * pergunta sair na hora. Cada mão sorteia o próprio estilo (um naipe, dois ou
 * todos, com ou sem honras) e passa pelas pedras dos ajustes (todas, sem honras,
 * só man e pin, um naipe só), sem repetir mão. A resposta não fica na base: o app calcula
 * pelo motor do analisador.
 *
 * Uso: npm run gerar:base-treino
 */
import { writeFileSync } from 'node:fs'
import {
  gerarDescarte,
  gerarDescarteIishanten,
  gerarEsperas,
  gerarShanten,
  gerarUkeire,
  type Aleatorio,
} from '../src/dominios/centro-treinamento/logica/geradores'
import type { ModoComPerguntas } from '../src/dominios/centro-treinamento/logica/sessao'
import type { MaoBase, PedrasTreino } from '../src/dominios/centro-treinamento/logica/tipos'

const MAOS_POR_MODO = 100
const PEDRAS_EM_RODIZIO: PedrasTreino[] = ['todas', 'todas', 'semHonras', 'doisNaipes', 'umNaipe']

function comSemente(semente: number): Aleatorio {
  let estado = semente
  return () => {
    estado = (estado + 0x6d2b79f5) | 0
    let mistura = Math.imul(estado ^ (estado >>> 15), 1 | estado)
    mistura = (mistura + Math.imul(mistura ^ (mistura >>> 7), 61 | mistura)) ^ mistura
    return ((mistura ^ (mistura >>> 14)) >>> 0) / 4294967296
  }
}

const GERADORES = {
  shanten: gerarShanten,
  esperas: gerarEsperas,
  ukeire: gerarUkeire,
  descarte: gerarDescarte,
  descarteIishanten: gerarDescarteIishanten,
}

function baseDoModo(modo: ModoComPerguntas, aleatorio: Aleatorio): MaoBase[] {
  const base: MaoBase[] = []
  const maos = new Set<string>()
  while (base.length < MAOS_POR_MODO) {
    const pedras = PEDRAS_EM_RODIZIO[base.length % PEDRAS_EM_RODIZIO.length]
    const { mao } = GERADORES[modo](aleatorio, pedras)
    if (maos.has(mao)) continue
    maos.add(mao)
    base.push({ mao })
  }
  return base
}

const aleatorio = comSemente(20261203)
const base: Record<Exclude<ModoComPerguntas, 'yaku' | 'pontos'>, MaoBase[]> = {
  shanten: baseDoModo('shanten', aleatorio),
  esperas: baseDoModo('esperas', aleatorio),
  ukeire: baseDoModo('ukeire', aleatorio),
  descarte: baseDoModo('descarte', aleatorio),
  descarteIishanten: baseDoModo('descarteIishanten', aleatorio),
}
const destino = 'src/dominios/centro-treinamento/dados/base-treino.json'
const linhas = (lista: MaoBase[]) => lista.map((item) => `    ${JSON.stringify(item)}`).join(',\n')
const blocos = Object.entries(base).map(([modo, lista]) => `  "${modo}": [\n${linhas(lista)}\n  ]`)
writeFileSync(destino, `{\n${blocos.join(',\n')}\n}\n`)
console.log(`Base do Treino: ${Object.entries(base).map(([modo, lista]) => `${lista.length} de ${modo}`).join(', ')} em ${destino}.`)
