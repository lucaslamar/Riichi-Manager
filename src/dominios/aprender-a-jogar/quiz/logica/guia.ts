import type { PerguntaQuiz } from './banco'

/** Formas de espera do Guia de bolso que também são tags das perguntas. */
const ESPERAS = ['ryanmen', 'kanchan', 'penchan', 'shanpon', 'tanki', 'nobetan', 'sanmenchan', 'ukeire']

/** Onde o "Ver no Guia" abre: um item do glossário do Guia de bolso e se ele fica destacado. */
export interface LugarNoGuia {
  termo: string
  /** false: abre o bloco do termo sem destacar nenhum item (pergunta de esperas em geral). */
  destacar: boolean
}

/**
 * "Ver no Guia" (spec quiz.md Goal 7) para as perguntas de esperas, eficiência
 * e furiten. Furiten abre o Furiten (bloco Vitória). A forma de espera da
 * pergunta abre ela mesma destacada, eficiência abre a Eficiência, e as outras
 * de esperas abrem o bloco Esperas e eficiência inteiro.
 */
export function lugarNoGuia(pergunta: PerguntaQuiz): LugarNoGuia | null {
  const tags = pergunta.tags ?? []
  if (tags.includes('furiten')) return { termo: 'furiten', destacar: true }
  if (!tags.includes('esperas') && !tags.includes('eficiencia')) return null
  const espera = ESPERAS.find((item) => tags.includes(item))
  if (espera) return { termo: espera, destacar: true }
  if (tags.includes('eficiencia')) return { termo: 'eficiencia', destacar: true }
  return { termo: 'ryanmen', destacar: false }
}
