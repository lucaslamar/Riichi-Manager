import { calcularHanFu, type ConfiguracaoCalculo } from '@/compartilhado/mahjong/pontuacao'
import { calcularEsperasPossiveis } from '@/dominios/calculadora-mao/logica/esperas'
import type { Mao } from '@/dominios/calculadora-mao/logica/tipos'
import { contar } from '../logica'
import { shantenChiitoitsu, shantenPadrao } from '../logica/shanten'
import type { OpcaoDescarte } from '../logica/tipos'

export type MotivoRiichi =
  | 'valiosa'
  | 'chiitoitsu-dora'
  | 'chiitoitsu'
  | 'espera-morta'
  | 'boa-espera'
  | 'tem-han'
  | 'oya'
  | 'espera-viva'
  | 'voltar-1-shanten'

export interface ConselhoRiichi {
  riichi: boolean
  motivo: MotivoRiichi
}

const base = (pedra: string) => pedra.replace(/^0/, '5')

/**
 * Riichi Book 1, cap. 5: no tenpai de mão fechada, declarar riichi ou ficar em
 * dama. Usa só o que a calculadora sabe (sem turno, placar ou leitura da mesa).
 * Ordem: mão já valiosa (dama), Chiitoitsu (riichi), sem yaku (riichi com dora,
 * espera boa, oya ou 3+ pedras vivas, senão voltar a 1-shanten), espera com 1 ou
 * 2 pedras vivas e yaku (dama) e, por fim, riichi pela espera boa ou pelo han.
 */
export function conselhoRiichi(mao: Mao, opcao: OpcaoDescarte | undefined, configuracao: ConfiguracaoCalculo, doras: string[]): ConselhoRiichi | null {
  const aberta = mao.melds.some((meld) => meld.tipo !== 'kanFechado')
  // Mão completa não tem opção de descarte.
  if (!opcao || aberta || opcao.shanten !== 0 || !opcao.espera) return null

  const indice = mao.pedras.indexOf(opcao.pedra)
  const pedras = mao.pedras.filter((_, posicao) => posicao !== indice)
  const candidata: Mao = { ...mao, pedras, indiceAgari: -1, agariMeld: null, agari: 'ron', riichi: null }
  const esperas = calcularEsperasPossiveis(candidata, configuracao, 13)
  if (esperas.length === 0) return null

  const oya = mao.ventoAssento === '1'
  const ron = (han: number, fu: number) => {
    const pontos = calcularHanFu(han, fu, configuracao)
    return oya ? pontos.ronOya : pontos.ronKo
  }
  const comYaku = esperas.every((espera) => !espera.semYaku)
  // O han das esperas já traz o aka, mas não a dora dos indicadores.
  const ehDora = (pedra: string) => doras.some((dora) => base(dora) === base(pedra))
  const dorasFixas = pedras.filter(ehDora).length
  const valorMinimo = Math.min(
    ...esperas.map((espera) =>
      espera.yakuman ? Number.POSITIVE_INFINITY : ron(espera.han + dorasFixas + (ehDora(espera.pedra) ? 1 : 0), espera.fu),
    ),
  )
  const limiteValiosa = configuracao.akadora ? 7700 : 5200
  if (comYaku && valorMinimo >= limiteValiosa) return { riichi: false, motivo: 'valiosa' }

  const contagem = contar(pedras)
  // Chiitoitsu: riichi, a não ser que já valha mangan (caiu em "valiosa").
  if (shantenChiitoitsu(contagem) === 0 && shantenPadrao(contagem, mao.melds.length) > 0) {
    const esperaNoDora = doras.some((dora) => opcao.espera?.pedras.includes(base(dora)))
    return { riichi: true, motivo: esperaNoDora ? 'chiitoitsu-dora' : 'chiitoitsu' }
  }

  const vivas = opcao.totalUkeire
  const boaEspera = opcao.espera.pedras.length >= 2 && vivas > 4
  const dorasNaMao = pedras.filter((pedra) => pedra[0] === '0' || doras.some((dora) => base(dora) === base(pedra))).length
  if (!comYaku) {
    if (dorasNaMao > 0) return { riichi: true, motivo: 'tem-han' }
    if (boaEspera || oya || vivas >= 3) return { riichi: true, motivo: boaEspera ? 'boa-espera' : oya ? 'oya' : 'espera-viva' }
    return { riichi: false, motivo: 'voltar-1-shanten' }
  }
  if (!boaEspera && vivas <= 2) return { riichi: false, motivo: 'espera-morta' }
  if (boaEspera) return { riichi: true, motivo: 'boa-espera' }
  return { riichi: true, motivo: 'tem-han' }
}
