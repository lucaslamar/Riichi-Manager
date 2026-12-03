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

/** Mão pronta e o contexto da batida, no mesmo formato das batidas do banco de desafios. */
export interface Batida {
  /** As 14 pedras, com a vencedora ("0" é o 5 vermelho). */
  mao: string
  pedraVencedora: string
  vitoria: 'ron' | 'tsumo'
  ventoRodada: string
  ventoAssento: string
  riichi: boolean
  indicadorDora: string
  indicadorUra: string | null
  honba: number
}

/** Ron: um jogador paga tudo. Tsumo: filho paga `ko` e o dealer paga `oya`, ou todos pagam `todos` (dealer bateu). */
export type Pagamento = { ron: number } | { ko: number; oya: number } | { todos: number }

/** Marcar os Yaku e contar Dora, Ura-dora e Aka dora. Só vale com tudo certo. */
export interface RespostaYaku {
  /** Ids do motor da Calculadora ("Menzen Tsumo"), sem as doras. */
  yaku: string[]
  dora: number
  ura: number
  aka: number
}

/** Reconhecer Yaku: a lista tem os Yaku da mão misturados com parecidos (decisão do usuário em 03/12/2026). */
export interface PerguntaYaku {
  tipo: 'yaku'
  dificuldade: Dificuldade
  mao: string
  batida: Batida
  resposta: RespostaYaku
  /** Yaku da lista, na ordem de estudo. */
  opcoes: string[]
  /** Yaku do motor com o han de cada um, para a correção. */
  yakuComHan: [string, number][]
  han: number
  fu: number
}

/** Um valor possível da mão: o han, o fu, o patamar (Mangan e acima) e o que cada um paga. */
export interface OpcaoPontos {
  han: number
  fu: number
  limite: string | null
  pagamento: Pagamento
}

/** Calcular pontos: escolher entre 4 valores, a resposta é a posição do certo. */
export interface PerguntaPontos {
  tipo: 'pontos'
  dificuldade: Dificuldade
  mao: string
  batida: Batida
  resposta: number
  opcoes: OpcaoPontos[]
  yakuComHan: [string, number][]
}

export type PerguntaTreino =
  | PerguntaShanten
  | PerguntaEsperas
  | PerguntaUkeire
  | PerguntaDescarte
  | PerguntaYaku
  | PerguntaPontos

/** O que a pessoa respondeu: o shanten ou o valor escolhido, as pedras marcadas, a pedra descartada ou os Yaku. */
export type RespostaTreino = number | string[] | string | RespostaYaku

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
