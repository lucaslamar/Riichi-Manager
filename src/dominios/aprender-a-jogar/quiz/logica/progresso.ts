import { embaralhar, todosOsNiveis, type BancoQuiz, type CapituloQuiz, type NivelQuiz, type PerguntaQuiz } from './banco'
import { porcentagem, type RespostaQuiz } from './rodada'

/**
 * Progressão do Quiz (spec quiz.md Goals 4 e 5), pura: o que está aberto, as
 * estrelas, o Teste Geral e os erros para revisar. Quem lê e grava é `persistencia/progressoQuizLocal.ts`.
 */

/** Porcentagem para passar no nível e no Teste Geral. */
export const PARA_PASSAR = 70
/** 1, 2 e 3 estrelas: 70%, 90% e 100% (decisão do usuário em 08/12/2026). */
export const FAIXAS_ESTRELAS = [70, 90, 100] as const
/** Perguntas sorteadas do nível em cada rodada (pedido do usuário em 08/12/2026: 16 no banco, 8 por vez). */
export const PERGUNTAS_POR_RODADA = 8
/** Perguntas sorteadas do capítulo no Teste Geral. */
export const PERGUNTAS_TESTE_GERAL = 8

export type Estrelas = 0 | 1 | 2 | 3

export interface ProgressoNivel {
  /** Melhor porcentagem de acerto no nível (0 a 100). */
  melhor: number
  estrelas: Estrelas
}

export interface ProgressoTeste {
  melhor: number
  passou: boolean
}

export interface ProgressoQuiz {
  versao: 1
  /** Por id do nível ("1-1"). */
  niveis: Record<string, ProgressoNivel>
  /** Teste Geral por id do capítulo ("1"). */
  testes: Record<string, ProgressoTeste>
  /** Todas as respostas dadas no Quiz, para a taxa de acerto. */
  respondidas: number
  acertos: number
  /** Ids das perguntas erradas e ainda não acertadas de novo, para o Revisar erros. */
  erros: string[]
}

export const PROGRESSO_VAZIO: ProgressoQuiz = { versao: 1, niveis: {}, testes: {}, respondidas: 0, acertos: 0, erros: [] }

export function estrelasDa(porcento: number): Estrelas {
  return FAIXAS_ESTRELAS.filter((faixa) => porcento >= faixa).length as Estrelas
}

export const passou = (porcento: number) => porcento >= PARA_PASSAR

export const nivelPassou = (progresso: ProgressoQuiz, nivel: string) => passou(progresso.niveis[nivel]?.melhor ?? 0)

/** O nível abre quando o anterior (na ordem de todos os capítulos) passou com 70%. O primeiro está sempre aberto. */
export function nivelAberto(banco: BancoQuiz, progresso: ProgressoQuiz, nivel: string): boolean {
  const niveis = todosOsNiveis(banco)
  const posicao = niveis.findIndex((item) => item.id === nivel)
  if (posicao <= 0) return posicao === 0
  return nivelPassou(progresso, niveis[posicao - 1].id)
}

/** O Teste Geral abre quando todos os níveis do capítulo passaram. Ele não trava o capítulo seguinte. */
export const testeAberto = (progresso: ProgressoQuiz, capitulo: CapituloQuiz) =>
  capitulo.niveis.every((nivel) => nivelPassou(progresso, nivel.id))

/** Capítulo aberto: o primeiro nível dele está aberto. */
export const capituloAberto = (banco: BancoQuiz, progresso: ProgressoQuiz, capitulo: CapituloQuiz) =>
  capitulo.niveis.length > 0 && nivelAberto(banco, progresso, capitulo.niveis[0].id)

/** Rodada do nível: 8 perguntas sorteadas dele (ou todas, se tiver menos), em ordem sorteada. */
export function perguntasDoNivel(nivel: NivelQuiz, aleatorio: () => number = Math.random): PerguntaQuiz[] {
  return embaralhar(nivel.perguntas, aleatorio).slice(0, PERGUNTAS_POR_RODADA)
}

/** 8 perguntas sorteadas de todos os níveis do capítulo (ou todas, se tiver menos), em ordem sorteada. */
export function perguntasDoTeste(capitulo: CapituloQuiz, aleatorio: () => number = Math.random): PerguntaQuiz[] {
  const todas = capitulo.niveis.flatMap((nivel) => nivel.perguntas)
  return embaralhar(todas, aleatorio).slice(0, PERGUNTAS_TESTE_GERAL)
}

/**
 * Uma resposta, em qualquer rodada: conta na taxa de acerto, e a pergunta
 * errada entra nos erros e sai deles quando é acertada.
 */
