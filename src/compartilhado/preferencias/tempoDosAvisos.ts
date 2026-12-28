/** Tempo do aviso no ajuste Tempo dos avisos. `null`: fica até a pessoa fechar. */
export function duracaoDoAviso(ms: number): number | null {
  const { avisos } = document.documentElement.dataset
  if (avisos === 'manual') return null
  return avisos === 'dobro' ? ms * 2 : ms
}

/**
 * Agenda o fim de um aviso curto. O aviso precisa mostrar o `BotaoFecharAviso`,
 * porque sem prazo só ele tira o aviso da tela. Não use em relógio de jogo nem no
 * aviso de furiten, que mostra a espera de uma pessoa na mesa.
 */
export function agendarFimDoAviso(aoAcabar: () => void, ms: number): number | undefined {
  const duracao = duracaoDoAviso(ms)
  return duracao === null ? undefined : window.setTimeout(aoAcabar, duracao)
}
