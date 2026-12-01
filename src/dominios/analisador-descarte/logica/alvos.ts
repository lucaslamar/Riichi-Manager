import { ehHonra, ehTerminalOuHonra, indicePedra } from './pedras'
import { shantenChiitoitsu, shantenContagem, shantenPadrao } from './shanten'
import type { AlvoYaku, MeldAnalise, Naipe, Pedra } from './tipos'

/** Shanten de um alvo impossível (ex.: Chiitoitsu com a mão aberta). */
export const IMPOSSIVEL = 99

const NAIPES: Naipe[] = ['m', 'p', 's']

export interface ContextoAlvo {
  alvo: AlvoYaku
  melds: MeldAnalise[]
  pedrasValor: Pedra[]
}

export interface ShantenAlvo {
  shanten: number
  naipe?: Naipe
  sequencia?: string
}

function naipeDe(indice: number): number {
  return Math.floor(indice / 9)
}

function meldsServem(melds: MeldAnalise[], serve: (indice: number) => boolean): boolean {
  return melds.every((meld) => meld.pedras.every((pedra) => serve(indicePedra(pedra))))
}

/**
 * Pedras que não servem ao alvo são peso morto: saem da contagem, e o shanten
 * nunca fica abaixo de quantas delas ainda precisam ser trocadas.
 */
function shantenSoCom(contagem: number[], melds: number, serve: (indice: number) => boolean, fechada: boolean): number {
  const filtrada = contagem.map((quantidade, i) => (serve(i) ? quantidade : 0))
  const boas = filtrada.reduce((soma, quantidade) => soma + quantidade, 0)
  const minimo = 14 - 3 * melds - boas - 1
  const forma = fechada ? Math.min(shantenPadrao(filtrada, melds), shantenChiitoitsu(filtrada)) : shantenPadrao(filtrada, melds)
  return Math.max(forma, minimo)
}

function shantenToitoi(contagem: number[], melds: MeldAnalise[]): number {
  if (melds.some((meld) => meld.sequencia)) return IMPOSSIVEL
  let trincas = melds.length
  let pares = 0
  for (const quantidade of contagem) {
    if (quantidade >= 3) trincas++
    else if (quantidade === 2) pares++
  }
  const cabeca = pares > 0 ? 1 : 0
  const grupos = Math.min(trincas, 4)
  return 8 - 2 * grupos - Math.min(pares - cabeca, 4 - grupos) - cabeca
}

function shantenYakuhai(contagem: number[], contexto: ContextoAlvo): number {
  const meldsComValor = contexto.melds.some(
    (meld) => !meld.sequencia && contexto.pedrasValor.includes(meld.pedras[0]),
  )
  if (meldsComValor) return shantenPadrao(contagem, contexto.melds.length)
  let melhor = IMPOSSIVEL
  for (const pedra of new Set(contexto.pedrasValor)) {
    const indice = indicePedra(pedra)
    const copias = Math.min(contagem[indice], 3)
    const resto = [...contagem]
    resto[indice] -= copias
    melhor = Math.min(melhor, shantenPadrao(resto, contexto.melds.length + 1) + (3 - copias))
  }
  return melhor
}

/**
 * Mão com três sequências fixas (Sanshoku ou Ittsu): cada pedra delas que falta
 * é uma compra a mais, e o resto da mão completa o último grupo e o par. Um chi
 * aberto conta se for uma das sequências; outro meld ocupa o lugar do grupo livre.
 */
function shantenComSequencias(contagem: number[], melds: MeldAnalise[], inicios: number[]): number {
  const faltam = [...inicios]
  let outros = 0
  for (const meld of melds) {
    const inicio = indicePedra(meld.pedras[0])
    const posicao = meld.sequencia ? faltam.indexOf(inicio) : -1
    if (posicao >= 0) faltam.splice(posicao, 1)
    else outros++
  }
  if (outros > 1) return IMPOSSIVEL
  const resto = [...contagem]
  let ausentes = 0
  for (const inicio of faltam) {
    for (let passo = 0; passo < 3; passo++) {
      if (resto[inicio + passo] > 0) resto[inicio + passo]--
      else ausentes++
    }
  }
  return shantenPadrao(resto, outros + 3) + ausentes
}

function melhorSequencias(contagem: number[], melds: MeldAnalise[], opcoes: { inicios: number[]; rotulo: ShantenAlvo }[]): ShantenAlvo {
  let melhor: ShantenAlvo = { shanten: IMPOSSIVEL }
  for (const { inicios, rotulo } of opcoes) {
    const shanten = shantenComSequencias(contagem, melds, inicios)
    if (shanten < melhor.shanten) melhor = { ...rotulo, shanten }
  }
  return melhor
}

const OPCOES_SANSHOKU = [0, 1, 2, 3, 4, 5, 6].map((numero) => ({
  inicios: [numero, numero + 9, numero + 18],
  rotulo: { shanten: 0, sequencia: `${numero + 1}${numero + 2}${numero + 3}` },
}))
const OPCOES_ITTSU = NAIPES.map((naipe, posicao) => ({
  inicios: [posicao * 9, posicao * 9 + 3, posicao * 9 + 6],
  rotulo: { shanten: 0, naipe },
}))

/** Shanten mirando no alvo. Hon'itsu e Chin'itsu escolhem o melhor naipe. */
export function shantenAlvo(contagem: number[], contexto: ContextoAlvo): ShantenAlvo {
  const { alvo, melds } = contexto
  const nMelds = melds.length
  const fechada = nMelds === 0

  if (alvo === 'eficiencia') return { shanten: shantenContagem(contagem, nMelds) }
  if (alvo === 'chiitoitsu') return { shanten: fechada ? shantenChiitoitsu(contagem) : IMPOSSIVEL }
  if (alvo === 'toitoi') return { shanten: shantenToitoi(contagem, melds) }
  if (alvo === 'sanshoku') return melhorSequencias(contagem, melds, OPCOES_SANSHOKU)
  if (alvo === 'ittsu') return melhorSequencias(contagem, melds, OPCOES_ITTSU)
  if (alvo === 'yakuhai') return { shanten: shantenYakuhai(contagem, contexto) }
  if (alvo === 'tanyao') {
    const serve = (i: number) => !ehTerminalOuHonra(i)
    return { shanten: meldsServem(melds, serve) ? shantenSoCom(contagem, nMelds, serve, fechada) : IMPOSSIVEL }
  }

  let melhor: ShantenAlvo = { shanten: IMPOSSIVEL }
  NAIPES.forEach((naipe, posicao) => {
    const serve = (i: number) => naipeDe(i) === posicao || (alvo === 'honitsu' && ehHonra(i))
    if (!meldsServem(melds, serve)) return
    const shanten = shantenSoCom(contagem, nMelds, serve, fechada)
    if (shanten < melhor.shanten) melhor = { shanten, naipe }
  })
  return melhor
}
