/** Fácil, Médio e Difícil. */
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

/** Pedras que podem aparecer na mão (como no Practice do mjlab): todas, sem honras ou só man e pin. */
export type PedrasTreino = 'todas' | 'semHonras' | 'doisNaipes'

export const PEDRAS_TREINO: PedrasTreino[] = ['todas', 'semHonras', 'doisNaipes']

/** Ajustes de cada modo, salvos no aparelho. */
export interface AjustesTreino {
  dificuldade: Dificuldade
  pedras: PedrasTreino
}

export const AJUSTES_PADRAO: AjustesTreino = { dificuldade: 1, pedras: 'todas' }

/** Mão da base (pronta no app) ou gerada e guardada no aparelho, com a dificuldade em que entrou. */
export interface MaoBase {
  mao: string
  dificuldade: Dificuldade
}
