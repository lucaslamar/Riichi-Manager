import { useSyncExternalStore } from 'react'
import { assinarProgressoQuiz, lerProgressoQuiz } from '../persistencia/progressoQuizLocal'

/** O progresso do Quiz salvo, atualizado a cada gravação. */
export function useProgressoQuiz() {
  return useSyncExternalStore(assinarProgressoQuiz, lerProgressoQuiz)
}
