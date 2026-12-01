import { indicePedra } from './pedras'
import type { Pedra } from './tipos'

/**
 * Pedras isoladas: um número sem outra pedra do mesmo naipe a até duas casas, ou
 * uma honra sozinha. São as candidatas naturais a descarte numa mão longe do
 * tenpai. Volta um representante de cada tipo, na ordem da mão.
 */
export function pedrasIsoladas(mao: Pedra[]): Pedra[] {
  const indices = mao.map(indicePedra)
  const quantas = (indice: number) => indices.filter((outro) => outro === indice).length
  const vistas = new Set<number>()
  return mao.filter((pedra, posicao) => {
    const indice = indices[posicao]
    if (vistas.has(indice)) return false
    vistas.add(indice)
    if (quantas(indice) > 1) return false
    if (indice >= 27) return true
    const naipe = Math.floor(indice / 9)
    return !indices.some((outro) => outro !== indice && Math.floor(outro / 9) === naipe && Math.abs(outro - indice) <= 2)
  })
}
