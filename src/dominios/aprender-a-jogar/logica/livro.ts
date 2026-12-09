import type {
  ConteudoTutorial,
  TutorialModule,
  TutorialPage,
  TutorialPart,
} from '../conteudo/tipos'

/**
 * Uma tela do livro, na ordem em que se lê: capa do guia → capa da Parte 1 →
 * capa do Módulo 1 → 1.1 → … → capa do Módulo 2 → … → marco ("Você já pode
 * jogar!") → capa da Parte 2 → … → conclusão.
 *
 * O livro não tem quiz (decisão do usuário em 03/12/2026: o Quiz é uma tela à
 * parte). As perguntas continuam no conteúdo (`modulo.quiz` e os blocos
 * `quiz`), guardadas para o banco do Quiz, mas não entram no livro.
 */
export type PaginaLivro =
  | { tipo: 'capaGuia'; id: string }
  /** Marco antes da parte (ex.: "Você já pode jogar!"), numa tela só dele. */
  | { tipo: 'marco'; id: string; parte: TutorialPart }
  | { tipo: 'capaParte'; id: string; parte: TutorialPart }
  | { tipo: 'capaModulo'; id: string; modulo: TutorialModule }
  | { tipo: 'pagina'; id: string; modulo: TutorialModule; pagina: TutorialPage }
  /** Leitura indicada depois do último módulo (ex.: o Riichi Book). */
  | { tipo: 'leitura'; id: string; pagina: TutorialPage }
  | { tipo: 'conclusao'; id: string }

const ID_CAPA_GUIA = 'capa-guia'

export const idCapaParte = (parte: TutorialPart) => `parte-${parte.id}`
const idCapaModulo = (modulo: TutorialModule) => `capa-${modulo.id}`

const semQuiz = (pagina: TutorialPage): TutorialPage =>
  pagina.blocks.some((bloco) => bloco.type === 'quiz')
    ? { ...pagina, blocks: pagina.blocks.filter((bloco) => bloco.type !== 'quiz') }
    : pagina

export function montarLivro(conteudo: ConteudoTutorial): PaginaLivro[] {
  const paginas: PaginaLivro[] = [{ tipo: 'capaGuia', id: ID_CAPA_GUIA }]
  for (const parte of conteudo.tutorialParts) {
    if (parte.milestone) paginas.push({ tipo: 'marco', id: `marco-${parte.id}`, parte })
    paginas.push({ tipo: 'capaParte', id: idCapaParte(parte), parte })
    for (const modulo of parte.modules) {
      paginas.push({ tipo: 'capaModulo', id: idCapaModulo(modulo), modulo })
      for (const pagina of modulo.pages) {
        paginas.push({ tipo: 'pagina', id: pagina.id, modulo, pagina: semQuiz(pagina) })
      }
    }
  }
  if (conteudo.leitura) {
    paginas.push({ tipo: 'leitura', id: conteudo.leitura.id, pagina: conteudo.leitura })
  }
  paginas.push({ tipo: 'conclusao', id: 'conclusao' })
  return paginas
}

/** Módulo da página, para o título da barra e o progresso. */
export function moduloDaPagina(pagina: PaginaLivro | undefined): TutorialModule | undefined {
  return pagina && 'modulo' in pagina ? pagina.modulo : undefined
}

/** Chegar na última página do módulo conclui o módulo. */
export function fimDoModulo(pagina: PaginaLivro): pagina is Extract<PaginaLivro, { tipo: 'pagina' }> {
  return pagina.tipo === 'pagina' && pagina.modulo.pages[pagina.modulo.pages.length - 1]?.id === pagina.id
}

/** Telas que saíram do livro e a que abre no lugar (o módulo Furiten, chombo e honba virou páginas do 11). */
const PAGINAS_QUE_SAIRAM: Record<string, string> = { 'capa-chombo-honba': 'furiten' }

/**
 * Onde abrir a página salva. Quem parou numa tela de quiz (`<módulo>-quiz` ou
 * `<módulo>-quiz-2`, de antes de o livro perder o quiz) segue para a tela
 * depois do módulo. Página que não existe mais: -1.
 */
export function indiceDaPaginaSalva(livro: readonly PaginaLivro[], salvo: string | undefined): number {
  if (!salvo) return -1
  const id = PAGINAS_QUE_SAIRAM[salvo] ?? salvo
  const indice = livro.findIndex((pagina) => pagina.id === id)
  if (indice >= 0) return indice
  const doQuiz = id.match(/^(.+)-quiz(-\d+)?$/)?.[1]
  if (!doQuiz) return -1
  const doModulo = (pagina: PaginaLivro | undefined) => moduloDaPagina(pagina)?.id === doQuiz
  let ultima = livro.findIndex(doModulo)
  if (ultima < 0) return -1
  while (doModulo(livro[ultima + 1])) ultima += 1
  return Math.min(ultima + 1, livro.length - 1)
}
