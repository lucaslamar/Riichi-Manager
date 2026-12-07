import type { ModoComPerguntas } from './sessao'

export type IdModoTreino =
  | 'shanten'
  | 'esperas'
  | 'ukeire'
  | 'descarte'
  | 'descarteIishanten'
  | 'pontos'
  | 'simulador'

export interface ModoTreino {
  id: IdModoTreino
  icone: string
  /** Bloco do glossário do Guia de bolso (`data-secao`) aberto pelo "Ver no Guia" da ajuda. */
  secaoGuia?: string
  /** Modo que já tem perguntas. Os outros aparecem como "Em breve". */
  disponivel?: ModoComPerguntas
}

/** Modos do Treino (spec centro-treinamento.md, Goal 1), na ordem de estudo. */
export const MODOS_TREINO: ModoTreino[] = [
  { id: 'shanten', icone: 'fa-stairs', secaoGuia: 'esperas', disponivel: 'shanten' },
  { id: 'esperas', icone: 'fa-hourglass-half', secaoGuia: 'esperas', disponivel: 'esperas' },
  { id: 'ukeire', icone: 'fa-layer-group', secaoGuia: 'esperas', disponivel: 'ukeire' },
  { id: 'descarte', icone: 'fa-hand-pointer', secaoGuia: 'esperas', disponivel: 'descarte' },
  { id: 'descarteIishanten', icone: 'fa-scale-balanced', secaoGuia: 'esperas', disponivel: 'descarteIishanten' },
  { id: 'pontos', icone: 'fa-coins', disponivel: 'pontos' },
]

/** Simulador de eficiência (spec simulador.md): joga a mão inteira, sem perguntas. */
export const MODO_SIMULADOR: ModoTreino = { id: 'simulador', icone: 'fa-chess-board', secaoGuia: 'esperas' }
