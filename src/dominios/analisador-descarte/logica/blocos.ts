import { codigoPedra, contar, TOTAL_TIPOS } from './pedras'
import type { Pedra } from './tipos'

export type TipoBloco = 'trinca' | 'sequencia' | 'par' | 'ryanmen' | 'penchan' | 'kanchan' | 'solta'

export interface Bloco {
  tipo: TipoBloco
  pedras: Pedra[]
}

interface Divisao {
  blocos: Bloco[]
  shanten: number
  soltas: number
  completos: number
}

const COMPLETO: TipoBloco[] = ['trinca', 'sequencia']
const INCOMPLETO: TipoBloco[] = ['ryanmen', 'penchan', 'kanchan']

/** Shanten da divisão: cada grupo pronto vale 2, cada incompleto ou par extra 1, e um par vira a cabeça. */
function avaliar(blocos: Bloco[], melds: number): Omit<Divisao, 'blocos'> {
  const completos = blocos.filter((bloco) => COMPLETO.includes(bloco.tipo)).length + melds
  const pares = blocos.filter((bloco) => bloco.tipo === 'par').length
  const incompletos = blocos.filter((bloco) => INCOMPLETO.includes(bloco.tipo)).length
  const cabeca = pares > 0 ? 1 : 0
  const parciais = Math.min(incompletos + pares - cabeca, Math.max(0, 4 - completos))
  return {
    shanten: 8 - 2 * completos - parciais - cabeca,
    soltas: blocos.filter((bloco) => bloco.tipo === 'solta').length,
    completos,
  }
}

function melhor(a: Divisao, b: Divisao): Divisao {
  if (a.shanten !== b.shanten) return a.shanten < b.shanten ? a : b
  if (a.completos !== b.completos) return a.completos > b.completos ? a : b
  return a.soltas <= b.soltas ? a : b
}

/**
 * Método dos cinco blocos (Riichi Book 1, cap. 2): divide a parte fechada da
 * mão em grupos prontos, pares, incompletos (ryanmen, penchan, kanchan) e
 * pedras soltas, escolhendo a divisão de menor shanten (no empate, com mais
 * grupos prontos e menos soltas). O aka volta para o lugar do 5 comum.
 */
export function dividirEmBlocos(mao: Pedra[], melds = 0): Bloco[] {
  const resto = contar(mao)
  let resultado: Divisao | null = null
  const atual: Bloco[] = []

  const tirar = (tipo: TipoBloco, indices: number[]) => {
    for (const indice of indices) resto[indice]--
    atual.push({ tipo, pedras: indices.map(codigoPedra) })
  }
  const devolver = (indices: number[]) => {
    for (const indice of indices) resto[indice]++
    atual.pop()
  }
  const tentar = (tipo: TipoBloco, indices: number[], proximo: number) => {
    const precisa = new Map<number, number>()
    for (const indice of indices) precisa.set(indice, (precisa.get(indice) ?? 0) + 1)
    for (const [indice, quantidade] of precisa) if (resto[indice] < quantidade) return
    tirar(tipo, indices)
    percorrer(proximo)
    devolver(indices)
  }

  function percorrer(inicio: number) {
    let indice = inicio
    while (indice < TOTAL_TIPOS && resto[indice] === 0) indice++
    if (indice >= TOTAL_TIPOS) {
      const divisao = { blocos: [...atual], ...avaliar(atual, melds) }
      resultado = resultado ? melhor(resultado, divisao) : divisao
      return
    }
    const numero = indice % 9
    const numerada = indice < 27
    if (resto[indice] >= 3) tentar('trinca', [indice, indice, indice], indice)
    if (numerada && numero <= 6) tentar('sequencia', [indice, indice + 1, indice + 2], indice)
    if (resto[indice] >= 2) tentar('par', [indice, indice], indice)
    if (numerada && numero <= 7 && resto[indice + 1] > 0) {
      tentar(numero === 0 || numero === 7 ? 'penchan' : 'ryanmen', [indice, indice + 1], indice)
    }
    if (numerada && numero <= 6 && resto[indice + 2] > 0) tentar('kanchan', [indice, indice + 2], indice)
    tentar('solta', [indice], indice)
  }

  percorrer(0)
  const blocos = (resultado as Divisao | null)?.blocos ?? []

  // Devolve o aka: troca um 5 comum pelo 0 do mesmo naipe.
  const akas = mao.filter((pedra) => pedra[0] === '0')
  for (const aka of akas) {
    const comum = `5${aka[1]}`
    const bloco = blocos.find((candidato) => candidato.pedras.includes(comum))
    if (bloco) bloco.pedras[bloco.pedras.indexOf(comum)] = aka
  }
  return blocos
}
