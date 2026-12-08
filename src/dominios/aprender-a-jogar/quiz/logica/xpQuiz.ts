import { FONTES_XP, type EventoXp } from '@/dominios/gamificacao/logica/xp'
import type { PerguntaQuiz } from './banco'

/** Primeiro acerto da pergunta: 10 × dificuldade, uma vez só (o id do evento é o da pergunta). */
export const eventoDoAcerto = (pergunta: PerguntaQuiz): EventoXp => ({
  fonte: FONTES_XP.quizAcerto,
  chave: pergunta.id,
  xp: FONTES_XP.quizAcerto.xp * pergunta.dificuldade,
})
