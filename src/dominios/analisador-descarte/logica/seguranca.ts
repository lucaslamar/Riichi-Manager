import { indicePedra } from './pedras'
import type { Pedra } from './tipos'

/**
 * Ranque de segurança do Riichi Book 1, cap. 6 (tabela 6.4), da mais segura
 * para a mais perigosa. O número serve para comparar (maior = mais segura).
 */
export const RANQUES = ['D', 'DD', 'DDD', 'C', 'CC', 'B', 'BB-', 'BB+', 'BBB', 'A', 'A+', 'AA-', 'AA', 'AAA', '100%'] as const
export type Ranque = (typeof RANQUES)[number]

export type MotivoSeguranca =
  | 'genbutsu'
  | 'honra'
  | 'terminal-suji'
  | 'sem-chance'
  | 'suji'
  | 'uma-chance'
  | 'terminal'
  | 'nao-suji'

export interface Seguranca {
  ranque: Ranque
  nivel: number
  motivo: MotivoSeguranca
}

function seguranca(ranque: Ranque, motivo: MotivoSeguranca): Seguranca {
  return { ranque, nivel: RANQUES.indexOf(ranque), motivo }
}

/** Nível mínimo para seguir jogando contra riichi (cap. 6.3): C em 1-shanten, B em 2-shanten ou pior. */
export function nivelMinimoContraRiichi(shanten: number): number {
  if (shanten <= 0) return 0
  return RANQUES.indexOf(shanten === 1 ? 'C' : 'B')
}

/**
 * Segurança de uma pedra contra um oponente.
 * - `genbutsu`: índices das pedras que ele descartou.
 * - `foraDaMao`: quantas cópias de cada pedra estão visíveis fora da sua mão
 *   (descartes, melds, indicadores), para "4ª honra" e terminal suji.
 * - `visiveis`: quantas cópias estão visíveis contando a sua mão, para o kabe.
 * Uma espera ryanmen n–(n+3) cai pelo suji (a outra ponta é genbutsu) ou pelo
 * kabe (as 4 cópias de uma das pedras do meio visíveis; 3 cópias = uma chance).
 */
export function segurancaContra(pedra: Pedra, genbutsu: Set<number>, foraDaMao: number[], visiveis: number[]): Seguranca {
  const indice = indicePedra(pedra)
  if (genbutsu.has(indice)) return seguranca('100%', 'genbutsu')

  const copias = foraDaMao[indice]
  if (indice >= 27) {
    const ranques: Ranque[] = ['B', 'A', 'AA', 'AAA']
    return seguranca(ranques[Math.min(copias, 3)], 'honra')
  }

  const inicio = indice - (indice % 9)
  const numero = (indice % 9) + 1
  // Esperas ryanmen que vencem com esta pedra, como [ponta baixa, ponta alta].
  const esperas: [number, number][] = []
  if (numero - 3 >= 1) esperas.push([numero - 3, numero])
  if (numero + 3 <= 9) esperas.push([numero, numero + 3])

  let porKabe = false
  let porUmaChance = false
  const todasNegadas = esperas.every(([baixa, alta]) => {
    const outra = baixa === numero ? alta : baixa
    if (genbutsu.has(inicio + outra - 1)) return true
    const meio = [inicio + baixa, inicio + baixa + 1]
    if (meio.some((pedraDoMeio) => visiveis[pedraDoMeio] >= 4)) {
      porKabe = true
      return true
    }
    if (meio.some((pedraDoMeio) => visiveis[pedraDoMeio] >= 3)) {
      porUmaChance = true
      return true
    }
    return false
  })

  const terminal = numero === 1 || numero === 9
  if (todasNegadas) {
    if (porUmaChance) return seguranca('BB-', 'uma-chance')
    if (porKabe) return seguranca('BBB', 'sem-chance')
    if (terminal) {
      const ranques: Ranque[] = ['A+', 'AA-', 'AA', 'AAA']
      return seguranca(ranques[Math.min(copias, 3)], 'terminal-suji')
    }
    if (numero >= 4 && numero <= 6) return seguranca('BBB', 'suji')
    return seguranca(numero === 2 || numero === 8 ? 'BB+' : 'BB-', 'suji')
  }
  if (terminal) return seguranca('CC', 'terminal')
  if (numero === 2 || numero === 8) return seguranca('DDD', 'nao-suji')
  if (numero === 3 || numero === 7) return seguranca('DD', 'nao-suji')
  return seguranca('D', 'nao-suji')
}
