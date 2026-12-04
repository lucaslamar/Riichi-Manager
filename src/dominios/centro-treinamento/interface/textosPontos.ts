import type { OpcaoPontos, Pagamento } from '../logica/tipos'

type Traducao = (chave: string, valores?: Record<string, string | number>) => string

/** O que cada um paga: o valor do ron, "filho / dealer" no tsumo, ou "de cada" quando o dealer bate no tsumo. */
export function textoDoPagamento(traduzir: Traducao, idioma: string, pagamento: Pagamento): string {
  const numero = (valor: number) => valor.toLocaleString(idioma)
  if ('ron' in pagamento) return numero(pagamento.ron)
  if ('todos' in pagamento) return traduzir('training.feedback.payAll', { n: numero(pagamento.todos) })
  return traduzir('training.feedback.paySplit', { ko: numero(pagamento.ko), oya: numero(pagamento.oya) })
}

/** "3 han 40 fu", ou "6 han · Haneman" do Mangan para cima (o fu não muda o valor). */
export function textoDoHanFu(traduzir: Traducao, { han, fu, limite }: Pick<OpcaoPontos, 'han' | 'fu' | 'limite'>): string {
  return limite ? `${traduzir('training.feedback.han', { han })} · ${limite}` : traduzir('training.feedback.hanFu', { han, fu })
}
