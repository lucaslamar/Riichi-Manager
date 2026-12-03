import { pedrasQueCompletam } from '@/dominios/analisador-descarte/logica/esperas'
import { codigoPedra, TOTAL_TIPOS } from '@/dominios/analisador-descarte/logica/pedras'
import {
  shantenChiitoitsu,
  shantenContagem,
  shantenKokushi,
  shantenPadrao,
} from '@/dominios/analisador-descarte/logica/shanten'
import type { Dificuldade, FormaMaisProxima, PedrasTreino, PerguntaEsperas, PerguntaShanten } from './tipos'

/**
 * Mãos do Treino, montadas na hora com a mesma construção do
 * `scripts/gerar_desafios.py` (mão completa, depois tira e põe pedras). O
 * sorteio vem de `aleatorio`, `Math.random` por padrão (os testes passam outro).
 */
export type Aleatorio = () => number

const HONRAS = 27
const NAIPES = 'mpsz'

const sortearAte = (aleatorio: Aleatorio, limite: number) => Math.floor(aleatorio() * limite)
const sortearDe = <T>(aleatorio: Aleatorio, lista: readonly T[]) => lista[sortearAte(aleatorio, lista.length)]

/** Um grupo (sequência ou trinca) que ainda cabe na mão, ou null depois de 50 tentativas. */
function sortearGrupo(aleatorio: Aleatorio, contagem: number[], naipes: number[], honras: boolean): number[] | null {
  for (let tentativa = 0; tentativa < 50; tentativa++) {
    if (honras && aleatorio() < 0.18) {
      const honra = HONRAS + sortearAte(aleatorio, 7)
      if (contagem[honra] <= 1) return [honra, honra, honra]
      continue
    }
    const base = 9 * sortearDe(aleatorio, naipes)
    let grupo: number[]
    if (aleatorio() < 0.7) {
      const inicio = base + sortearAte(aleatorio, 7)
      grupo = [inicio, inicio + 1, inicio + 2]
    } else {
      const pedra = base + sortearAte(aleatorio, 9)
      grupo = [pedra, pedra, pedra]
    }
    const cabe = grupo.every((pedra) => contagem[pedra] + grupo.filter((outra) => outra === pedra).length <= 4)
    if (cabe) return grupo
  }
  return null
}

/** Naipes (0 man, 1 pin, 2 sou) e honras que os ajustes deixam usar. */
function naipesPermitidos(pedras: PedrasTreino) {
  return { naipes: pedras === 'doisNaipes' ? [0, 1] : [0, 1, 2], honras: pedras === 'todas' }
}

/** Pedras (0 a 33) que podem entrar na mão com estes ajustes. */
export function pedrasPermitidas(pedras: PedrasTreino): number[] {
  const { naipes, honras } = naipesPermitidos(pedras)
  return Array.from({ length: TOTAL_TIPOS }, (_, pedra) => pedra).filter((pedra) =>
    pedra >= HONRAS ? honras : naipes.includes(Math.floor(pedra / 9)),
  )
}

/** A mão só usa pedras que os ajustes deixam (sem honras, ou só man e pin). */
export function cabeNasPedras(contagem: number[], pedras: PedrasTreino): boolean {
  const permitidas = new Set(pedrasPermitidas(pedras))
  return contagem.every((quantidade, pedra) => quantidade === 0 || permitidas.has(pedra))
}

/** Naipes da mão pela dificuldade: um naipe só fica mais difícil de ler. */
function naipesDaMao(
  aleatorio: Aleatorio,
  dificuldade: Dificuldade,
  pedras: PedrasTreino,
): { naipes: number[]; honras: boolean } {
  const permitidos = naipesPermitidos(pedras)
  if (dificuldade === 3 && aleatorio() < 0.6) {
    return { naipes: [sortearDe(aleatorio, permitidos.naipes)], honras: permitidos.honras && aleatorio() < 0.3 }
  }
  if (dificuldade === 2 && permitidos.naipes.length === 3) {
    const fora = sortearAte(aleatorio, 3)
    return { naipes: [0, 1, 2].filter((naipe) => naipe !== fora), honras: permitidos.honras && aleatorio() < 0.5 }
  }
  return permitidos
}

/** Mão completa de 14 pedras (4 grupos e um par), em contagem de 34 posições. */
export function maoCompleta(aleatorio: Aleatorio, dificuldade: Dificuldade, pedras: PedrasTreino = 'todas'): number[] {
  for (;;) {
    const { naipes, honras } = naipesDaMao(aleatorio, dificuldade, pedras)
    const contagem = new Array<number>(TOTAL_TIPOS).fill(0)
    let montou = true
    for (let grupo = 0; grupo < 4 && montou; grupo++) {
      const pedras = sortearGrupo(aleatorio, contagem, naipes, honras)
      if (!pedras) montou = false
      else for (const pedra of pedras) contagem[pedra]++
    }
    if (!montou) continue
    const pares = contagem
      .map((_, pedra) => pedra)
      .filter(
        (pedra) =>
          contagem[pedra] <= 2 && (naipes.includes(Math.floor(pedra / 9)) || (honras && pedra >= HONRAS)),
      )
    if (pares.length === 0) continue
    contagem[sortearDe(aleatorio, pares)] += 2
    return contagem
  }
}

