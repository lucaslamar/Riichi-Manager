import { contar, ehTerminalOuHonra, TOTAL_TIPOS } from './pedras'
import type { Pedra } from './tipos'

/** Grupos prontos, grupos quase prontos (taatsu) e par da cabeça (0 ou 1). */
type Blocos = [number, number, number]

const cacheNaipe = new Map<string, Blocos[]>()

/** Mantém só as combinações que não são piores que outra em tudo. */
function semDominadas(lista: Blocos[]): Blocos[] {
  return lista.filter(
    (a, i) =>
      !lista.some(
        (b, j) =>
          j !== i &&
          b[0] >= a[0] &&
          b[1] >= a[1] &&
          b[2] >= a[2] &&
          (b[0] > a[0] || b[1] > a[1] || b[2] > a[2] || j < i),
      ),
  )
}

/**
 * Todas as formas de dividir um naipe (9 contagens) ou as honras em blocos.
 * A primeira pedra que sobra decide o bloco, e o resto é o mesmo problema
 * menor: cada estado é resolvido uma vez só (cache por contagem).
 */
function decomporNaipe(contagem: number[], comSequencia: boolean): Blocos[] {
  const chave = (comSequencia ? 'n' : 'h') + contagem.join('')
  const guardado = cacheNaipe.get(chave)
  if (guardado) return guardado

  const i = contagem.findIndex((quantidade) => quantidade > 0)
  if (i < 0) {
    cacheNaipe.set(chave, [[0, 0, 0]])
    return [[0, 0, 0]]
  }
  const resultados: Blocos[] = []
  const somar = (tirar: number[], prontos: number, taatsu: number, cabeca: number) => {
    const resto = [...contagem]
    for (const posicao of tirar) resto[posicao]--
    for (const [restoProntos, restoTaatsu, restoCabeca] of decomporNaipe(resto, comSequencia)) {
      if (restoCabeca + cabeca > 1) continue
      resultados.push([restoProntos + prontos, restoTaatsu + taatsu, restoCabeca + cabeca])
    }
  }
  if (contagem[i] >= 3) somar([i, i, i], 1, 0, 0)
  if (comSequencia && i <= 6 && contagem[i + 1] > 0 && contagem[i + 2] > 0) somar([i, i + 1, i + 2], 1, 0, 0)
  if (contagem[i] >= 2) {
    somar([i, i], 0, 0, 1)
    somar([i, i], 0, 1, 0)
  }
  if (comSequencia && i <= 7 && contagem[i + 1] > 0) somar([i, i + 1], 0, 1, 0)
  if (comSequencia && i <= 6 && contagem[i + 2] > 0) somar([i, i + 2], 0, 1, 0)
  somar([i], 0, 0, 0)

  const unicos = [...new Map(resultados.map((b) => [b.join(), b])).values()]
  const finais = semDominadas(unicos)
  cacheNaipe.set(chave, finais)
  return finais
}

const cachePadrao = new Map<string, number>()

/** Forma padrão (4 grupos + par). Cada meld conta como um grupo pronto. */
export function shantenPadrao(contagem: number[], melds: number): number {
  const chave = melds + contagem.join('')
  const guardado = cachePadrao.get(chave)
  if (guardado !== undefined) return guardado
  if (cachePadrao.size > 200_000) cachePadrao.clear()
  const shanten = calcularPadrao(contagem, melds)
  cachePadrao.set(chave, shanten)
  return shanten
}

function calcularPadrao(contagem: number[], melds: number): number {
  let estados: Blocos[] = [[melds, 0, 0]]
  for (let naipe = 0; naipe < 4; naipe++) {
    const parte = contagem.slice(naipe * 9, naipe === 3 ? TOTAL_TIPOS : naipe * 9 + 9)
    const opcoes = decomporNaipe(parte, naipe < 3)
    const novos: Blocos[] = []
    for (const estado of estados) {
      for (const opcao of opcoes) {
        if (estado[2] + opcao[2] > 1) continue
        novos.push([estado[0] + opcao[0], estado[1] + opcao[1], estado[2] + opcao[2]])
      }
    }
    estados = semDominadas(novos)
  }
  let melhor = 8
  for (const [prontos, taatsu, cabeca] of estados) {
    const grupos = Math.min(prontos, 4)
    melhor = Math.min(melhor, 8 - 2 * grupos - Math.min(taatsu, 4 - grupos) - cabeca)
  }
  return melhor
}

export function shantenChiitoitsu(contagem: number[]): number {
  let pares = 0
  let tipos = 0
  for (const quantidade of contagem) {
    if (quantidade > 0) tipos++
    if (quantidade >= 2) pares++
  }
  return 6 - pares + Math.max(0, 7 - tipos)
}

export function shantenKokushi(contagem: number[]): number {
  let tipos = 0
  let temPar = false
  contagem.forEach((quantidade, i) => {
    if (!ehTerminalOuHonra(i) || quantidade === 0) return
    tipos++
    if (quantidade >= 2) temPar = true
  })
  return 13 - tipos - (temPar ? 1 : 0)
}

/** Menor shanten entre as três formas. Chiitoitsu e Kokushi só com a mão fechada. */
export function shantenContagem(contagem: number[], melds: number): number {
  const padrao = shantenPadrao(contagem, melds)
  if (melds > 0) return padrao
  return Math.min(padrao, shantenChiitoitsu(contagem), shantenKokushi(contagem))
}

export function calcularShanten(mao: Pedra[], meldsAbertos: number): number {
  return shantenContagem(contar(mao), meldsAbertos)
}
