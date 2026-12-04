import {
  MODULOS_PARA_JOGAR,
  modulosParaConcluir,
} from '@/dominios/aprender-a-jogar/logica/modulos'
import { YAKUS_LOCAIS, type YakuLocal } from '@/dominios/calculadora-mao/logica/yakusLocais'
import { ORDEM_PATAMAR, type Patamar } from '@/dominios/centerpiece/logica/resumoPartida'
import type { Conquista, PerfilJogador } from '@/dominios/perfil/logica/perfil'
import { YAKUS_CONQUISTA, type MarcoPartidas, type SituacaoPartidas, type YakuConquista } from './partidasConquistas'
import { RANKS } from './ranks'

/**
 * Conquistas no estilo dos troféus de console (spec gamificacao.md Goal 6 e
 * pedidos do usuário em 03/12/2026), com níveis Bronze, Prata, Ouro e uma
 * Platina por ganhar todas as outras. Dos Yaku locais (regras da casa que nem
 * toda mesa liga), a Platina pede só um, qualquer um. As do Tutorial e do rank contam o
 * progresso deste aparelho. As de partida contam as partidas de quem está
 * marcado como "Este sou eu" e ficam com a data da partida em que saíram. Uma
 * vez ganha, a conquista fica, mesmo que o progresso mude.
 */
export type NivelConquista = 'bronze' | 'prata' | 'ouro' | 'platina'
export type GrupoConquista =
  | 'platina'
  | 'tutorial'
  | 'partidas'
  | 'maos'
  | 'yaku'
  | 'yakuLocal'
  | 'eclipse'
  | 'mcr'
  | 'app'

/** Grupos de que a Platina pede só uma conquista, qualquer uma (decisão do usuário em 03/12/2026). */
export const GRUPOS_UMA_PARA_PLATINA: readonly GrupoConquista[] = ['yakuLocal']

/** Mãos em que você é a dona em "De quem é a mão?" (pedido do usuário em 03/12/2026). */
export const MARCOS_MAOS = [50, 100, 200, 300, 500, 1000] as const

/** Fan de uma mão do MCR: 8 é a mínima e as do meio fazem o papel de Mangan, Haneman… */
export const MARCOS_FAN_MCR = [8, 16, 24, 32, 48, 64, 88] as const

export interface ProgressoConquistas {
  /** Módulos concluídos do Tutorial (os dois livros). */
  concluidos: readonly string[]
  xp: number
}

interface RegraBase {
  id: string
  nivel: NivelConquista
  grupo: GrupoConquista
}

export type RegraConquista = RegraBase &
  (
    | { fonte: 'progresso'; alcancada: (progresso: ProgressoConquistas) => boolean }
    | { fonte: 'partidas'; alcancada: (partidas: SituacaoPartidas) => boolean }
    /** Ganha na hora em que a pessoa faz algo no app (`registrarAcao`). */
    | { fonte: 'acao' }
    | { fonte: 'todas' }
  )

export const ID_PLATINA = 'platina'

const todosConcluidos = (modulos: readonly string[], { concluidos }: ProgressoConquistas) =>
  modulos.every((id) => concluidos.includes(id))

const xpDoRank = (familia: string) => RANKS.find((rank) => rank.familia === familia)?.xp ?? Infinity

const chegouAo = (patamar: Patamar) => (partidas: SituacaoPartidas) =>
  partidas.maiorPatamar !== null && ORDEM_PATAMAR.indexOf(partidas.maiorPatamar) >= ORDEM_PATAMAR.indexOf(patamar)

/** Os Yaku mais raros valem mais. */
const NIVEL_DO_YAKU: Partial<Record<YakuConquista, NivelConquista>> = {
  haitei: 'prata',
  houtei: 'prata',
  rinshan: 'prata',
  'double-riichi': 'prata',
  chanta: 'prata',
  ittsu: 'prata',
  'sanshoku-doujun': 'prata',
  'san-ankou': 'prata',
  shousangen: 'prata',
  junchan: 'prata',
  chinitsu: 'prata',
  chankan: 'ouro',
  'sanshoku-doukou': 'ouro',
  sankantsu: 'ouro',
  honroutou: 'ouro',
  ryanpeikou: 'ouro',
}

