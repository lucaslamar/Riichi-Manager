import { interpretarBanco, type BancoQuiz } from '../logica/banco'

let pedido: Promise<BancoQuiz> | null = null

/**
 * O banco do Quiz, baixado uma vez por abertura do app (com `BASE_URL`, que
 * funciona no GitHub Pages). Só existe em pt-BR por enquanto: os outros
 * idiomas usam o mesmo arquivo. Falhou? A próxima chamada tenta de novo.
 */
export function carregarBancoQuiz(): Promise<BancoQuiz> {
  if (!pedido) {
    pedido = fetch(`${import.meta.env.BASE_URL}quiz/pt-BR/quiz-riichi.json`)
      .then((resposta) => {
        if (!resposta.ok) throw new Error('Banco do Quiz indisponível')
        return resposta.json() as Promise<unknown>
      })
      .then(interpretarBanco)
    pedido.catch(() => {
      pedido = null
    })
  }
  return pedido
}
