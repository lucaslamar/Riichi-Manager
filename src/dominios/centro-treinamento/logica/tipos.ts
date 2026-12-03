/** Fácil, Médio e Difícil: medida de cada mão (vale o XP do acerto), não um ajuste. */
export type Dificuldade = 1 | 2 | 3

export const DIFICULDADES: Dificuldade[] = [1, 2, 3]

export type FormaMaisProxima = 'normal' | 'chiitoitsu' | 'kokushi'

/** Mão em notação compacta ("77888m12334s666z"), sempre fechada. */
export interface PerguntaShanten {
  tipo: 'shanten'
  dificuldade: Dificuldade
  mao: string
  resposta: number
  forma: FormaMaisProxima
}

export interface PerguntaEsperas {
  tipo: 'esperas'
  dificuldade: Dificuldade
  mao: string
  /** Todas as pedras que completam a mão, no código mpsz ("2s"). */
  resposta: string[]
}

/** Pedras úteis: 13 pedras em 1-shanten, marcar todas as que baixam o shanten. */
export interface PerguntaUkeire {
  tipo: 'ukeire'
  dificuldade: Dificuldade
  mao: string
  /** Pedras que baixam o shanten, no código mpsz. */
  resposta: string[]
  /** Quantas dessas pedras ainda restam (4 menos as da mão). */
  total: number
}

/** Um descarte da mão de 14: o shanten que fica e quantas pedras úteis sobram (o total do ukeire). */
export interface OpcaoTreinoDescarte {
  pedra: string
  shanten: number
  total: number
}

/**
 * Melhor descarte e Descarte iishanten: 14 pedras, tocar a que sai. Melhor é a de
 * menor shanten e mais pedras úteis. Aceitável é a de mesmo shanten com até 2
 * pedras úteis a menos (a regra do banco de desafios).
 */
export interface PerguntaDescarte {
  tipo: 'descarte' | 'descarteIishanten'
  dificuldade: Dificuldade
  mao: string
  /** As melhores (mais de uma quando empatam). */
  resposta: string[]
  aceitaveis: string[]
  /** Todos os descartes, do melhor ao pior. */
  opcoes: OpcaoTreinoDescarte[]
}

export type PerguntaTreino = PerguntaShanten | PerguntaEsperas | PerguntaUkeire | PerguntaDescarte

/** O que a pessoa respondeu: o shanten escolhido, as pedras marcadas ou a pedra descartada. */
export type RespostaTreino = number | string[] | string

/** Acerto inteiro, meio acerto (descarte aceitável) ou erro. */
export type NotaTreino = 1 | 0.5 | 0

/** Pedras que podem aparecer na mão (como no Practice do mjlab): todas, sem honras, só man e pin ou um naipe só. */
export type PedrasTreino = 'todas' | 'semHonras' | 'doisNaipes' | 'umNaipe'

export const PEDRAS_TREINO: PedrasTreino[] = ['todas', 'semHonras', 'doisNaipes', 'umNaipe']

/**
 * Ajustes de cada modo, salvos no aparelho. Sem dificuldade (decisão do usuário
 * em 03/12/2026): as mãos vêm misturadas, e cada uma tem a sua.
 */
export interface AjustesTreino {
  pedras: PedrasTreino
}

export const AJUSTES_PADRAO: AjustesTreino = { pedras: 'todas' }

/** Mão da base (pronta no app) ou gerada e guardada no aparelho. A resposta e a dificuldade saem do motor. */
export interface MaoBase {
  mao: string
}
