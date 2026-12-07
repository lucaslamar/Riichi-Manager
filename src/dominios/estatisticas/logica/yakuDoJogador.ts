import { cadeirasDaPartida, type Partida } from '@/dominios/centerpiece/logica/partida'
import { ORDEM_PATAMAR, type Patamar } from '@/dominios/centerpiece/logica/resumoPartida'
import {
  resumirMaoRiichi,
  type ResumoMaoRiichi,
} from '@/dominios/gamificacao/logica/partidasConquistas'
import type { MaoMinha } from '@/dominios/perfil/logica/perfil'

/**
 * Como o jogador costuma vencer (pedido do usuário em 07/12/2026): os Yaku e os
 * patamares das mãos que ele venceu montadas na Calculadora, nas partidas
 * finalizadas e em "De quem é a mão?" (o perfil fantasma, ou o Perfil quando é você).
 */
export const YAKU_DO_JOGADOR = 5

export interface YakuDoJogador {
  /** Mãos com Yaku conhecidos (as montadas na Calculadora). */
  maos: number
  /** Os mais frequentes, com quantas mãos tiveram cada um. Ids de `YAKUS_CONQUISTA`. */
  frequentes: { yaku: string; vezes: number }[]
  manganOuMais: number
  hanemanOuMais: number
  yakuman: number
}

/** As mãos vencidas e montadas na Calculadora pelo jogador nas partidas finalizadas. */
function maosDasPartidas(partidas: readonly Partida[], jogadorId: string): ResumoMaoRiichi[] {
  return partidas
    .filter((partida) => partida.status === 'finalizada' && !partida.wo)
    .flatMap((partida) => {
      const cadeira = cadeirasDaPartida(partida).find(
        (opcao) => partida.assentos[opcao].jogadorId === jogadorId,
      )
      if (cadeira === undefined) return []
      return (partida.eventos ?? []).flatMap((evento) => {
        if (evento.tipo !== 'ron' && evento.tipo !== 'tsumo') return []
        const montada = evento.detalhe?.maosMontadas?.find(
          (mao) => mao.cadeira === cadeira,
        )?.montada
        return montada ? [resumirMaoRiichi(montada.mao, montada.resultado, montada.regras)] : []
      })
    })
}

const noMinimo = (patamar: string | undefined, piso: Patamar) =>
  ORDEM_PATAMAR.includes(patamar as Patamar) &&
  ORDEM_PATAMAR.indexOf(patamar as Patamar) >= ORDEM_PATAMAR.indexOf(piso)

/** null quando o jogador não tem nenhuma mão montada vencida. */
export function yakuDoJogador(
  partidas: readonly Partida[],
  jogadorId: string,
  avulsas: readonly MaoMinha[],
): YakuDoJogador | null {
  const maos: ResumoMaoRiichi[] = [
    ...maosDasPartidas(partidas, jogadorId),
    ...avulsas.filter((mao) => mao.modo === 'riichi'),
  ]
  if (maos.length === 0) return null
  const vezes = new Map<string, number>()
  for (const mao of maos) {
    for (const yaku of new Set(mao.yakus ?? [])) vezes.set(yaku, (vezes.get(yaku) ?? 0) + 1)
  }
  return {
    maos: maos.length,
    frequentes: [...vezes]
      .map(([yaku, quantas]) => ({ yaku, vezes: quantas }))
      .sort((um, outro) => outro.vezes - um.vezes)
      .slice(0, YAKU_DO_JOGADOR),
    manganOuMais: maos.filter((mao) => noMinimo(mao.patamar, 'mangan')).length,
    hanemanOuMais: maos.filter((mao) => noMinimo(mao.patamar, 'haneman')).length,
    yakuman: maos.filter((mao) => mao.patamar === 'yakuman').length,
  }
}
