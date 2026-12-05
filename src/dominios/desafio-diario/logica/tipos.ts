import type {
  Batida,
  Dificuldade,
  PerguntaDescarte,
  PerguntaDosYaku,
  PerguntaEsperas,
  PerguntaPontos,
  PerguntaShanten,
  PerguntaUkeire,
  RespostaTreino,
  RespostaYaku,
} from '@/dominios/centro-treinamento/logica/tipos'

/**
 * Formato do banco de desafios (`public/desafios/AAAA-MM.json`, spec
 * centro-treinamento.md, "Puzzle format"). O app lê só a mão e o contexto: a
 * resposta sai sempre do motor, como no Treino (o teste confere que o banco bate).
 */
interface Base {
  id: string
  dificuldade: Dificuldade
  /** Notação compacta ("77888m12334s666z"): 13 pedras, ou 14 no descarte e nas batidas. */
  mao: string
}

export interface DesafioResolucao extends Base {
  tipo: 'esperas' | 'shanten' | 'ukeire' | 'descarte'
}

/** Mão vencedora fechada com o contexto da batida, no formato da `Batida` do Treino. */
export interface DesafioBatida extends Base, Batida {
  tipo: 'yaku' | 'pontuacao'
}

export type Desafio = DesafioResolucao | DesafioBatida

export type TipoDesafio = Desafio['tipo']

export const ehBatida = (desafio: Desafio): desafio is DesafioBatida =>
  desafio.tipo === 'yaku' || desafio.tipo === 'pontuacao'

export interface ArquivoMes {
  versao: number
  mes: string
  dias: Record<string, Desafio[]>
}

/** O desafio de Yaku é a etapa dos Yaku do Calcular pontos, sozinha. */
export interface PerguntaYakuDesafio {
  tipo: 'yaku'
  dificuldade: Dificuldade
  mao: string
  batida: Batida
  yaku: PerguntaDosYaku
}

/** A pergunta de cada desafio, no formato das perguntas do Treino (para usar as mesmas telas). */
export type PerguntaDesafio =
  | PerguntaShanten
  | PerguntaEsperas
  | PerguntaUkeire
  | PerguntaDescarte
  | PerguntaPontos
  | PerguntaYakuDesafio

/** O shanten, as pedras marcadas, a pedra descartada, os Yaku e as doras, ou o han, o fu e o pagamento. */
export type RespostaDesafio = RespostaTreino | RespostaYaku

/** Certa vale 1, aceitável vale meio ponto. */
export type Resultado = 'certa' | 'aceitavel' | 'errada'

export interface RespostaGuardada {
  id: string
  resposta: RespostaDesafio
  resultado: Resultado
}

/** O dia jogado (spec: `riichi-desafio-v1`). */
export interface RegistroDia {
  /** Pontos, com meio ponto do aceitável. */
  acertos: number
  /** Tempo jogado até agora (só com a tela aberta). */
  tempoMs: number
  respostas: RespostaGuardada[]
  concluido: boolean
  /** Quantos desafios o dia tem (10, ou menos se o banco mudar). */
  total?: number
}

export type HistoricoDesafio = Record<string, RegistroDia>
