import type { ModoComPerguntas } from './sessao'

export type IdModoTreino =
  | 'shanten'
  | 'esperas'
  | 'ukeire'
  | 'descarte'
  | 'descarteIishanten'
  | 'yaku'
  | 'pontos'

export type NivelModo = 'iniciante' | 'intermediario' | 'avancado'

export interface ModoTreino {
  id: IdModoTreino
  icone: string
  nivel: NivelModo
  /** Minutos para uma sessão de 10 perguntas, só para a pessoa ter ideia. */
  minutos: number
  /** Mão curta de exemplo no cartão, em notação compacta. */
  exemplo: string
  /** Bloco do glossário do Guia de bolso (`data-secao`) aberto pelo "Ver no Guia". */
  secaoGuia?: string
  /** Modo que já tem perguntas. Os outros aparecem como "Em breve". */
  disponivel?: ModoComPerguntas
}

/** Trilha sugerida (spec centro-treinamento.md, Goal 1), na ordem de estudo. */
export const MODOS_TREINO: ModoTreino[] = [
  { id: 'shanten', icone: 'fa-stairs', nivel: 'iniciante', minutos: 3, exemplo: '2468m3579p', secaoGuia: 'esperas', disponivel: 'shanten' },
  { id: 'esperas', icone: 'fa-hourglass-half', nivel: 'iniciante', minutos: 4, exemplo: '3456s', secaoGuia: 'esperas', disponivel: 'esperas' },
  { id: 'ukeire', icone: 'fa-layer-group', nivel: 'intermediario', minutos: 5, exemplo: '24m68p', secaoGuia: 'esperas' },
  { id: 'descarte', icone: 'fa-hand-pointer', nivel: 'intermediario', minutos: 4, exemplo: '1z45m', secaoGuia: 'esperas' },
  { id: 'descarteIishanten', icone: 'fa-scale-balanced', nivel: 'avancado', minutos: 5, exemplo: '3445m', secaoGuia: 'esperas' },
  { id: 'yaku', icone: 'fa-star', nivel: 'intermediario', minutos: 5, exemplo: '234m234p234s' },
  { id: 'pontos', icone: 'fa-coins', nivel: 'avancado', minutos: 6, exemplo: '55z' },
]
