/**
 * Resposta de uma mão de batida do banco de desafios (Yaku e Pontuação) pelo
 * motor da Calculadora de Mão, só lendo dele. Usado pelo preencher-batidas.ts
 * e pelo teste que confere o banco.
 */
import { parseMao } from '../src/compartilhado/mahjong/notacao'
import { configuracaoPadrao } from '../src/compartilhado/mahjong/pontuacao/configuracao'
import { calcularMao } from '../src/dominios/calculadora-mao/logica/calculo-mao'
import type { Mao, VentoMao } from '../src/dominios/calculadora-mao/logica/tipos'

export interface BatidaDesafio {
  id: string
  tipo: 'yaku' | 'pontuacao'
  mao: string
  pedraVencedora: string
  vitoria: 'ron' | 'tsumo'
  ventoRodada: string
  ventoAssento: string
  oya: boolean
  riichi: boolean
  indicadorDora: string
  indicadorUra: string | null
  honba: number
  resposta: RespostaBatida | null
}

/** Ron: um jogador paga tudo. Tsumo: filho paga `ko` e o dealer paga `oya`, ou todos pagam `todos` (dealer bateu). */
export type Pagamento = { ron: number } | { ko: number; oya: number } | { todos: number }

export interface RespostaBatida {
  /** Num Yakuman, `han` é quantas vezes ele vale (duplo = 2) e `yakuman` fica ligado. */
  yaku: { nome: string; han: number; yakuman?: true }[]
  /** 0 nas mãos de Yakuman (o motor conta à parte, em `yakuman`). */
  han: number
  fu: number
  pontos: number
  pagamento: Pagamento
  /** Quantos Yakuman a mão vale, quando vale. */
  yakuman?: number
  /** Mangan, Haneman, Baiman, Sanbaiman ou Yakuman. */
  limite?: string
}

/** O motor chama de "Dora manual" a soma das doras dos indicadores. No banco, é só Dora. */
const NOMES = { 'Dora manual': 'Dora' } as Record<string, string>

export function respostaDaBatida(batida: BatidaDesafio): RespostaBatida {
  const pedras = parseMao(batida.mao)
  const ventoAssento = batida.ventoAssento[0] as VentoMao
  if (batida.oya !== (ventoAssento === '1')) throw new Error(`${batida.id}: oya não bate com o vento do assento`)
  const mao: Mao = {
    pedras,
    melds: [],
    indiceAgari: pedras.lastIndexOf(batida.pedraVencedora),
    agariMeld: null,
    agari: batida.vitoria,
    dora: [batida.indicadorDora],
    uradora: batida.indicadorUra ? [batida.indicadorUra] : [],
    descartes: [],
    doraManual: 0,
    uradoraManual: 0,
    honba: batida.honba,
    riichi: batida.riichi ? { duplo: false, ippatsu: false } : null,
    bencao: false,
    ultimaPedra: false,
    kan: false,
    ventoRodada: batida.ventoRodada[0] as VentoMao,
    ventoAssento,
  }
  const resultado = calcularMao(mao, configuracaoPadrao)
  if (resultado.agari === null || resultado.semYaku || mao.indiceAgari < 0) {
    throw new Error(`${batida.id}: o motor não fecha ${batida.mao} com Yaku`)
  }
  const pagamento: Pagamento =
    resultado.agari === 'ron'
      ? { ron: resultado.pontos.total }
      : batida.oya
        ? { todos: resultado.pontos.oya.ko }
        : { ko: resultado.pontos.ko.ko, oya: resultado.pontos.ko.oya }
  return {
    yaku: resultado.yaku.map(([nome, han, yakuman]) => ({
      nome: NOMES[nome] ?? nome,
      han,
      ...(yakuman ? { yakuman: true as const } : {}),
    })),
    han: resultado.han,
    fu: resultado.fu,
    pontos: resultado.pontos.total,
    pagamento,
    ...(resultado.yakuman > 0 ? { yakuman: resultado.yakuman } : {}),
    ...(resultado.nome ? { limite: resultado.nome } : {}),
  }
}
