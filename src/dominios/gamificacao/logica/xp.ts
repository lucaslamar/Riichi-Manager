import type { PerfilJogador } from '@/dominios/perfil/logica/perfil'

/**
 * Fontes de XP (spec gamificacao.md Goal 3). Fonte nova entra aqui com um id,
 * o XP e, se precisar, um limite por dia.
 */
export interface FonteXp {
  id: string
  xp: number
  /** XP máximo por dia (data local) vindo desta fonte. */
  limiteDiario?: number
}

export const FONTES_XP = {
  /** Módulo do Tutorial concluído pela primeira vez. */
  tutorialModulo: { id: 'tutorial-modulo', xp: 5 },
  // O Tutorial não tem mais perguntas (decisão do usuário em 03/12/2026). O XP
  // já ganho com elas (eventos 'tutorial-pergunta:…') fica no perfil, e esse
  // id não deve ser usado de novo.
  /** Quiz: primeiro acerto da pergunta, `xp: 10 × dificuldade`, chave = id da pergunta. */
  quizAcerto: { id: 'quiz-acerto', xp: 10 },
  /** Quiz: acerto de pergunta já acertada antes, até 50 por dia (decisão do usuário em 08/12/2026). */
  quizRepeticao: { id: 'quiz-repeticao', xp: 2, limiteDiario: 50 },
  /** Quiz: cada estrela do nível na primeira vez, `xp: 10 × estrela` (10, 20 e 30). */
  quizEstrela: { id: 'quiz-estrela', xp: 10 },
  /** Quiz: Teste Geral do capítulo passado (70%), uma vez por capítulo. */
  quizTesteGeral: { id: 'quiz-teste-geral', xp: 100 },
  quizRevisar: { id: 'quiz-revisar', xp: 5 },
  /** Acerto no Treino: `xp: 2 × dificuldade`, até 150 por dia somando todos os modos. */
  treinoAcerto: { id: 'treino-acerto', xp: 2, limiteDiario: 150 },
  /** Treino: a cada 10 acertos seguidos. */
  treinoSequencia: { id: 'treino-sequencia', xp: 10 },
  /** Desafio do dia (tentativa oficial): `xp: 5 × dificuldade` por desafio certo. */
  desafioAcerto: { id: 'desafio-acerto', xp: 5 },
  /** Desafio do dia: descarte aceitável, `xp: 2 × dificuldade`. */
  desafioAceitavel: { id: 'desafio-aceitavel', xp: 2 },
  /** Desafio do dia com todos certos. */
  desafioPerfeito: { id: 'desafio-perfeito', xp: 50 },
  /** Desafio do dia em menos de 5 minutos com 8 pontos ou mais. */
  desafioRapido: { id: 'desafio-rapido', xp: 20 },
  /** Dias seguidos de Desafio do dia: `xp: 10 × dias`, até 70. */
  desafioSequencia: { id: 'desafio-sequencia', xp: 10 },
  /** Desafio de amigo resolvido (acerto inteiro): uma vez por mão, até 5 por dia. */
  desafioAmigo: { id: 'desafio-amigo', xp: 10, limiteDiario: 50 },
  /** Mão salva como Partida real: salvar, patamar, Yaku novo e ryanmen, até 100 por dia somados. */
  maoSalva: { id: 'mao-salva', xp: 10, limiteDiario: 100 },
} satisfies Record<string, FonteXp>

export interface EventoXp {
  fonte: FonteXp
  /** O que foi feito (ex.: o id do módulo). Com a fonte, dá o id do evento. */
  chave: string
  /** XP deste evento, quando difere do da fonte (ex.: pela dificuldade). */
  xp?: number
}

export const idDoEvento = (evento: EventoXp) => `${evento.fonte.id}:${evento.chave}`

/** Data local no formato AAAA-MM-DD: o "dia" dos limites diários. */
export function dataLocal(agora: Date): string {
  const doisDigitos = (numero: number) => String(numero).padStart(2, '0')
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`
}

/**
 * Conta um evento de XP no perfil. Idempotente: evento já contado não soma de
 * novo. Com limite diário, soma só o que cabe no dia, e um evento que não
 * coube em nada não é marcado (pode contar em outro dia).
 */
export function aplicarEventoXp(
  perfil: PerfilJogador,
  evento: EventoXp,
  hoje: string,
): { perfil: PerfilJogador; ganho: number } {
  const id = idDoEvento(evento)
  if (perfil.eventosXp.includes(id)) return { perfil, ganho: 0 }

  const { fonte } = evento
  const xp = Math.max(0, evento.xp ?? fonte.xp)
  const doDia = perfil.xpDoDia?.data === hoje ? perfil.xpDoDia.porFonte : {}
  const ganho =
    fonte.limiteDiario === undefined
      ? xp
      : Math.min(xp, Math.max(0, fonte.limiteDiario - (doDia[fonte.id] ?? 0)))
  if (ganho === 0 && xp > 0) return { perfil, ganho: 0 }

  return {
    ganho,
    perfil: {
      ...perfil,
      xp: perfil.xp + ganho,
      eventosXp: [...perfil.eventosXp, id],
      xpDoDia:
        fonte.limiteDiario === undefined
          ? perfil.xpDoDia
          : { data: hoje, porFonte: { ...doDia, [fonte.id]: (doDia[fonte.id] ?? 0) + ganho } },
    },
  }
}

/** XP retroativo: os módulos do Tutorial já concluídos antes do XP existir. */
export function eventosDoTutorial(concluidos: readonly string[]): EventoXp[] {
  return concluidos.map((chave) => ({ fonte: FONTES_XP.tutorialModulo, chave }))
}
