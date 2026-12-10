import { lerOpcao, visiveisDaEntrada } from './leitura'
import type { EntradaAnalise, OpcaoDescarte } from './tipos'

/** No modo Valor, descartar dora ou aka pesa como 4 pedras a menos (o mesmo peso do ranking). */
const PESO_DORA = 4

/**
 * Só na Calculadora (decisão do usuário em 10/12/2026): em 1-shanten, entre os
 * descartes que mantêm o 1-shanten, sobe o que tem mais aceitação pesada, em que
 * a compra que só deixa espera ruim vale meia pedra (Riichi Book 1, cap. 1: o
 * ryanmen aceita o dobro do kanchan e do penchan). Ordem estável: no empate,
 * vence a maior média de pedras para bater e depois a ordem do `analisarDescartes`. O Treino, o Simulador e o Desafio não usam.
 */
export function ordenarPorFormaBoa(entrada: EntradaAnalise, opcoes: OpcaoDescarte[]): { opcoes: OpcaoDescarte[]; mudou: boolean } {
  const [melhor] = opcoes
  if (!melhor || melhor.shanten !== 1 || entrada.alvo !== 'eficiencia') return { opcoes, mudou: false }
  const visiveis = visiveisDaEntrada(entrada)
  const mesmas = opcoes.filter((opcao) => opcao.shanten === 1)
  for (const opcao of mesmas) opcao.leitura ??= lerOpcao(entrada, opcao, visiveis)
  const nota = (opcao: OpcaoDescarte) =>
    (opcao.leitura?.aceitacaoPesada ?? 0) -
    (entrada.prioridade === 'valor' && opcao.avisos.includes('descarta-dora') ? PESO_DORA : 0)
  // No empate, fica o que deixa mais pedras para bater no tenpai (média por compra).
  const ordenadas = [...mesmas].sort(
    (a, b) => nota(b) - nota(a) || (b.leitura?.esperaMedia ?? 0) - (a.leitura?.esperaMedia ?? 0),
  )
  const resto = opcoes.filter((opcao) => opcao.shanten !== 1)
  return { opcoes: [...ordenadas, ...resto], mudou: ordenadas[0] !== melhor }
}
