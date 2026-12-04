import type { ConfiguracaoCalculo, ResultadoMao } from '@/compartilhado/mahjong/pontuacao'
import { usouDoraFlamejante } from '@/dominios/calculadora-mao/logica/calculo-mao'
import type { Mao } from '@/dominios/calculadora-mao/logica/tipos'
import { YAKUS_LOCAIS } from '@/dominios/calculadora-mao/logica/yakusLocais'
import { cadeirasDaPartida, type Cadeira, type Partida } from '@/dominios/centerpiece/logica/partida'
import type { MaoMinha } from '@/dominios/perfil/logica/perfil'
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
 * saem de mão montada na calculadora, que guarda a lista de Yaku. As mãos que a
 * pessoa marca como sua em "De quem é a mão?" na calculadora também contam para tudo
 * (pedido do usuário em 03/12/2026), menos as vitórias e as colocações.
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

/** O id do Yaku local pelo nome que a calculadora guarda na mão. */
const LOCAL_DO_NOME = new Map(YAKUS_LOCAIS.map((yaku) => [yaku.nome, yaku.id]))

export const IDS_YAKUS_LOCAIS = YAKUS_LOCAIS.map((yaku) => yaku.id)

/** O que uma mão batida do Riichi rende para as conquistas, guardado em `MaoMinha`. */
export type ResumoMaoRiichi = Pick<MaoMinha, 'yakus' | 'locais' | 'patamar' | 'honba' | 'flamejante'>

/** A mão pode faltar nas partidas antigas, que só guardavam o resultado. */
export function resumirMaoRiichi(
  mao: Mao | undefined,
  resultado: ResultadoMao,
  regras?: ConfiguracaoCalculo,
): ResumoMaoRiichi {
  const nomes = (resultado.yaku ?? []).map(([nome]) => nome)
  const yakus = [...new Set(nomes.flatMap((nome) => yakuDoNome(nome) ?? []))]
  const locais = [...new Set(nomes.flatMap((nome) => LOCAL_DO_NOME.get(nome) ?? []))]
  const patamar = patamarDaMao(resultado.han, resultado.fu, resultado.yakuman)
  return {
    yakus,
    locais,
    ...(patamar ? { patamar } : {}),
    honba: mao?.honba ?? 0,
    flamejante: mao && regras ? usouDoraFlamejante(mao, regras) : false,
  }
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
  /** Mãos em que você é a dona em "De quem é a mão?" na calculadora (Riichi e MCR). */
  maos: number
  yakusLocais: readonly string[]
  /** O maior honba numa mão vencida. */
  maiorHonba: number
  /** Mãos vencidas em que a Dora flamejante contou. */
  flamejante: number
  /** O maior fan numa mão vencida do MCR (placar ou calculadora). */
  maiorFanMcr: number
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
  maos: 0,
  yakusLocais: [],
  maiorHonba: 0,
  flamejante: 0,
  maiorFanMcr: 0,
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
  const locais = new Set(atual.yakusLocais)
  let maiorHonba = atual.maiorHonba
  let flamejante = 0
  let sombras = 0
  let nagashi = 0
  for (const evento of partida.eventos ?? []) {
    const detalhe = evento.detalhe
    if (evento.tipo === 'ryukyoku' && detalhe?.nagashi?.includes(eu)) nagashi += 1
    if ((evento.tipo !== 'ron' && evento.tipo !== 'tsumo') || !detalhe?.vencedores?.includes(eu)) continue
    maiorHonba = Math.max(maiorHonba, evento.rodada?.honba ?? 0)
    const montada = detalhe.maosMontadas?.find((mao) => mao.cadeira === eu)?.montada
    if (!montada) continue
    const resumoMao = resumirMaoRiichi(montada.mao, montada.resultado, montada.regras)
    resumoMao.yakus?.forEach((yaku) => yakus.add(yaku as YakuConquista))
    resumoMao.locais?.forEach((local) => locais.add(local))
    if (resumoMao.flamejante) flamejante += 1
    if (eclipse && montada.resultado.yaku.some(([nome]) => nome === 'Sombra')) sombras += 1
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
    maos: atual.maos,
    yakusLocais: IDS_YAKUS_LOCAIS.filter((id) => locais.has(id)),
    maiorHonba,
    flamejante: atual.flamejante + flamejante,
    maiorFanMcr: atual.maiorFanMcr,
  }
}