export function registrarResposta(progresso: ProgressoQuiz, { id, certa }: RespostaQuiz): ProgressoQuiz {
  const semEla = progresso.erros.filter((erro) => erro !== id)
  return {
    ...progresso,
    respondidas: progresso.respondidas + 1,
    acertos: progresso.acertos + (certa ? 1 : 0),
    erros: certa ? semEla : [...semEla, id],
  }
}

/** Revisar erros: as perguntas erradas dos capítulos abertos, na ordem em que foram erradas. */
export function perguntasParaRevisar(banco: BancoQuiz, progresso: ProgressoQuiz): PerguntaQuiz[] {
  const abertas = new Map(
    banco.capitulos
      .filter((capitulo) => capituloAberto(banco, progresso, capitulo))
      .flatMap((capitulo) => capitulo.niveis.flatMap((nivel) => nivel.perguntas))
      .map((pergunta) => [pergunta.id, pergunta]),
  )
  return progresso.erros.flatMap((id) => abertas.get(id) ?? [])
}

/** Fim da rodada de um nível: guarda a melhor porcentagem e as estrelas (nunca baixa). */
export function registrarNivel(progresso: ProgressoQuiz, nivel: NivelQuiz, respostas: readonly RespostaQuiz[]): ProgressoQuiz {
  const porcento = porcentagem(respostas)
  const antes = progresso.niveis[nivel.id]
  const melhor = Math.max(antes?.melhor ?? 0, porcento)
  return { ...progresso, niveis: { ...progresso.niveis, [nivel.id]: { melhor, estrelas: estrelasDa(melhor) } } }
}

/** Fim do Teste Geral do capítulo: melhor porcentagem e se já passou alguma vez. */
export function registrarTeste(progresso: ProgressoQuiz, capitulo: CapituloQuiz, respostas: readonly RespostaQuiz[]): ProgressoQuiz {
  const porcento = porcentagem(respostas)
  const chave = String(capitulo.id)
  const antes = progresso.testes[chave]
  return {
    ...progresso,
    testes: {
      ...progresso.testes,
      [chave]: { melhor: Math.max(antes?.melhor ?? 0, porcento), passou: (antes?.passou ?? false) || passou(porcento) },
    },
  }
}

/** Para o Resumo do Perfil: níveis passados e estrelas, sobre o total do banco, e a taxa de acerto. */
export function resumoDoQuiz(banco: BancoQuiz, progresso: ProgressoQuiz) {
  const niveis = todosOsNiveis(banco)
  return {
    niveisConcluidos: niveis.filter((nivel) => nivelPassou(progresso, nivel.id)).length,
    niveis: niveis.length,
    estrelas: niveis.reduce((soma, nivel) => soma + (progresso.niveis[nivel.id]?.estrelas ?? 0), 0),
    estrelasPossiveis: niveis.length * 3,
    /** null sem nenhuma resposta. */
    taxaDeAcerto: progresso.respondidas === 0 ? null : Math.round((progresso.acertos / progresso.respondidas) * 100),
  }
}

const ehObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor)
const numeroOuZero = (valor: unknown) => (typeof valor === 'number' && Number.isFinite(valor) && valor >= 0 ? valor : 0)

/** Lê o progresso salvo campo a campo. Devolve null quando não é um progresso do Quiz. */
export function interpretarProgressoQuiz(valor: unknown): ProgressoQuiz | null {
  if (!ehObjeto(valor) || valor.versao !== 1) return null
  const niveis: Record<string, ProgressoNivel> = {}
  for (const [id, nivel] of Object.entries(ehObjeto(valor.niveis) ? valor.niveis : {})) {
    if (!ehObjeto(nivel)) continue
    const melhor = Math.min(100, numeroOuZero(nivel.melhor))
    niveis[id] = { melhor, estrelas: estrelasDa(melhor) }
  }
  const testes: Record<string, ProgressoTeste> = {}
  for (const [id, teste] of Object.entries(ehObjeto(valor.testes) ? valor.testes : {})) {
    if (!ehObjeto(teste)) continue
    const melhor = Math.min(100, numeroOuZero(teste.melhor))
    testes[id] = { melhor, passou: teste.passou === true || passou(melhor) }
  }
  const respondidas = numeroOuZero(valor.respondidas)
  // Progresso de antes do passo 10 não tem os erros.
  const erros = Array.isArray(valor.erros) ? valor.erros.filter((id): id is string => typeof id === 'string') : []
  return {
    versao: 1,
    niveis,
    testes,
    respondidas,
    acertos: Math.min(respondidas, numeroOuZero(valor.acertos)),
    erros: [...new Set(erros)],
  }
}
