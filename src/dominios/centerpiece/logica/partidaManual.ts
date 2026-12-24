/**
 * Partida jogada fora do app e registrada depois só com o resultado: entra no
 * histórico e no ranking como qualquer outra, sem mãos.
 */
import type { RegrasSanma } from '@/compartilhado/mahjong/variante'
import { alterarConfig, type ConfigMesa } from './configMesa'
import { calcularResultado, criarPartida, type Cadeira, type Partida } from './partida'
import type { Penalidade } from './penalidades'
import type { UmaMesa } from './uma'

interface DadosPartidaManual {
  /** No Sanma, só os três primeiros contam. */
  jogadorIds: readonly [string, string, string, string?]
  nomes: readonly string[]
  pontos: readonly [number, number, number, number?]
  pontosPartida: number
  pontosRetorno: number
  uma: UmaMesa
  /** A lista segue Leste, Sul, Oeste e Norte: a partida conta nas estatísticas por vento. */
  ordemDosVentos?: boolean
  /** W.O.: quem saiu no meio. */
  saidas?: readonly Cadeira[]
  /** Chombo e penalidade do juiz. */
  penalidades?: readonly Penalidade[]
  /** Sticks que ficaram na mesa, fora dos pontos de cada um. */
  palitos?: number
  /** Mesa de 3: as regras ficam copiadas na partida, e o 4º lugar, vazio. */
  sanma?: { regras: RegrasSanma }
}

export function criarPartidaManual(
  id: string,
  base: ConfigMesa,
  dados: DadosPartidaManual,
  agora: string,
): Partida {
  const config = alterarConfig(base, {
    pontosPartida: dados.pontosPartida,
    pontosRetorno: dados.pontosRetorno,
    uma: dados.uma,
  })
  const [leste, sul, oeste, norte = ''] = dados.jogadorIds
  const partida = criarPartida(id, config, [leste, sul, oeste, norte], agora, dados.nomes, dados.sanma)
  const comPontos: Partida = {
    ...partida,
    placar: {
      ...partida.placar,
      palitos: dados.palitos ?? 0,
      pontos: {
        0: dados.pontos[0],
        1: dados.pontos[1],
        2: dados.pontos[2],
        3: dados.sanma ? 0 : (dados.pontos[3] ?? 0),
      },
    },
    status: 'finalizada',
    finalizadaEm: agora,
    registradaManual: true,
    ordemDosVentos: !!dados.ordemDosVentos,
    ...(dados.saidas?.length ? { saidas: [...dados.saidas] } : {}),
    ...(dados.penalidades?.length ? { penalidades: [...dados.penalidades] } : {}),
  }
  return { ...comPontos, resultado: calcularResultado(comPontos) }
}