const ehPatamar = (valor: string | undefined): Patamar | null =>
  ORDEM_PATAMAR.includes(valor as Patamar) ? (valor as Patamar) : null

/** Uma mão sua em "De quem é a mão?" na calculadora. */
function somarMaoMinha(atual: SituacaoPartidas, mao: MaoMinha): SituacaoPartidas {
  const yakus = new Set<string>([...atual.yakus, ...(mao.yakus ?? [])])
  const locais = new Set([...atual.yakusLocais, ...(mao.locais ?? [])])
  return {
    ...atual,
    maos: atual.maos + 1,
    maiorPatamar: maiorEntre(atual.maiorPatamar, ehPatamar(mao.patamar)),
    yakus: YAKUS_CONQUISTA.filter((yaku) => yakus.has(yaku)),
    yakusLocais: IDS_YAKUS_LOCAIS.filter((id) => locais.has(id)),
    maiorHonba: Math.max(atual.maiorHonba, mao.honba ?? 0),
    flamejante: atual.flamejante + (mao.flamejante ? 1 : 0),
    maiorFanMcr: Math.max(atual.maiorFanMcr, mao.fan ?? 0),
  }
}

/** O maior fan que o "eu" venceu num placar do MCR. */
function maiorFanDoPlacar(placar: PlacarMcr, euId: string): number {
  return placar.maos.reduce(
    (maior, mao) => (mao.tipo === 'vitoria' && placar.jogadorIds[mao.vencedor] === euId ? Math.max(maior, mao.fan) : maior),
    0,
  )
}

/**
 * As partidas finalizadas do "eu" (sem as mesas de W.O. não jogadas), os
 * placares do MCR finalizados com ele na mesa e as mãos marcadas como "Essa
 * mão é minha", acumulados em ordem de data. As mãos marcadas valem mesmo sem "eu".
 */
export function historicoDasPartidas(
  partidas: readonly Partida[],
  euId: string | null,
  placaresMcr: readonly PlacarMcr[] = [],
  maosMinhas: readonly MaoMinha[] = [],
): MarcoPartidas[] {
  const doRiichi = partidas
    .filter((partida) => partida.status === 'finalizada' && !partida.wo)
    .flatMap((partida) => {
      const eu = euId ? cadeiraDe(partida, euId) : undefined
      if (eu === undefined) return []
      return [{ data: dataDaPartida(partida), somar: (atual: SituacaoPartidas) => somarPartida(atual, partida, eu) }]
    })
  const doMcr = placaresMcr.flatMap((placar) =>
    euId && placar.finalizadoEm && placar.jogadorIds.includes(euId)
      ? [
          {
            data: placar.finalizadoEm,
            somar: (atual: SituacaoPartidas) => ({
              ...atual,
              mcr: atual.mcr + 1,
              maiorFanMcr: Math.max(atual.maiorFanMcr, maiorFanDoPlacar(placar, euId)),
            }),
          },
        ]
      : [],
  )
  const dasMaos = maosMinhas.map((mao) => ({ data: mao.data, somar: (atual: SituacaoPartidas) => somarMaoMinha(atual, mao) }))

  let atual = PARTIDAS_VAZIAS
  return [...doRiichi, ...doMcr, ...dasMaos]
    .sort((uma, outra) => uma.data.localeCompare(outra.data))
    .map(({ data, somar }) => {
      atual = somar(atual)
      return { data, partidas: atual }
    })
}
