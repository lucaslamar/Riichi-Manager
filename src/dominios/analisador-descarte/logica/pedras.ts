import type { Pedra } from './tipos'

/** 0–8 Man, 9–17 Pin, 18–26 Sou, 27–33 honras. */
export const TOTAL_TIPOS = 34
const NAIPES = 'mpsz'

export function indicePedra(pedra: Pedra): number {
  const numero = pedra[0] === '0' ? 5 : Number(pedra[0])
  return NAIPES.indexOf(pedra[1]) * 9 + numero - 1
}

export function codigoPedra(indice: number): Pedra {
  return `${(indice % 9) + 1}${NAIPES[Math.floor(indice / 9)]}`
}

export function contar(pedras: Pedra[]): number[] {
  const contagem = new Array<number>(TOTAL_TIPOS).fill(0)
  for (const pedra of pedras) contagem[indicePedra(pedra)]++
  return contagem
}

export function ehHonra(indice: number): boolean {
  return indice >= 27
}

export function ehTerminalOuHonra(indice: number): boolean {
  return ehHonra(indice) || indice % 9 === 0 || indice % 9 === 8
}

/** Sanma: 2m a 8m não existem. */
export function existeNaVariante(indice: number, sanma = false): boolean {
  return !sanma || indice < 1 || indice > 7
}
