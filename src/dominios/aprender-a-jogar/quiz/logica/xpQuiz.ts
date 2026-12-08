import { FONTES_XP, idDoEvento, type EventoXp } from '@/dominios/gamificacao/logica/xp'
import type { PerguntaQuiz } from './banco'
import type { Estrelas } from './progresso'

/** Primeiro acerto da pergunta: 10 × dificuldade, uma vez só (o id do evento é o da pergunta). */
export const eventoDoAcerto = (pergunta: PerguntaQuiz): EventoXp => ({
  fonte: FONTES_XP.quizAcerto,
  chave: pergunta.id,
  xp: FONTES_XP.quizAcerto.xp * pergunta.dificuldade,
})

/** A pergunta já deu o XP do primeiro acerto (os ids dos eventos ficam no perfil). */
export const jaAcertou = (eventosXp: readonly string[], pergunta: PerguntaQuiz) =>
  eventosXp.includes(idDoEvento(eventoDoAcerto(pergunta)))

/** Acerto: o do primeiro acerto ou, já acertada antes, o da repetição (2 XP, chave única da rodada). */
export function eventoDaResposta(pergunta: PerguntaQuiz, repetida: boolean, idRodada: string): EventoXp {
  return repetida ? { fonte: FONTES_XP.quizRepeticao, chave: `${idRodada}:${pergunta.id}` } : eventoDoAcerto(pergunta)
}

/** Uma chave por rodada, do relógio: a repetição de cada rodada conta à parte. */
export const novoIdRodada = (agora: number) => agora.toString(36)

/** Estrelas do nível até `estrelas`: 10, 20 e 30 XP, cada uma uma vez só. */
export const eventosDasEstrelas = (nivel: string, estrelas: Estrelas): EventoXp[] =>
  Array.from({ length: estrelas }, (_, indice) => ({
    fonte: FONTES_XP.quizEstrela,
    chave: `${nivel}:${indice + 1}`,
    xp: FONTES_XP.quizEstrela.xp * (indice + 1),
  }))

/** Erro corrigido no Revisar erros: 5 XP, uma vez por pergunta. */
export const eventoDoRevisar = (pergunta: PerguntaQuiz): EventoXp => ({ fonte: FONTES_XP.quizRevisar, chave: pergunta.id })

/** Teste Geral passado: 100 XP, uma vez por capítulo. */
export const eventoDoTeste = (capitulo: number): EventoXp => ({ fonte: FONTES_XP.quizTesteGeral, chave: String(capitulo) })
