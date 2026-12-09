import { interpretarProgressoQuiz, PROGRESSO_VAZIO, type ProgressoQuiz } from '../logica/progresso'

/**
 * Progresso do Quiz em `riichi-quiz-progresso-v1` (spec quiz.md Goal 4). É
 * progresso: vai no arquivo de progresso do Perfil. Um valor salvo que não dá
 * para ler é copiado para `…-copia` antes da primeira gravação, e zerar guarda
 * o que havia em `…-antes-de-zerar`.
 */
export const CHAVE_PROGRESSO_QUIZ = 'riichi-quiz-progresso-v1'
export const CHAVE_COPIA_QUIZ = `${CHAVE_PROGRESSO_QUIZ}-copia`
export const CHAVE_ANTES_DE_ZERAR_QUIZ = `${CHAVE_PROGRESSO_QUIZ}-antes-de-zerar`

let memoria: ProgressoQuiz | undefined
let ilegivel: string | null = null
const ouvintes = new Set<() => void>()

export function lerProgressoQuiz(): ProgressoQuiz {
  if (memoria === undefined) {
    let salvo: string | null = null
    try {
      salvo = window.localStorage.getItem(CHAVE_PROGRESSO_QUIZ)
      memoria = salvo === null ? PROGRESSO_VAZIO : (interpretarProgressoQuiz(JSON.parse(salvo)) ?? undefined)
    } catch {
      memoria = undefined
    }
    if (memoria === undefined) {
      ilegivel = salvo
      memoria = PROGRESSO_VAZIO
    }
  }
  return memoria
}

function gravar(progresso: ProgressoQuiz) {
  memoria = progresso
  try {
    if (ilegivel !== null) {
      window.localStorage.setItem(CHAVE_COPIA_QUIZ, ilegivel)
      ilegivel = null
    }
    window.localStorage.setItem(CHAVE_PROGRESSO_QUIZ, JSON.stringify(progresso))
  } catch {
    // Sem armazenamento: o progresso vale só enquanto o app está aberto.
  }
  ouvintes.forEach((ouvinte) => ouvinte())
}

export function atualizarProgressoQuiz(mudar: (atual: ProgressoQuiz) => ProgressoQuiz) {
  gravar(mudar(lerProgressoQuiz()))
}

/** Zerar o Quiz: guarda o que havia em `…-antes-de-zerar` e começa do zero. O XP ganho fica no perfil. */
export function zerarProgressoQuiz() {
  try {
    const atual = window.localStorage.getItem(CHAVE_PROGRESSO_QUIZ)
    if (atual !== null) window.localStorage.setItem(CHAVE_ANTES_DE_ZERAR_QUIZ, atual)
  } catch {
    // Sem armazenamento não há o que guardar.
  }
  gravar(PROGRESSO_VAZIO)
}

/** Para o arquivo de progresso: o que está salvo, ou null quando o Quiz nunca foi jogado. */
export function lerProgressoQuizParaExportar(): ProgressoQuiz | null {
  try {
    if (window.localStorage.getItem(CHAVE_PROGRESSO_QUIZ) === null) return null
  } catch {
    return null
  }
  return lerProgressoQuiz()
}

/** Importar progresso: troca o do Quiz inteiro pelo do arquivo. */
export function substituirProgressoQuiz(progresso: ProgressoQuiz) {
  gravar(progresso)
}

export function assinarProgressoQuiz(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

/** Só para os testes. */
export function reiniciarMemoriaQuiz() {
  memoria = undefined
  ilegivel = null
}
