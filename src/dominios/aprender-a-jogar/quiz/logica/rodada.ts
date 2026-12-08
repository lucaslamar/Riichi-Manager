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

/** O que o fim da rodada mostra: se passou (70%), as estrelas do nível e o XP do fim (estrelas ou Teste Geral). */
export interface FimDaRodada {
  tipo: 'nivel' | 'teste'
  passou: boolean
  /** Só no nível: as estrelas desta rodada (0 a 3). */
  estrelas?: 0 | 1 | 2 | 3
  xp: number
}
