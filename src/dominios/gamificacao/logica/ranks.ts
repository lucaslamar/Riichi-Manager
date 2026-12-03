/**
 * Ranks por XP, no estilo do Mahjong Soul com subníveis e sem perder XP
 * (spec gamificacao.md Goal 3). Nomes em português (decisão do usuário em
 * 03/12/2026): Novato, Adepto, Especialista, Mestre, Santo e Celestial.
 */
export type FamiliaRank = 'novato' | 'adepto' | 'especialista' | 'mestre' | 'santo' | 'celestial'

export interface Rank {
  familia: FamiliaRank
  /** 1 a 3. O Celestial não tem subnível. */
  subnivel?: 1 | 2 | 3
  /** XP para chegar ao rank. */
  xp: number
}

export const RANKS: readonly Rank[] = [
  { familia: 'novato', subnivel: 1, xp: 0 },
  { familia: 'novato', subnivel: 2, xp: 200 },
  { familia: 'novato', subnivel: 3, xp: 500 },
  { familia: 'adepto', subnivel: 1, xp: 900 },
  { familia: 'adepto', subnivel: 2, xp: 1400 },
  { familia: 'adepto', subnivel: 3, xp: 2000 },
  { familia: 'especialista', subnivel: 1, xp: 2800 },
  { familia: 'especialista', subnivel: 2, xp: 3700 },
  { familia: 'especialista', subnivel: 3, xp: 4800 },
  { familia: 'mestre', subnivel: 1, xp: 6000 },
  { familia: 'mestre', subnivel: 2, xp: 7500 },
  { familia: 'mestre', subnivel: 3, xp: 9200 },
  { familia: 'santo', subnivel: 1, xp: 11000 },
  { familia: 'santo', subnivel: 2, xp: 13500 },
  { familia: 'santo', subnivel: 3, xp: 16000 },
  { familia: 'celestial', xp: 20000 },
]

export interface PosicaoRank {
  /** Índice em `RANKS`: sobe quando o rank sobe. */
  indice: number
  rank: Rank
  /** O rank seguinte, ou nada no Celestial. */
  proximo?: Rank
}

export function rankDoXp(xp: number): PosicaoRank {
  let indice = 0
  RANKS.forEach((rank, i) => {
    if (xp >= rank.xp) indice = i
  })
  return { indice, rank: RANKS[indice], proximo: RANKS[indice + 1] }
}

/** Quanto do caminho até o próximo rank já foi feito, de 0 a 1 (1 no Celestial). */
export function fracaoAteProximo(xp: number): number {
  const { rank, proximo } = rankDoXp(xp)
  if (!proximo) return 1
  return (xp - rank.xp) / (proximo.xp - rank.xp)
}
