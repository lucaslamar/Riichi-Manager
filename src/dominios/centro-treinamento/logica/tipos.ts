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

export type PerguntaTreino = PerguntaShanten | PerguntaEsperas

/** O que a pessoa respondeu: o shanten escolhido ou as pedras marcadas. */
export type RespostaTreino = number | string[]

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
