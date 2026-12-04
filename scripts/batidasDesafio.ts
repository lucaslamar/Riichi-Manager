/**
 * Resposta de uma mão de batida do banco de desafios (Yaku e Pontuação) pelo
 * motor da Calculadora de Mão, só lendo dele (pelo mesmo caminho do Treino de
 * Yaku e Pontos). Usado pelo preencher-batidas.ts e pelo teste que confere o banco.
 */
import {
  ehOya,
  maoDaCalculadora,
  pagamentoDoResultado,
  resultadoDaBatida,
} from '../src/dominios/centro-treinamento/logica/batida'
import type { Batida, Pagamento } from '../src/dominios/centro-treinamento/logica/tipos'

export type { Pagamento }

export interface BatidaDesafio extends Batida {
  id: string
  tipo: 'yaku' | 'pontuacao'
  oya: boolean
  resposta: RespostaBatida | null
}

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
  if (batida.oya !== ehOya(batida)) throw new Error(`${batida.id}: oya não bate com o vento do assento`)
  const resultado = resultadoDaBatida(batida)
  if (resultado.agari === null || resultado.semYaku || maoDaCalculadora(batida).indiceAgari < 0) {
    throw new Error(`${batida.id}: o motor não fecha ${batida.mao} com Yaku`)
  }
  return {
    yaku: resultado.yaku.map(([nome, han, yakuman]) => ({
      nome: NOMES[nome] ?? nome,
      han,
      ...(yakuman ? { yakuman: true as const } : {}),
    })),
    han: resultado.han,
    fu: resultado.fu,
    pontos: resultado.pontos.total,
    pagamento: pagamentoDoResultado(resultado, batida.oya),
    ...(resultado.yakuman > 0 ? { yakuman: resultado.yakuman } : {}),
    ...(resultado.nome ? { limite: resultado.nome } : {}),
  }
}
