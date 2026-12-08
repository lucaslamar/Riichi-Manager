/** Uma resposta da rodada: a pergunta e se acertou. */
export interface RespostaQuiz {
  id: string
  certa: boolean
}

/** Porcentagem de acerto da rodada, de 0 a 100, arredondada. */
export const porcentagem = (respostas: readonly RespostaQuiz[]) =>
  respostas.length === 0
    ? 0
    : Math.round((respostas.filter((resposta) => resposta.certa).length / respostas.length) * 100)
