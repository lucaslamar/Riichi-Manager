import { ORDEM_PATAMAR, type Patamar } from '@/dominios/centerpiece/logica/resumoPartida'
import { dataLocal, FONTES_XP, type EventoXp } from '@/dominios/gamificacao/logica/xp'
import { ESPERAS_MAO_SALVA, type EsperaMaoSalva, type MaoSalva } from './maosSalvas'

/**
 * "Seu jogo" (spec gamificacao.md Goal 7, passo 27): números das mãos salvas
 * como Partida real. As de Estudo ficam só na lista (decisão do usuário em 07/12/2026).
 */
export const YAKU_FREQUENTES = 5

export interface YakuContado {
  nome: string
  vezes: number
}

export interface SeuJogo {
  maos: number
  /** Frações de 0 a 1. */
  tsumo: number
  riichi: number
  fechadas: number
  /** Só das mãos que não são Yakuman, que não têm han (null quando todas são). */
  hanMedio: number | null
  pontosMedios: number
  doraMedia: number
  frequentes: YakuContado[]
  /** O Yaku de mais han que a pessoa já fez (Yakuman primeiro), e no empate o que apareceu menos. */
  maisRaro: string | null
  esperas: Record<EsperaMaoSalva, number>
  maior: MaoSalva
  manganOuMais: number
  hanemanOuMais: number
  yakuman: number
}

export const maosDePartidaReal = (maos: readonly MaoSalva[]) =>
  maos.filter((mao) => mao.tipo === 'real')

const ehAberta = (mao: MaoSalva) => mao.melds.some((meld) => meld.tipo !== 'ankan')
const media = (valores: readonly number[]) =>
  valores.length === 0 ? 0 : valores.reduce((soma, valor) => soma + valor, 0) / valores.length
const fracao = (maos: readonly MaoSalva[], teste: (mao: MaoSalva) => boolean) =>
  maos.filter(teste).length / maos.length
const noMinimo = (limite: Patamar | undefined, piso: Patamar) =>
  limite !== undefined && ORDEM_PATAMAR.indexOf(limite) >= ORDEM_PATAMAR.indexOf(piso)

/** Os números de "Seu jogo", ou null sem mão de partida real. */
export function seuJogo(todas: readonly MaoSalva[]): SeuJogo | null {
  const maos = maosDePartidaReal(todas)
  if (maos.length === 0) return null

  const vezes = new Map<string, number>()
  const valor = new Map<string, number>()
  for (const mao of maos) {
    for (const yaku of mao.yaku) {
      vezes.set(yaku.nome, (vezes.get(yaku.nome) ?? 0) + 1)
      const han = yaku.yakuman ? 13 * yaku.han : yaku.han
      valor.set(yaku.nome, Math.max(valor.get(yaku.nome) ?? 0, han))
    }
  }
  const contados = [...vezes].map(([nome, quantas]) => ({ nome, vezes: quantas }))
  const frequentes = [...contados].sort((a, b) => b.vezes - a.vezes).slice(0, YAKU_FREQUENTES)
  const raro = [...contados].sort(
    (a, b) => (valor.get(b.nome) ?? 0) - (valor.get(a.nome) ?? 0) || a.vezes - b.vezes,
  )[0]

  const esperas = Object.fromEntries(ESPERAS_MAO_SALVA.map((espera) => [espera, 0])) as Record<
    EsperaMaoSalva,
    number
  >
  for (const mao of maos) esperas[mao.espera] += 1

  const comHan = maos.filter((mao) => mao.limite !== 'yakuman')
  return {
    maos: maos.length,
    tsumo: fracao(maos, (mao) => mao.vitoria === 'tsumo'),
    riichi: fracao(maos, (mao) => mao.riichi),
    fechadas: fracao(maos, (mao) => !ehAberta(mao)),
    hanMedio: comHan.length > 0 ? media(comHan.map((mao) => mao.han)) : null,
    pontosMedios: media(maos.map((mao) => mao.pontos)),
    doraMedia: media(maos.map((mao) => mao.dora + mao.uraDora + mao.akaDora)),
    frequentes,
    maisRaro: raro?.nome ?? null,
    esperas,
    maior: maos.reduce((maior, mao) => (mao.pontos > maior.pontos ? mao : maior)),
    manganOuMais: maos.filter((mao) => noMinimo(mao.limite, 'mangan')).length,
    hanemanOuMais: maos.filter((mao) => noMinimo(mao.limite, 'haneman')).length,
    yakuman: maos.filter((mao) => mao.limite === 'yakuman').length,
  }
}

/** XP das mãos salvas (spec gamificacao.md Goal 7), só as de Partida real. */
export const XP_MAO_SALVA = {
  salva: 10,
  mangan: 20,
  haneman: 30,
  baiman: 40,
  sanbaiman: 60,
  yakuman: 150,
  yakuNovo: 25,
  ryanmen: 5,
} as const

/** Mesmas pedras no mesmo dia: salvar de novo (ou apagar e salvar) não dá XP outra vez. */
export function assinaturaDaMaoSalva(mao: MaoSalva): string {
  const chamadas = mao.melds.map((meld) => `${meld.tipo}${meld.pedras}`).join(',')
  return `${dataLocal(new Date(mao.data))}|${mao.pedras}|${mao.pedraVencedora}|${chamadas}`
}

/**
 * Os eventos de XP de uma mão salva, todos na fonte com limite de 100 por dia.
 * O Yaku novo vale uma vez por Yaku, para sempre.
 */
export function eventosDaMaoSalva(mao: MaoSalva): EventoXp[] {
  if (mao.tipo !== 'real') return []
  const fonte = FONTES_XP.maoSalva
  const assinatura = assinaturaDaMaoSalva(mao)
  return [
    { fonte, chave: assinatura, xp: XP_MAO_SALVA.salva },
    ...(mao.limite
      ? [{ fonte, chave: `${assinatura}:patamar`, xp: XP_MAO_SALVA[mao.limite] }]
      : []),
    ...mao.yaku.map((yaku) => ({ fonte, chave: `yaku:${yaku.nome}`, xp: XP_MAO_SALVA.yakuNovo })),
    ...(mao.espera === 'ryanmen'
      ? [{ fonte, chave: `${assinatura}:ryanmen`, xp: XP_MAO_SALVA.ryanmen }]
      : []),
  ]
}
