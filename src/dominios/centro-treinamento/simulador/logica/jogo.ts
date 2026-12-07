import { classificarEspera } from '@/dominios/analisador-descarte/logica/esperas'
import { codigoPedra, TOTAL_TIPOS } from '@/dominios/analisador-descarte/logica/pedras'
import { shantenContagem } from '@/dominios/analisador-descarte/logica/shanten'
import type { Espera, PedraUkeire } from '@/dominios/analisador-descarte/logica/tipos'
import { ukeireDe } from '@/dominios/analisador-descarte/logica/ukeire'
import { contagemEmMpsz } from '../../logica/geradores'
import type { Batida } from '../../logica/tipos'
import type { Mesa } from './muralha'

/** Partida real: 18 compras, perto do que se compra numa mão de verdade. Até tenpai: o muro todo. */
export type Duracao = 'real' | 'tenpai'

export const COMPRAS_PARTIDA_REAL = 18

/** 🟩 melhor escolha, 🟨 mesmo shanten com menos pedras úteis, 🟥 recuou no shanten. */
export type Cor = 'verde' | 'amarelo' | 'vermelho'

export type Fim = 'tsumo' | 'tenpai' | 'noten'

/** Um descarte possível: o shanten que fica e as pedras úteis, contando as que já apareceram. */
export interface OpcaoSimulador {
  pedra: string
  shanten: number
  uteis: PedraUkeire[]
  total: number
}

/** Um descarte feito, com a correção dele. */
export interface Jogada {
  /** As 14 pedras antes do descarte (em MPSZ) e a pedra comprada no turno. */
  mao: string
  compra: string | null
  descarte: string
  cor: Cor
  escolhida: OpcaoSimulador
  /** A primeira das melhores, para comparar. */
  melhor: OpcaoSimulador
  /** Em tenpai depois do descarte: a forma e as pedras da espera. */
  espera: Espera | null
  /** Com a melhor linha em tenpai: as esperas dela que já estão nos próprios descartes (furiten). */
  furiten: string[]
}

export interface EstadoSimulador {
  /** A mão em ordem, sem a pedra comprada. */
  mao: number[]
  compra: number | null
  descartes: number[]
  jogadas: Jogada[]
  /** Posição da próxima compra no muro. */
  proxima: number
  fim: Fim | null
}

const contar = (pedras: readonly number[]) => {
  const contagem = new Array<number>(TOTAL_TIPOS).fill(0)
  for (const pedra of pedras) contagem[pedra]++
  return contagem
}

const ordenar = (pedras: readonly number[]) => [...pedras].sort((a, b) => a - b)

export const maoCompleta = (estado: EstadoSimulador) =>
  estado.compra === null ? estado.mao : ordenar([...estado.mao, estado.compra])

export const maoEmMpsz = (pedras: readonly number[]) => contagemEmMpsz(contar(pedras))

/**
 * Cada descarte da mão de 14, do melhor ao pior: menor shanten, depois mais
 * pedras úteis. Cada pedra útil vale as cópias que restam, 4 menos as da mão, as
 * dos próprios descartes (com o deste turno) e o indicador de dora.
 */
export function opcoesDoTurno(
  mao14: readonly number[],
  descartes: readonly number[],
  indicador: number,
): OpcaoSimulador[] {
  const contagem = contar(mao14)
  const opcoes: OpcaoSimulador[] = []
  for (let pedra = 0; pedra < TOTAL_TIPOS; pedra++) {
    if (contagem[pedra] === 0) continue
    contagem[pedra]--
    const visiveis = contar([...descartes, pedra, indicador]).map(
      (quantas, tipo) => quantas + contagem[tipo],
    )
    const shanten = shantenContagem(contagem, 0)
    const uteis = ukeireDe(
      contagem,
      { alvo: 'eficiencia', melds: [], pedrasValor: [] },
      shanten,
      visiveis,
    )
    opcoes.push({
      pedra: codigoPedra(pedra),
      shanten,
      uteis,
      total: uteis.reduce((soma, { restantes }) => soma + restantes, 0),
    })
    contagem[pedra]++
  }
  return opcoes.sort((uma, outra) => uma.shanten - outra.shanten || outra.total - uma.total)
}

/** Empate no topo conta como 🟩. */
export function corDoDescarte(opcoes: readonly OpcaoSimulador[], escolhida: OpcaoSimulador): Cor {
  const [melhor] = opcoes
  if (escolhida.shanten > melhor.shanten) return 'vermelho'
  return escolhida.total === melhor.total ? 'verde' : 'amarelo'
}

