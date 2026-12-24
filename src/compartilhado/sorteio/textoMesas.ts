/** Texto das mesas para o WhatsApp, usado pelo Clube e pelo Torneio. Sem tela. */

export interface GrupoEmTexto {
  /** "Mesa 1", "Mesa final" ou "Ficam de fora". */
  rotulo: string
  /** Um por linha, já com o vento quando houver. Linha vazia (cadeira do Sanma) não entra. */
  linhas: readonly string[]
}

/** "Leste (東): Jogador A". No idioma em que o vento já é o kanji, só "東: Jogador A". */
export function linhaComVento(vento: string, kanji: string, nome: string): string {
  return `${vento === kanji ? kanji : `${vento} (${kanji})`}: ${nome}`
}

/** O título e um bloco por grupo: o rótulo e, embaixo, um nome por linha. */
export function textoDosGrupos(titulo: string, grupos: readonly GrupoEmTexto[]): string {
  const blocos = grupos.map(({ rotulo, linhas }) => [rotulo, ...linhas.filter((linha) => linha !== '')].join('\n'))
  return [titulo, ...blocos].join('\n\n')
}
