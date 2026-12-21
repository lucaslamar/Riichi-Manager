/** Texto compacto das mesas para o WhatsApp, usado pelo Clube e pelo Torneio. Sem tela. */

export interface MesaEmTexto {
  /** "Mesa 1" ou "Mesa final". */
  rotulo: string
  /** Na ordem das cadeiras do sorteio (Leste primeiro). Nome vazio (cadeira do Sanma) não entra. */
  nomes: readonly string[]
}

/** Uma mesa por linha, sem os ventos: "Mesa 1: Jogador A, Jogador B, Jogador C, Jogador D". */
export function textoCompactoDasMesas(mesas: readonly MesaEmTexto[]): string {
  return mesas
    .map(({ rotulo, nomes }) => `${rotulo}: ${nomes.filter((nome) => nome !== '').join(', ')}`)
    .join('\n')
}