const NIVEL_DOS_MARCOS_MAOS: Record<(typeof MARCOS_MAOS)[number], NivelConquista> = {
  50: 'bronze',
  100: 'bronze',
  200: 'prata',
  300: 'prata',
  500: 'ouro',
  1000: 'ouro',
}

const NIVEL_DO_FAN: Record<(typeof MARCOS_FAN_MCR)[number], NivelConquista> = {
  8: 'bronze',
  16: 'bronze',
  24: 'prata',
  32: 'prata',
  48: 'ouro',
  64: 'ouro',
  88: 'ouro',
}

/** Yaku local pelo valor: 1 e 2 han Bronze, mais que isso e Mangan Prata, Yakuman Ouro. */
function nivelDoYakuLocal({ categoria }: YakuLocal): NivelConquista {
  if (categoria === 'yakuman' || categoria === 'duplo') return 'ouro'
  if (categoria === 'han1' || categoria === 'han2') return 'bronze'
  return 'prata'
}

const progresso = (
  id: string,
  nivel: NivelConquista,
  alcancada: (progresso: ProgressoConquistas) => boolean,
): RegraConquista => ({ id, nivel, grupo: 'tutorial', fonte: 'progresso', alcancada })

const partida = (
  id: string,
  nivel: NivelConquista,
  alcancada: (partidas: SituacaoPartidas) => boolean,
  grupo: GrupoConquista = 'partidas',
): RegraConquista => ({ id, nivel, grupo, fonte: 'partidas', alcancada })

export const CONQUISTAS: readonly RegraConquista[] = [
  { id: ID_PLATINA, nivel: 'platina', grupo: 'platina', fonte: 'todas' },

  progresso('primeiro-modulo', 'bronze', ({ concluidos }) => concluidos.length > 0),
  progresso('pronto-para-jogar', 'bronze', (situacao) => todosConcluidos(MODULOS_PARA_JOGAR, situacao)),
  progresso('livro-riichi', 'ouro', (situacao) => todosConcluidos(modulosParaConcluir('riichi'), situacao)),
  progresso('livro-mcr', 'ouro', (situacao) => todosConcluidos(modulosParaConcluir('mcr'), situacao)),
  progresso('rank-adepto', 'prata', ({ xp }) => xp >= xpDoRank('adepto')),
  progresso('rank-especialista', 'ouro', ({ xp }) => xp >= xpDoRank('especialista')),

  partida('primeira-vitoria', 'bronze', ({ vitorias }) => vitorias >= 1),
  partida('ron-10', 'bronze', ({ ron }) => ron >= 10),
  partida('ron-20', 'prata', ({ ron }) => ron >= 20),
  partida('ron-50', 'ouro', ({ ron }) => ron >= 50),
  partida('tsumo-10', 'prata', ({ tsumo }) => tsumo >= 10),
  partida('mangan', 'bronze', chegouAo('mangan')),
  partida('haneman', 'bronze', chegouAo('haneman')),
  partida('baiman', 'prata', chegouAo('baiman')),
  partida('sanbaiman', 'ouro', chegouAo('sanbaiman')),
  partida('yakuman', 'ouro', chegouAo('yakuman')),
  partida('nagashi', 'ouro', ({ nagashi }) => nagashi >= 1),
  partida('primeiro-lugar', 'bronze', ({ primeiros }) => primeiros >= 1),
  partida('primeiro-lugar-10', 'ouro', ({ primeiros }) => primeiros >= 10),
  partida('de-virada', 'ouro', ({ viradas }) => viradas >= 1),
  partida('honba-8', 'ouro', ({ maiorHonba }) => maiorHonba >= 8),
  partida('dora-flamejante', 'prata', ({ flamejante }) => flamejante >= 1),

  ...MARCOS_MAOS.map((marco) => partida(`maos-${marco}`, NIVEL_DOS_MARCOS_MAOS[marco], ({ maos }) => maos >= marco, 'maos')),

  partida('eclipse-partida', 'bronze', ({ eclipse }) => eclipse.partidas >= 1, 'eclipse'),
  partida('eclipse-sombra', 'prata', ({ eclipse }) => eclipse.sombras >= 1, 'eclipse'),
  partida('eclipse-primeiro', 'prata', ({ eclipse }) => eclipse.primeiros >= 1, 'eclipse'),

  partida('mcr-partida', 'bronze', ({ mcr }) => mcr >= 1, 'mcr'),
  { id: 'mcr-calculadora', nivel: 'bronze', grupo: 'mcr', fonte: 'acao' },
  ...MARCOS_FAN_MCR.map((fan) =>
    partida(`mcr-fan-${fan}`, NIVEL_DO_FAN[fan], ({ maiorFanMcr }) => maiorFanMcr >= fan, 'mcr'),
  ),

  { id: 'foto-mao', nivel: 'bronze', grupo: 'app', fonte: 'acao' },
  { id: 'postar-redes', nivel: 'bronze', grupo: 'app', fonte: 'acao' },

  ...YAKUS_CONQUISTA.map((yaku) =>
    partida(`yaku-${yaku}`, NIVEL_DO_YAKU[yaku] ?? 'bronze', ({ yakus }) => yakus.includes(yaku), 'yaku'),
  ),

  ...YAKUS_LOCAIS.map((local) =>
    partida(`local-${local.id}`, nivelDoYakuLocal(local), ({ yakusLocais }) => yakusLocais.includes(local.id), 'yakuLocal'),
  ),
]

