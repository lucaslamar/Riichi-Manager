import { contar, indicePedra } from './pedras'
import { nivelMinimoContraRiichi, segurancaContra, type Seguranca } from './seguranca'
import type { OpcaoDescarte, Pedra } from './tipos'

export type Jogador = 'shimocha' | 'toimen' | 'kamicha'

export interface EntradaDefesa {
  mao: Pedra[]
  /** Pedras visíveis fora da mão: melds, indicadores de dora e todos os descartes. */
  foraDaMao: Pedra[]
  descartes: Record<Jogador, Pedra[]>
  emRiichi: Jogador[]
}

/**
 * Atacar: o melhor descarte já é seguro o bastante. Seguro: troca por outro
 * descarte do mesmo shanten que é. Desistir (betaori): nenhum serve, então
 * sai a pedra mais segura.
 */
export type ModoDefesa = 'atacar' | 'seguro' | 'desistir'

export interface ResultadoDefesa {
  opcoes: OpcaoDescarte[]
  modo: ModoDefesa | null
}

/** Segurança de cada opção contra quem tem descarte marcado ou está em riichi. */
export function calcularSeguranca(opcoes: OpcaoDescarte[], entrada: EntradaDefesa): void {
  const foraDaMao = contar(entrada.foraDaMao)
  const naMao = contar(entrada.mao)
  const visiveis = foraDaMao.map((quantidade, indice) => quantidade + naMao[indice])
  const jogadores = (Object.keys(entrada.descartes) as Jogador[]).filter(
    (quem) => entrada.descartes[quem].length > 0 || entrada.emRiichi.includes(quem),
  )
  const genbutsu = Object.fromEntries(jogadores.map((quem) => [quem, new Set(entrada.descartes[quem].map(indicePedra))]))
  for (const opcao of opcoes) {
    const porJogador: Partial<Record<Jogador, Seguranca>> = {}
    for (const quem of jogadores) porJogador[quem] = segurancaContra(opcao.pedra, genbutsu[quem], foraDaMao, visiveis)
    opcao.seguranca = porJogador
  }
}

/**
 * Riichi Book 1, cap. 6.3, contra quem declarou riichi: em tenpai, segue com
 * qualquer pedra. Em 1-shanten, só com pedra de ranque C ou mais segura, e em
 * 2-shanten ou pior, B ou mais segura. Se nenhum descarte do mesmo shanten
 * passa, desiste e descarta a pedra mais segura (a de menor risco contra todos).
 */
export function aplicarDefesa(opcoes: OpcaoDescarte[], emRiichi: Jogador[]): ResultadoDefesa {
  if (emRiichi.length === 0 || opcoes.length === 0) return { opcoes, modo: null }
  const nivel = (opcao: OpcaoDescarte) =>
    Math.min(...emRiichi.map((quem) => opcao.seguranca?.[quem]?.nivel ?? 0))
  const [melhor] = opcoes
  const minimo = nivelMinimoContraRiichi(melhor.shanten)
  if (nivel(melhor) >= minimo) return { opcoes, modo: 'atacar' }

  const segura = opcoes.find((opcao) => opcao.shanten === melhor.shanten && nivel(opcao) >= minimo)
  const escolhida =
    segura ?? opcoes.reduce((maisSegura, opcao) => (nivel(opcao) > nivel(maisSegura) ? opcao : maisSegura), melhor)
  return { opcoes: [escolhida, ...opcoes.filter((opcao) => opcao !== escolhida)], modo: segura ? 'seguro' : 'desistir' }
}
