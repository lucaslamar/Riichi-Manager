/**
 * Acerto de contas de uma partida com aposta, em TypeScript puro.
 *
 * A base é a pontuação final, com uma e oka (a mesma do ranking). Cada jogador,
 * menos o 1º, arredonda para cima na unidade da aposta, como o fu sobe para a
 * dezena seguinte. O arredondamento quebra a soma zero, então o 1º fica com a
 * diferença: o 1º recebe o que os outros três somam, com o sinal trocado.
 */
import type { ConfigApostas } from './apostas'

export interface FinalDoJogador {
  id: string
  /** Pontuação final em milhares de pontos (+41,3 = 41.300), como no `ResultadoFinal`. */
  final: number
}

export interface LinhaAcerto {
  id: string
  /** Pontuação final em pontos, antes de arredondar. */
  pontos: number
  /** Depois de arredondar. No 1º, o que sobra para a soma dar zero. */
  arredondado: number
  /** Saldo na menor unidade da moeda. */
  centavos: number
}

export interface Transferencia {
  de: string
  para: string
  centavos: number
}

export interface Acerto {
  linhas: LinhaAcerto[]
  transferencias: Transferencia[]
}

/** Arredonda para cima (rumo a +∞): +8.200 → +9.000, −12.100 → −12.000. */
export function arredondarParaCima(pontos: number, unidade: number): number {
  const arredondado = Math.ceil(pontos / unidade) * unidade
  return arredondado === 0 ? 0 : arredondado
}

/**
 * `finais` na ordem da colocação, com o 1º primeiro. No empate em 1º, vale a ordem
 * que o resultado da partida já usa (a prioridade da cadeira).
 */
export function calcularAcerto(finais: readonly FinalDoJogador[], apostas: ConfigApostas): Acerto {
  const unidade = apostas.pontosPorUnidade
  const pontos = finais.map((jogador) => Math.round(jogador.final * 1000))
  const outros = pontos.slice(1).map((valor) => arredondarParaCima(valor, unidade))
  const primeiro = -outros.reduce((soma, valor) => soma + valor, 0)
  const arredondados = [primeiro === 0 ? 0 : primeiro, ...outros]

  const linhas = finais.map((jogador, indice) => ({
    id: jogador.id,
    pontos: pontos[indice],
    arredondado: arredondados[indice],
    centavos: (arredondados[indice] / unidade) * apostas.valorPorUnidade || 0,
  }))
  return { linhas, transferencias: quemPagaQuem(linhas) }
}

/**
 * Do resultado salvo da partida (`ResultadoFinal`), na ordem da colocação. A ordenação
 * estável mantém o desempate que a partida já usa (a prioridade da cadeira).
 */
export function acertoDoResultado(
  resultado: readonly { cadeira: number; colocacao: number; final: number }[],
  apostas: ConfigApostas,
): Acerto {
  const ordenadas = [...resultado].sort((uma, outra) => uma.colocacao - outra.colocacao)
  return calcularAcerto(
    ordenadas.map((linha) => ({ id: String(linha.cadeira), final: linha.final })),
    apostas,
  )
}

/**
 * Menos transferências possível pelo guloso: o maior devedor paga ao maior credor,
 * até zerar todo mundo. Cada passo zera pelo menos um, então são no máximo n − 1.
 */
export function quemPagaQuem(saldos: readonly { id: string; centavos: number }[]): Transferencia[] {
  const devedores = saldos.filter((saldo) => saldo.centavos < 0).map((saldo) => ({ id: saldo.id, falta: -saldo.centavos }))
  const credores = saldos.filter((saldo) => saldo.centavos > 0).map((saldo) => ({ id: saldo.id, falta: saldo.centavos }))
  const transferencias: Transferencia[] = []

  while (devedores.length > 0 && credores.length > 0) {
    devedores.sort((um, outro) => outro.falta - um.falta)
    credores.sort((um, outro) => outro.falta - um.falta)
    const devedor = devedores[0]
    const credor = credores[0]
    const valor = Math.min(devedor.falta, credor.falta)
    transferencias.push({ de: devedor.id, para: credor.id, centavos: valor })
    devedor.falta -= valor
    credor.falta -= valor
    if (devedor.falta === 0) devedores.shift()
    if (credor.falta === 0) credores.shift()
  }
  return transferencias
}
