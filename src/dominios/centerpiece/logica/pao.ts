/**
 * Pao: quem deu a última trinca que completou um yakuman responde pelo pagamento
 * dele. Puro: parte do que cada um pagaria sem pao e só muda quem paga.
 */
import { CADEIRAS, porCadeira, type Cadeira, type PorCadeira } from './partida'

/** A escolha da mesa para um vencedor. */
export interface Pao {
  responsavel: Cadeira
  /** Quantos yakuman da mão ele alimentou. */
  yakuman: number
}

interface VitoriaComPao {
  vencedor: Cadeira
  /** Ausente: tsumo. */
  pagador?: Cadeira
  /** O que cada cadeira paga sem pao, já com o honba (0 para quem não paga). */
  pagamentos: PorCadeira<number>
  /** A parte do honba dentro de cada pagamento. */
  honbaPorPagante: number
  /** Total de yakuman da mão. */
  yakuman: number
  pao?: Pao
}

/** Quem deu o ron paga sozinho: ser também o responsável não muda nada. */
export function paoVale({
  vencedor,
  pagador,
  yakuman,
  pao,
}: Pick<VitoriaComPao, 'vencedor' | 'pagador' | 'yakuman' | 'pao'>): boolean {
  return !!pao && yakuman >= 1 && pao.yakuman >= 1 && pao.responsavel !== vencedor && pao.responsavel !== pagador
}

function pagamentosComPao(vitoria: VitoriaComPao): PorCadeira<number> {
  const { pagador, pagamentos, honbaPorPagante, yakuman, pao } = vitoria
  if (!pao || !paoVale(vitoria)) return pagamentos
  const { responsavel } = pao
  const alimentados = Math.min(pao.yakuman, yakuman)
  /** A parte do pagamento que é dos yakuman alimentados, sem o honba. */
  const parteDoPao = (cadeira: Cadeira) =>
    pagamentos[cadeira] === 0 ? 0 : ((pagamentos[cadeira] - honbaPorPagante) / yakuman) * alimentados

  if (pagador !== undefined) {
    const metade = parteDoPao(pagador) / 2
    return { ...pagamentos, [pagador]: pagamentos[pagador] - metade, [responsavel]: metade }
  }

  // Tsumo só com o que ele alimentou: paga tudo sozinho, até o honba dos outros.
  const assumido = (cadeira: Cadeira) => (alimentados === yakuman ? pagamentos[cadeira] : parteDoPao(cadeira))
  const outros = CADEIRAS.filter((cadeira) => cadeira !== responsavel)
  return porCadeira((cadeira) =>
    cadeira === responsavel
      ? outros.reduce<number>((soma, outra) => soma + assumido(outra), pagamentos[responsavel])
      : pagamentos[cadeira] - assumido(cadeira),
  )
}

/** Variação de cada cadeira por uma vitória, sem os palitos. Soma sempre zero. */
export function variacaoDaVitoria(vitoria: VitoriaComPao): PorCadeira<number> {
  const pagamentos = pagamentosComPao(vitoria)
  const total = CADEIRAS.reduce<number>((soma, cadeira) => soma + pagamentos[cadeira], 0)
  return porCadeira((cadeira) => (cadeira === vitoria.vencedor ? total : 0 - pagamentos[cadeira]))
}
