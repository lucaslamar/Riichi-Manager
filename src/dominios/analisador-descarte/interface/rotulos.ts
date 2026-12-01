import type { Pedra } from '../logica/tipos'
import { IMPOSSIVEL } from '../logica'

type Traduzir = (chave: string, valores?: Record<string, string | number>) => string

/** "Tenpai", "1-shanten", "1-shanten perfeito", "impossível". */
export function rotuloShanten(traduzir: Traduzir, shanten: number, perfeito = false): string {
  if (shanten >= IMPOSSIVEL) return traduzir('discardAnalyzer.impossible')
  if (shanten <= 0) return traduzir('discardAnalyzer.tenpai')
  return traduzir(perfeito ? 'discardAnalyzer.perfectShanten' : 'discardAnalyzer.shanten', { n: shanten })
}

/** Cor de todo botão aberto na folha: o rosa dos indicadores de dora. */
export const COR_ATIVA = 'var(--cor-destaque, #be185d)'

const NAIPES = ['m', 'p', 's', 'z'] as const

/** Mão em MPSZ agrupada por naipe (aka como 0), no formato que o tenhou aceita. */
export function maoEmMpsz(pedras: Pedra[]): string {
  return NAIPES.map((naipe) => {
    const numeros = pedras
      .filter((pedra) => pedra[1] === naipe)
      .map((pedra) => pedra[0])
      .sort((a, b) => (a === '0' ? 5 : Number(a)) - (b === '0' ? 5 : Number(b)))
    return numeros.length > 0 ? `${numeros.join('')}${naipe}` : ''
  }).join('')
}
