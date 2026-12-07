import { parseMao } from '@/compartilhado/mahjong/notacao'
import { aleatorioComSemente, type Aleatorio } from '@/compartilhado/sorteio/semente'
import { indicePedra, TOTAL_TIPOS } from '@/dominios/analisador-descarte/logica/pedras'

/** Muro morto: 14 pedras guardadas, uma delas o indicador de dora. */
export const TAMANHO_MURO_MORTO = 14

export const VENTOS_RODADA = ['1z', '2z'] as const
export const VENTOS_ASSENTO = ['1z', '2z', '3z', '4z'] as const

/** A mesa de uma mão do Simulador: a mão inicial (13 ou 14), as compras em ordem e o contexto. */
export interface Mesa {
  /** Pedras de 0 a 33 (sem 5 vermelho). */
  mao: number[]
  /** O muro vivo, na ordem das compras. */
  muralha: number[]
  indicador: number
  ventoRodada: string
  ventoAssento: string
}

/** O contexto escolhido no início. `null` é sorteado. */
export interface ContextoEscolhido {
  ventoRodada: string | null
  ventoAssento: string | null
  indicador: string | null
}

export const CONTEXTO_SORTEADO: ContextoEscolhido = {
  ventoRodada: null,
  ventoAssento: null,
  indicador: null,
}

function embaralhar<T>(lista: readonly T[], aleatorio: Aleatorio): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

/** As 136 pedras, 4 de cada. */
const TODAS = Array.from({ length: TOTAL_TIPOS * 4 }, (_, posicao) => Math.floor(posicao / 4))

function tirarUma(pilha: number[], pedra: number): boolean {
  const posicao = pilha.indexOf(pedra)
  if (posicao < 0) return false
  pilha.splice(posicao, 1)
  return true
}

/**
 * Monta a mesa pela semente: o muro embaralhado sai sempre igual para a mesma
 * semente e a mesma mão. Sem mão dada, as 13 primeiras pedras do muro são a mão.
 * Devolve null quando o indicador escolhido não tem mais cópias.
 */
export function montarMesa(
  semente: string,
  maoDada: readonly number[] | null,
  contexto: ContextoEscolhido,
): Mesa | null {
  const aleatorio = aleatorioComSemente(semente)
  const restantes = [...TODAS]
  for (const pedra of maoDada ?? []) if (!tirarUma(restantes, pedra)) return null
  const pilha = embaralhar(restantes, aleatorio)
  const mao = maoDada ? [...maoDada] : pilha.splice(0, 13)
  let indicador: number
  if (contexto.indicador) {
    indicador = indicePedra(contexto.indicador)
    if (!tirarUma(pilha, indicador)) return null
  } else {
    indicador = pilha.shift() as number
  }
  pilha.splice(0, TAMANHO_MURO_MORTO - 1)
  const sortear = <T>(lista: readonly T[]) => lista[Math.floor(aleatorio() * lista.length)]
  return {
    mao: mao.sort((a, b) => a - b),
    muralha: pilha,
    indicador,
    ventoRodada: contexto.ventoRodada ?? sortear(VENTOS_RODADA),
    ventoAssento: contexto.ventoAssento ?? sortear(VENTOS_ASSENTO),
  }
}

export type ErroMao =
  | { erro: 'formato' }
  | { erro: 'quantidade'; n: number }
  | { erro: 'copias'; pedra: string }

/** Lê a mão digitada em MPSZ: 13 ou 14 pedras, no máximo 4 de cada. O 5 vermelho vira 5. */
export function lerMaoDigitada(texto: string): { pedras: number[] } | ErroMao {
  const limpo = texto.replace(/\s/g, '')
  if (!/^(\d+[mps]|[1-7]+z)+$/.test(limpo)) return { erro: 'formato' }
  const pedras = parseMao(limpo).map(indicePedra)
  if (pedras.length !== 13 && pedras.length !== 14) return { erro: 'quantidade', n: pedras.length }
  const contagem = new Array<number>(TOTAL_TIPOS).fill(0)
  for (const pedra of pedras) {
    contagem[pedra]++
    if (contagem[pedra] > 4)
      return { erro: 'copias', pedra: `${(pedra % 9) + 1}${'mpsz'[Math.floor(pedra / 9)]}` }
  }
  return { pedras }
}
