import { cadeirasDaPartida, type Cadeira, type Partida } from '@/dominios/centerpiece/logica/partida'
import type { PlacarMcr } from '@/dominios/placar-mcr/logica/placar'
import {
  contadoresDaPartida,
  ORDEM_PATAMAR,
  patamarDaMao,
  resumoDasMaos,
  type Patamar,
} from '@/dominios/centerpiece/logica/resumoPartida'

/**
 * O que as partidas do jogador marcado como "Este sou eu" já renderam para as
 * conquistas (decisão do usuário em 03/12/2026). Ron, tsumo, patamar, Nagashi,
 * colocação e virada saem de qualquer partida finalizada. O Yaku e a Sombra só
 * saem de mão montada na calculadora, que guarda a lista de Yaku.
 */
export const YAKUS_CONQUISTA = [
  'riichi',
  'ippatsu',
  'menzen-tsumo',
  'pinfu',
  'iipeikou',
  'tanyao',
  'yakuhai',
  'haitei',
  'houtei',
  'rinshan',
  'chankan',
  'double-riichi',
  'chiitoitsu',
  'chanta',
  'ittsu',
  'sanshoku-doujun',
  'sanshoku-doukou',
  'toitoi',
  'san-ankou',
  'sankantsu',
  'shousangen',
  'honroutou',
  'honitsu',
  'junchan',
  'ryanpeikou',
  'chinitsu',
] as const

export type YakuConquista = (typeof YAKUS_CONQUISTA)[number]

/** Nomes que a calculadora guarda na mão montada (romaji, iguais em todo idioma). */
const YAKU_DO_NOME: Record<string, YakuConquista> = {
  Riichi: 'riichi',
  Ippatsu: 'ippatsu',
  'Menzen Tsumo': 'menzen-tsumo',
  Pinfu: 'pinfu',
  Iipeikou: 'iipeikou',
  Iipeiko: 'iipeikou',
  Tanyao: 'tanyao',
  'Haitei Raoyue': 'haitei',
  'Houtei Raoyui': 'houtei',
  'Rinshan Kaihou': 'rinshan',
  Chankan: 'chankan',
  'Double Riichi': 'double-riichi',
  Chiitoitsu: 'chiitoitsu',
  Chanta: 'chanta',
  Ittsu: 'ittsu',
  'Ittsu (Sequência Pura)': 'ittsu',
  'Sanshoku Doujun': 'sanshoku-doujun',
  'Sanshoku Doukou': 'sanshoku-doukou',
  Toitoi: 'toitoi',
  Toitoihou: 'toitoi',
  'San Ankou': 'san-ankou',
  Sankantsu: 'sankantsu',
  Shousangen: 'shousangen',
  Honroutou: 'honroutou',
  Honitsu: 'honitsu',
  Junchan: 'junchan',
  Ryanpeikou: 'ryanpeikou',
  Ryanpeiko: 'ryanpeikou',
  Chinitsu: 'chinitsu',
}

/** Haku, Hatsu, Chun e os ventos da rodada e do assento contam como Yakuhai. */
export function yakuDoNome(nome: string): YakuConquista | null {
  if (/^(Yakuhai|Bakaze|Jikaze)\b/.test(nome)) return 'yakuhai'
  return YAKU_DO_NOME[nome] ?? null
}

export interface SituacaoPartidas {
  ron: number
  tsumo: number
  /** Ron e tsumo, também das partidas antigas que só guardam o resumo das mãos. */
  vitorias: number
  maiorPatamar: Patamar | null
  nagashi: number
  primeiros: number
  viradas: number
  yakus: readonly YakuConquista[]
  eclipse: { partidas: number; primeiros: number; sombras: number }
  /** Placares do MCR finalizados. */
  mcr: number
}

export const PARTIDAS_VAZIAS: SituacaoPartidas = {
  ron: 0,
  tsumo: 0,
  vitorias: 0,
  maiorPatamar: null,
  nagashi: 0,
  primeiros: 0,
  viradas: 0,
  yakus: [],
  eclipse: { partidas: 0, primeiros: 0, sombras: 0 },
  mcr: 0,
}

/** A situação logo depois de cada partida do "eu", da mais antiga à mais nova. */
export interface MarcoPartidas {
  data: string
  partidas: SituacaoPartidas
}

const dataDaPartida = (partida: Partida) => partida.finalizadaEm ?? partida.criadaEm

function cadeiraDe(partida: Partida, jogadorId: string): Cadeira | undefined {
  return cadeirasDaPartida(partida).find((cadeira) => partida.assentos[cadeira].jogadorId === jogadorId)
}

