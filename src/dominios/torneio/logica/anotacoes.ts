/** WO e penalidades anotados na mesa antes de o resultado existir. Sem tela, só dados. */
import {
  PENALIDADE_VAZIA,
  penalidadesDaMesa,
  type PenalidadeDigitada,
} from '@/dominios/centerpiece/logica/penalidades'
import type { AnotacaoJogador } from './tipos'

/** A rodada do torneio ou o sorteio do clube. */
interface ComAnotacoes {
  anotacoes?: Readonly<Record<string, AnotacaoJogador>>
}

export const anotacaoDe = (rodada: ComAnotacoes, jogadorId: string): AnotacaoJogador =>
  rodada.anotacoes?.[jogadorId] ?? {}

export const penalidadeDaAnotacao = ({ chombos, juiz, motivo }: AnotacaoJogador): PenalidadeDigitada => ({
  chombos: chombos ?? PENALIDADE_VAZIA.chombos,
  juiz: juiz ?? PENALIDADE_VAZIA.juiz,
  motivo: motivo ?? PENALIDADE_VAZIA.motivo,
})

/** Guarda só o que tem valor. Sem nada, a pessoa sai das anotações. */
export function anotar<Rodada extends ComAnotacoes>(rodada: Rodada, jogadorId: string, anotacao: AnotacaoJogador): Rodada {
  const preenchida = Object.fromEntries(Object.entries(anotacao).filter(([, valor]) => !!valor)) as AnotacaoJogador
  const anotacoes = { ...rodada.anotacoes, [jogadorId]: preenchida }
  if (Object.keys(preenchida).length === 0) delete anotacoes[jogadorId]
  return { ...rodada, anotacoes }
}

/** Quanto já sai do resultado da pessoa. Quem faltou tem os pontos do WO, sem mais descontos. */
export function descontoAnotado(
  anotacao: AnotacaoJogador,
  valorChombo: number | null,
  porMinuto: number,
): number {
  if (anotacao.wo === 'faltou') return 0
  const penalidades = penalidadesDaMesa({ dele: penalidadeDaAnotacao(anotacao) }, ['dele'], valorChombo)
  return penalidades.reduce((soma, { valor }) => soma + valor, (anotacao.atraso ?? 0) * porMinuto)
}
