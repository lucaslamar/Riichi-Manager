import {
  MODULOS_PARA_JOGAR,
  modulosParaConcluir,
} from '@/dominios/aprender-a-jogar/logica/modulos'
import type { PerfilJogador } from '@/dominios/perfil/logica/perfil'
import { RANKS } from './ranks'

/**
 * Conquistas (spec gamificacao.md Goal 6). Por enquanto só as que dá para
 * ganhar com o que o app tem (decisão do usuário em 03/12/2026): Tutorial e
 * rank de XP. As da spec que dependem do Quiz e do Desafio do dia entram com
 * eles. Uma vez ganha, a conquista fica, mesmo que o progresso mude.
 */
export interface SituacaoConquistas {
  /** Módulos concluídos do Tutorial (os dois livros). */
  concluidos: readonly string[]
  xp: number
}

export interface RegraConquista {
  id: string
  alcancada: (situacao: SituacaoConquistas) => boolean
}

const todosConcluidos = (modulos: readonly string[], { concluidos }: SituacaoConquistas) =>
  modulos.every((id) => concluidos.includes(id))

const xpDoRank = (familia: string) => RANKS.find((rank) => rank.familia === familia)?.xp ?? Infinity

export const CONQUISTAS: readonly RegraConquista[] = [
  { id: 'primeiro-modulo', alcancada: ({ concluidos }) => concluidos.length > 0 },
  { id: 'pronto-para-jogar', alcancada: (situacao) => todosConcluidos(MODULOS_PARA_JOGAR, situacao) },
  { id: 'livro-riichi', alcancada: (situacao) => todosConcluidos(modulosParaConcluir('riichi'), situacao) },
  { id: 'livro-mcr', alcancada: (situacao) => todosConcluidos(modulosParaConcluir('mcr'), situacao) },
  { id: 'rank-adepto', alcancada: ({ xp }) => xp >= xpDoRank('adepto') },
  { id: 'rank-especialista', alcancada: ({ xp }) => xp >= xpDoRank('especialista') },
]

/** Guarda com a data de hoje as conquistas alcançadas que ainda não estavam no perfil. */
export function desbloquearConquistas(
  perfil: PerfilJogador,
  situacao: SituacaoConquistas,
  agora: Date,
): PerfilJogador {
  const ganhas = new Set(perfil.conquistas.map((conquista) => conquista.id))
  const novas = CONQUISTAS.filter((regra) => !ganhas.has(regra.id) && regra.alcancada(situacao))
  if (novas.length === 0) return perfil
  return {
    ...perfil,
    conquistas: [...perfil.conquistas, ...novas.map(({ id }) => ({ id, data: agora.toISOString() }))],
  }
}
