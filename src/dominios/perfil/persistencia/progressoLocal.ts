import { CHAVE_PROGRESSO_GUIA } from '@/dominios/aprender-a-jogar/persistencia/progressoGuia'
import {
  CHAVE_DESAFIO,
  lerHistoricoDesafio,
  substituirHistoricoDesafio,
} from '@/dominios/desafio-diario/persistencia/desafioLocal'
import {
  CHAVE_TREINO,
  lerTreinoParaExportar,
  substituirTreino,
} from '@/dominios/centro-treinamento/simulador/persistencia/simuladorLocal'
import {
  CHAVE_PROGRESSO_QUIZ,
  lerProgressoQuizParaExportar,
  substituirProgressoQuiz,
} from '@/dominios/aprender-a-jogar/quiz/persistencia/progressoQuizLocal'
import { montarProgresso, type ArquivoProgresso } from '../logica/progresso'
import { CHAVE_PERFIL, garantirPerfil, lerPerfil, salvarPerfil } from './perfilLocal'
import { aplicarXpRetroativo } from './xpLocal'

/** Cópia do progresso deste aparelho, guardada antes de importar outro por cima. */
export const CHAVE_ANTES_DE_IMPORTAR = 'riichi-progresso-antes-de-importar'

function lerTutorial(): Record<string, unknown> | null {
  try {
    const salvo: unknown = JSON.parse(window.localStorage.getItem(CHAVE_PROGRESSO_GUIA) ?? 'null')
    return typeof salvo === 'object' && salvo !== null && !Array.isArray(salvo)
      ? (salvo as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

export function exportarProgresso(appVersion: string, agora: Date): ArquivoProgresso {
  garantirPerfil()
  const perfil = lerPerfil()
  if (!perfil) throw new Error('Perfil indisponível para exportar.')
  return montarProgresso(perfil, lerTutorial(), appVersion, agora, lerHistoricoDesafio(), lerTreinoParaExportar(), lerProgressoQuizParaExportar())
}

/**
 * Troca o progresso deste aparelho pelo do arquivo (decisão do usuário em
 * 03/12/2026: substitui, não junta). Antes, guarda o que havia aqui em
 * `CHAVE_ANTES_DE_IMPORTAR`, como estava salvo.
 */
export function importarProgresso(progresso: ArquivoProgresso, agora: Date) {
  const armazenamento = window.localStorage
  armazenamento.setItem(
    CHAVE_ANTES_DE_IMPORTAR,
    JSON.stringify({
      copiadoEm: agora.toISOString(),
      perfil: armazenamento.getItem(CHAVE_PERFIL),
      tutorial: armazenamento.getItem(CHAVE_PROGRESSO_GUIA),
      desafio: armazenamento.getItem(CHAVE_DESAFIO),
      treino: armazenamento.getItem(CHAVE_TREINO),
      quiz: armazenamento.getItem(CHAVE_PROGRESSO_QUIZ),
    }),
  )
  if (progresso.tutorial) armazenamento.setItem(CHAVE_PROGRESSO_GUIA, JSON.stringify(progresso.tutorial))
  else armazenamento.removeItem(CHAVE_PROGRESSO_GUIA)
  // Arquivo de antes do Desafio do dia: os dias deste aparelho ficam.
  if (progresso.desafio) substituirHistoricoDesafio(progresso.desafio)
  // Arquivo de antes do Simulador: os números deste aparelho ficam.
  if (progresso.treino) substituirTreino(progresso.treino)
  // Arquivo de antes do Quiz: o progresso deste aparelho fica.
  if (progresso.quiz) substituirProgressoQuiz(progresso.quiz)
  salvarPerfil(progresso.perfil)
  aplicarXpRetroativo()
}
