import type { Rank } from '@/dominios/gamificacao/logica/ranks'

type Traduzir = (chave: string, parametros?: Record<string, string | number>) => string

/** "Adepto 2", ou só "Celestial". */
export function nomeDoRank(rank: Rank, traduzir: Traduzir): string {
  const nome = traduzir(`profile.ranks.${rank.familia}`)
  return rank.subnivel ? traduzir('profile.rankLevel', { rank: nome, level: rank.subnivel }) : nome
}