function tirarPedras(aleatorio: Aleatorio, contagem: number[], quantas: number) {
  for (let vez = 0; vez < quantas; vez++) {
    const pedras = contagem.flatMap((quantidade, pedra) => Array<number>(quantidade).fill(pedra))
    contagem[sortearDe(aleatorio, pedras)]--
  }
}

function porPedras(aleatorio: Aleatorio, contagem: number[], quantas: number, permitidas: number[]) {
  for (let vez = 0; vez < quantas; vez++) {
    for (;;) {
      const pedra = sortearDe(aleatorio, permitidas)
      if (contagem[pedra] < 4) {
        contagem[pedra]++
        break
      }
    }
  }
}

/** Contagem em notação compacta, por naipe ("77888m12334s666z"). */
export function contagemEmMpsz(contagem: number[]): string {
  return [...NAIPES]
    .map((naipe, posicao) => {
      const numeros = contagem
        .slice(posicao * 9, posicao * 9 + 9)
        .flatMap((quantidade, indice) => Array<string>(quantidade).fill(String(indice + 1)))
        .join('')
      return numeros ? `${numeros}${naipe}` : ''
    })
    .join('')
}

/** A forma (padrão, Chiitoitsu ou Kokushi) que está mais perto de completar. */
export function formaMaisProxima(contagem: number[]): FormaMaisProxima {
  const padrao = shantenPadrao(contagem, 0)
  const chiitoitsu = shantenChiitoitsu(contagem)
  const kokushi = shantenKokushi(contagem)
  if (kokushi < padrao && kokushi < chiitoitsu) return 'kokushi'
  if (chiitoitsu < padrao) return 'chiitoitsu'
  return 'normal'
}

/** Shanten que cada dificuldade pede (o mesmo do banco de desafios). */
const SHANTEN_DA_DIFICULDADE: Record<Dificuldade, number[]> = { 1: [0, 1], 2: [1, 2], 3: [2, 3] }

/** Contar shanten: 13 pedras com 0 a 3 de shanten, conforme a dificuldade. */
export function gerarShanten(
  dificuldade: Dificuldade,
  aleatorio: Aleatorio = Math.random,
  pedras: PedrasTreino = 'todas',
): PerguntaShanten {
  const aceitos = SHANTEN_DA_DIFICULDADE[dificuldade]
  const permitidas = pedrasPermitidas(pedras)
  for (;;) {
    const contagem = maoCompleta(aleatorio, Math.max(1, dificuldade - 1) as Dificuldade, pedras)
    const trocas = 1 + sortearAte(aleatorio, 4)
    tirarPedras(aleatorio, contagem, trocas + 1)
    porPedras(aleatorio, contagem, trocas, permitidas)
    const shanten = shantenContagem(contagem, 0)
    if (!aceitos.includes(shanten)) continue
    return {
      tipo: 'shanten',
      dificuldade,
      mao: contagemEmMpsz(contagem),
      resposta: shanten,
      forma: formaMaisProxima(contagem),
    }
  }
}

/**
 * Dificuldade de uma mão em tenpai pelas esperas: três ou mais esperas, ou duas
 * com 8 pedras ou mais num naipe, é difícil. Duas com 6 ou mais num naipe é média.
 */
export function dificuldadeDasEsperas(esperas: number, contagem: number[]): Dificuldade {
  const maiorNaipe = Math.max(...[0, 9, 18].map((inicio) => contagem.slice(inicio, inicio + 9).reduce((soma, quantidade) => soma + quantidade, 0)))
  if (esperas >= 3 || (maiorNaipe >= 8 && esperas >= 2)) return 3
  if (esperas === 2) return maiorNaipe >= 6 ? 2 : 1
  return 1
}

/** Esperas: 13 pedras em tenpai, com 1 a 9 esperas, na dificuldade pedida. */
export function gerarEsperas(
  dificuldade: Dificuldade,
  aleatorio: Aleatorio = Math.random,
  pedras: PedrasTreino = 'todas',
): PerguntaEsperas {
  for (;;) {
    const contagem = maoCompleta(aleatorio, dificuldade, pedras)
    tirarPedras(aleatorio, contagem, 1)
    const esperas = pedrasQueCompletam(contagem, 0)
    if (esperas.length === 0 || esperas.length > 9) continue
    if (dificuldadeDasEsperas(esperas.length, contagem) !== dificuldade) continue
    return { tipo: 'esperas', dificuldade, mao: contagemEmMpsz(contagem), resposta: esperas.map(codigoPedra) }
  }
}
