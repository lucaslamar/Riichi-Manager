/** As mesas em tabela: o texto com linhas para o WhatsApp e as faixas da imagem. Sem tela. */

export interface PessoaDaTabela {
  nome: string
  /** Nome do vento no idioma e o kanji. Sem vento, só o nome. */
  vento?: string
  kanji?: string
}

export interface GrupoDaTabela {
  /** "Mesa 1" ou "Ficam de fora". */
  rotulo: string
  pessoas: readonly PessoaDaTabela[]
}

/** Largura de dentro da tabela em letras: mais que isso quebra a linha num celular estreito. */
const LARGURA_MAXIMA = 24

/** Japonês, chinês e coreano ocupam duas casas na letra de máquina. */
const LETRA_LARGA = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60]/

const casas = (letra: string) => (LETRA_LARGA.test(letra) ? 2 : 1)
const larguraDe = (texto: string) => [...texto].reduce((soma, letra) => soma + casas(letra), 0)

function ajustar(texto: string, largura: number): string {
  // A crase fecharia o bloco do WhatsApp no meio.
  const limpo = texto.normalize('NFC').replace(/`/g, "'")
  if (larguraDe(limpo) <= largura) return limpo + ' '.repeat(largura - larguraDe(limpo))
  let cortado = ''
  for (const letra of limpo) {
    if (larguraDe(cortado) + casas(letra) > largura - 1) break
    cortado += letra
  }
  return `${cortado}…${' '.repeat(largura - 1 - larguraDe(cortado))}`
}

/**
 * Tabela em letra de máquina (bloco ``` do WhatsApp): uma faixa por grupo, uma linha por
 * pessoa e a coluna do vento quando houver. Só traços simples, que têm a mesma largura das
 * letras em qualquer celular. Nome comprido é cortado para a linha não quebrar.
 */
export function tabelaEmTexto(titulo: string, grupos: readonly GrupoDaTabela[]): string {
  const pessoas = grupos.flatMap((grupo) => grupo.pessoas)
  const colunaDoVento = Math.max(0, ...pessoas.map(({ vento = '' }) => larguraDe(vento)))
  const linhaDaPessoa = ({ vento, nome }: PessoaDaTabela) =>
    vento ? `${ajustar(vento, colunaDoVento)} | ${nome}` : nome
  const largura = Math.min(
    LARGURA_MAXIMA,
    Math.max(0, ...grupos.map(({ rotulo }) => larguraDe(rotulo)), ...pessoas.map((pessoa) => larguraDe(linhaDaPessoa(pessoa)))),
  )
  const divisa = `+${'-'.repeat(largura + 2)}+`
  const linha = (texto: string) => `| ${ajustar(texto, largura)} |`
  const corpo = grupos.flatMap(({ rotulo, pessoas: doGrupo }) => [
    divisa,
    linha(rotulo),
    divisa,
    ...doGrupo.map((pessoa) => linha(linhaDaPessoa(pessoa))),
  ])
  return [titulo, '', '```', ...corpo, divisa, '```'].join('\n')
}

/** Divide os grupos em faixas de colunas lado a lado: até 3 por faixa, e 4 viram 2 e 2. */
export function faixasDaTabela<T>(grupos: readonly T[]): T[][] {
  const porFaixa = grupos.length === 4 ? 2 : 3
  const faixas: T[][] = []
  for (let inicio = 0; inicio < grupos.length; inicio += porFaixa) faixas.push(grupos.slice(inicio, inicio + porFaixa))
  return faixas
}
