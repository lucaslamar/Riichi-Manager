import { classificarEspera } from './esperas'
import { contar } from './pedras'
import { shantenContagem } from './shanten'
import { analisarUmShanten, doisShantenPerfeito, ukeireDe } from './ukeire'
import type { Espera, MeldAnalise, Pedra } from './tipos'

export interface EntradaTreze {
  /** Parte fechada da mão antes da compra (13 − 3 por meld). */
  mao: Pedra[]
  melds: MeldAnalise[]
  /** Tudo o que está visível fora da mão: melds, indicadores e descartes. */
  visiveis: Pedra[]
  sanma?: boolean
}

export interface ResultadoTreze {
  shanten: number
  perfeito: boolean
  /** Pedras que baixam o shanten (no tenpai, as que vencem) e quantas restam. */
  totalUkeire: number
  espera?: Espera
}

/**
 * Mão de 13 pedras, antes da compra: o shanten já está definido. Mostra o
 * estado (com o n-shanten perfeito), quantas pedras a mão aceita e, no tenpai,
 * a forma da espera. Sem descarte a recomendar.
 */
export function analisarTreze(entrada: EntradaTreze): ResultadoTreze {
  const contagem = contar(entrada.mao)
  const nMelds = entrada.melds.length
  const sanma = entrada.sanma ?? false
  const naMao = contar([...entrada.mao, ...entrada.melds.flatMap((meld) => meld.pedras)])
  const fora = contar(entrada.visiveis)
  const visiveis = naMao.map((quantidade, indice) => quantidade + fora[indice])
  const shanten = shantenContagem(contagem, nMelds)
  const contexto = { alvo: 'eficiencia' as const, melds: entrada.melds, pedrasValor: [] }
  const totalUkeire = ukeireDe(contagem, contexto, shanten, visiveis, sanma).reduce((soma, pedra) => soma + pedra.restantes, 0)
  const perfeito =
    shanten === 1
      ? analisarUmShanten(contagem, nMelds, visiveis, sanma).perfeito
      : shanten === 2 && doisShantenPerfeito(contagem, nMelds, sanma)
  const espera = shanten === 0 ? (classificarEspera(contagem, nMelds, sanma) ?? undefined) : undefined
  return { shanten, perfeito, totalUkeire, espera }
}