function maiorEntre(atual: Patamar | null, outro: Patamar | null): Patamar | null {
  if (!outro) return atual
  if (!atual) return outro
  return ORDEM_PATAMAR.indexOf(outro) > ORDEM_PATAMAR.indexOf(atual) ? outro : atual
}

/**
 * De virada: no começo da última mão, tinha menos pontos que todos os outros,
 * e terminou em 1º.
 */
function foiVirada(partida: Partida, eu: Cadeira): boolean {
  const maos = partida.eventos.filter(({ tipo }) => tipo !== 'riichi' && tipo !== 'legado')
  const ultima = maos[maos.length - 1]
  if (!ultima) return false
  const pontos = ultima.placarAntes.pontos
  return cadeirasDaPartida(partida).every((cadeira) => cadeira === eu || pontos[eu] < pontos[cadeira])
}

function somarPartida(atual: SituacaoPartidas, partida: Partida, eu: Cadeira): SituacaoPartidas {
  const contadores = contadoresDaPartida(partida)?.[eu]
  const resumo = resumoDasMaos(partida)
  const eclipse = partida.config.regrasCalculo?.eclipse === true
  const primeiro = partida.resultado?.find((linha) => linha.cadeira === eu)?.colocacao === 1

  let maiorPatamar = atual.maiorPatamar
  for (const mao of resumo?.maiores ?? []) {
    if (mao.cadeira === eu) maiorPatamar = maiorEntre(maiorPatamar, patamarDaMao(mao.han, mao.fu, mao.yakuman))
  }

  const yakus = new Set(atual.yakus)
  let sombras = 0
  let nagashi = 0
  for (const evento of partida.eventos ?? []) {
    const detalhe = evento.detalhe
    if (evento.tipo === 'ryukyoku' && detalhe?.nagashi?.includes(eu)) nagashi += 1
    if ((evento.tipo !== 'ron' && evento.tipo !== 'tsumo') || !detalhe?.vencedores?.includes(eu)) continue
    const montada = detalhe.maosMontadas?.find((mao) => mao.cadeira === eu)?.montada
    for (const [nome] of montada?.resultado.yaku ?? []) {
      const yaku = yakuDoNome(nome)
      if (yaku) yakus.add(yaku)
      if (nome === 'Sombra' && eclipse) sombras += 1
    }
  }

  return {
    ron: atual.ron + (contadores?.ron ?? 0),
    tsumo: atual.tsumo + (contadores?.tsumo ?? 0),
    vitorias: atual.vitorias + (resumo?.porCadeira[eu].vitorias ?? 0),
    maiorPatamar,
    nagashi: atual.nagashi + nagashi,
    primeiros: atual.primeiros + (primeiro ? 1 : 0),
    viradas: atual.viradas + (primeiro && foiVirada(partida, eu) ? 1 : 0),
    yakus: YAKUS_CONQUISTA.filter((yaku) => yakus.has(yaku)),
    eclipse: {
      partidas: atual.eclipse.partidas + (eclipse ? 1 : 0),
      primeiros: atual.eclipse.primeiros + (eclipse && primeiro ? 1 : 0),
      sombras: atual.eclipse.sombras + sombras,
    },
    mcr: atual.mcr,
  }
}

/**
 * As partidas finalizadas do "eu" (sem as mesas de W.O. não jogadas) e os
 * placares do MCR finalizados com ele na mesa, acumulados em ordem de data.
 */
export function historicoDasPartidas(
  partidas: readonly Partida[],
  euId: string | null,
  placaresMcr: readonly PlacarMcr[] = [],
): MarcoPartidas[] {
  if (!euId) return []
  const doRiichi = partidas
    .filter((partida) => partida.status === 'finalizada' && !partida.wo)
    .flatMap((partida) => {
      const eu = cadeiraDe(partida, euId)
      if (eu === undefined) return []
      return [{ data: dataDaPartida(partida), somar: (atual: SituacaoPartidas) => somarPartida(atual, partida, eu) }]
    })
  const doMcr = placaresMcr.flatMap((placar) =>
    placar.finalizadoEm && placar.jogadorIds.includes(euId)
      ? [{ data: placar.finalizadoEm, somar: (atual: SituacaoPartidas) => ({ ...atual, mcr: atual.mcr + 1 }) }]
      : [],
  )

  let atual = PARTIDAS_VAZIAS
  return [...doRiichi, ...doMcr]
    .sort((uma, outra) => uma.data.localeCompare(outra.data))
    .map(({ data, somar }) => {
      atual = somar(atual)
      return { data, partidas: atual }
    })
}