/** As conquistas que a Platina exige todas. */
export const CONQUISTAS_DA_PLATINA = CONQUISTAS.filter(
  ({ id, grupo }) => id !== ID_PLATINA && !GRUPOS_UMA_PARA_PLATINA.includes(grupo),
)

/** Todas as de `CONQUISTAS_DA_PLATINA` e uma de cada grupo de `GRUPOS_UMA_PARA_PLATINA`. */
function platinaAlcancada(ganhas: ReadonlySet<string>): boolean {
  return (
    CONQUISTAS_DA_PLATINA.every(({ id }) => ganhas.has(id)) &&
    GRUPOS_UMA_PARA_PLATINA.every((grupo) => CONQUISTAS.some((regra) => regra.grupo === grupo && ganhas.has(regra.id)))
  )
}

/**
 * Guarda as conquistas alcançadas que ainda não estavam no perfil. As de
 * partida ficam com a data da partida em que saíram (o `historico`, em ordem),
 * as outras com a de agora. `acoes` são as conquistas de ação que acabaram de
 * acontecer. Devolve o mesmo perfil quando não há nada novo.
 */
export function desbloquearConquistas(
  perfil: PerfilJogador,
  situacao: ProgressoConquistas,
  agora: Date,
  historico: readonly MarcoPartidas[] = [],
  acoes: readonly string[] = [],
): PerfilJogador {
  const ganhas = new Set(perfil.conquistas.map((conquista) => conquista.id))
  const novas: Conquista[] = []
  const ganhar = (id: string, data: string) => {
    if (ganhas.has(id)) return
    ganhas.add(id)
    novas.push({ id, data })
  }

  for (const marco of historico) {
    for (const regra of CONQUISTAS) {
      if (regra.fonte === 'partidas' && regra.alcancada(marco.partidas)) ganhar(regra.id, marco.data)
    }
  }
  for (const regra of CONQUISTAS) {
    if (regra.fonte === 'progresso' && regra.alcancada(situacao)) ganhar(regra.id, agora.toISOString())
    if (regra.fonte === 'acao' && acoes.includes(regra.id)) ganhar(regra.id, agora.toISOString())
  }
  if (platinaAlcancada(ganhas)) ganhar(ID_PLATINA, agora.toISOString())

  if (novas.length === 0) return perfil
  return { ...perfil, conquistas: [...perfil.conquistas, ...novas] }
}
