import { IMPOSSIVEL } from '../logica'
import type { Pedra } from '../logica/tipos'

type Traduzir = (chave: string, valores?: Record<string, string | number>) => string

/** "Tenpai", "1-shanten", "1-shanten perfeito", "impossível". */
export function rotuloShanten(traduzir: Traduzir, shanten: number, perfeito = false): string {
  if (shanten >= IMPOSSIVEL) return traduzir('discardAnalyzer.impossible')
  if (shanten <= 0) return traduzir('discardAnalyzer.tenpai')
  return traduzir(perfeito ? 'discardAnalyzer.perfectShanten' : 'discardAnalyzer.shanten', { n: shanten })
}

const TODAS: Pedra[] = ['m', 'p', 's']
  .flatMap((naipe) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((numero) => `${numero}${naipe}`))
  .concat([1, 2, 3, 4, 5, 6, 7].map((numero) => `${numero}z`))

/** Pedras do teclado do analisador (sem 2m a 8m no sanma). */
export function tecladoDePedras(sanma: boolean): Pedra[] {
  return sanma ? TODAS.filter((pedra) => !/^[2-8]m$/.test(pedra)) : TODAS
}
