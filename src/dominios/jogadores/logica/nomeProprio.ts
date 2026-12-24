/** Ligações de nome que ficam como a pessoa escreveu: "maria da silva" vira "Maria da Silva". */
const LIGACOES = new Set(['da', 'das', 'de', 'del', 'do', 'dos', 'e', 'y'])

/** Primeira letra de cada palavra do nome em maiúscula. O resto fica como foi escrito. */
export function nomeProprio(nome: string): string {
  return nome.replace(/(^|[\s(])(\p{L}+)/gu, (trecho, antes: string, palavra: string) => {
    if (antes === ' ' && LIGACOES.has(palavra)) return trecho
    const [inicial, ...resto] = palavra
    return antes + inicial.toUpperCase() + resto.join('')
  })
}