/** As melhores (empatadas no topo), para o brilho das dicas. */
export function melhoresDescartes(opcoes: readonly OpcaoSimulador[]): string[] {
  return opcoes
    .filter((opcao) => corDoDescarte(opcoes, opcao) === 'verde')
    .map(({ pedra }) => pedra)
}

export const limiteDeCompras = (duracao: Duracao, mesa: Mesa) =>
  duracao === 'real' ? COMPRAS_PARTIDA_REAL : mesa.muralha.length

/** Compra a próxima pedra do muro e vê se ela completou a mão. */
function comprar(estado: EstadoSimulador, mesa: Mesa): EstadoSimulador {
  const compra = mesa.muralha[estado.proxima]
  const completa = shantenContagem(contar([...estado.mao, compra]), 0) === -1
  return { ...estado, compra, proxima: estado.proxima + 1, fim: completa ? 'tsumo' : null }
}

/** Começo da mão: com 13 pedras, compra a 14ª. Com 14, já está na vez de descartar. */
export function comecarJogo(mesa: Mesa): EstadoSimulador {
  const inicio: EstadoSimulador = {
    mao: ordenar(mesa.mao),
    compra: null,
    descartes: [],
    jogadas: [],
    proxima: 0,
    fim: null,
  }
  if (mesa.mao.length === 13) return comprar(inicio, mesa)
  return { ...inicio, fim: shantenContagem(contar(mesa.mao), 0) === -1 ? 'tsumo' : null }
}

/**
 * Descarta a pedra, guarda a correção e compra a próxima. A mão acaba no tsumo,
 * no tenpai do "Até tenpai", na 18ª jogada da partida real ou no fim do muro.
 */
export function descartar(
  estado: EstadoSimulador,
  mesa: Mesa,
  duracao: Duracao,
  pedra: number,
): EstadoSimulador {
  const mao14 = maoCompleta(estado)
  const opcoes = opcoesDoTurno(mao14, estado.descartes, mesa.indicador)
  const escolhida = opcoes.find((opcao) => opcao.pedra === codigoPedra(pedra))
  if (!escolhida || estado.fim) return estado
  const [melhor] = opcoes
  const mao = [...mao14]
  mao.splice(mao.indexOf(pedra), 1)
  const descartes = [...estado.descartes, pedra]
  const nosDescartes = new Set([...estado.descartes.map(codigoPedra), melhor.pedra])
  const jogada: Jogada = {
    mao: maoEmMpsz(mao14),
    compra: estado.compra === null ? null : codigoPedra(estado.compra),
    descarte: escolhida.pedra,
    cor: corDoDescarte(opcoes, escolhida),
    escolhida,
    melhor,
    espera: escolhida.shanten === 0 ? classificarEspera(contar(mao), 0) : null,
    furiten:
      melhor.shanten === 0
        ? melhor.uteis.map((util) => util.pedra).filter((util) => nosDescartes.has(util))
        : [],
  }
  const depois: EstadoSimulador = {
    ...estado,
    mao,
    compra: null,
    descartes,
    jogadas: [...estado.jogadas, jogada],
  }
  const fimSemCompra: Fim = escolhida.shanten === 0 ? 'tenpai' : 'noten'
  if (duracao === 'tenpai' && escolhida.shanten === 0) return { ...depois, fim: 'tenpai' }
  if (duracao === 'real' && depois.jogadas.length >= COMPRAS_PARTIDA_REAL)
    return { ...depois, fim: fimSemCompra }
  if (depois.proxima >= mesa.muralha.length) return { ...depois, fim: fimSemCompra }
  return comprar(depois, mesa)
}

/** A batida do tsumo, para o "Ver pontuação" (mão fechada, sem Riichi nem honba). */
export function batidaDoTsumo(estado: EstadoSimulador, mesa: Mesa): Batida | null {
  if (estado.fim !== 'tsumo') return null
  const pedras = maoCompleta(estado)
  return {
    mao: maoEmMpsz(pedras),
    pedraVencedora: codigoPedra(estado.compra ?? pedras[pedras.length - 1]),
    vitoria: 'tsumo',
    ventoRodada: mesa.ventoRodada,
    ventoAssento: mesa.ventoAssento,
    riichi: false,
    indicadorDora: codigoPedra(mesa.indicador),
    indicadorUra: null,
    honba: 0,
  }
}
