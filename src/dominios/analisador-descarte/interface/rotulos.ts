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
