/**
 * Lê uma mão em notação mpsz ("699m444577p45666s", espaços aceitos) e devolve
 * uma pedra por item, no código do analisador ("6m", "0p" para aka, "5z").
 */
export function parseMao(mpsz: string): string[] {
  const pedras: string[] = []
  for (const grupo of mpsz.replace(/\s/g, '').match(/\d+[mpsz]/g) ?? []) {
    const naipe = grupo[grupo.length - 1]
    for (const numero of grupo.slice(0, -1)) pedras.push(`${numero}${naipe}`)
  }
  return pedras
}

/** Blocos da mão, um por naipe escrito ("123m55z" → [["1m","2m","3m"], ["5z","5z"]]). */
export function parseMaoGrupos(mpsz: string): string[][] {
  return (mpsz.replace(/\s/g, '').match(/\d+[mpsz]/g) ?? []).map(parseMao)
}

export type TrechoComPedras = { pedra: string } | { texto: string }

/** Só pedras que existem: `[0m]`…`[9s]` e `[1z]`…`[7z]`. `[3]` sem naipe fica como texto. */
const TOKEN_PEDRA = /\[([0-9][mps]|[1-7]z)\]/g

/** Separa o texto nos tokens de pedra ("falta um [9p]" → texto e a pedra 9p). */
export function dividirTextoComPedras(texto: string): TrechoComPedras[] {
  const trechos: TrechoComPedras[] = []
  let inicio = 0
  for (const encontro of texto.matchAll(TOKEN_PEDRA)) {
    const posicao = encontro.index ?? 0
    if (posicao > inicio) trechos.push({ texto: texto.slice(inicio, posicao) })
    trechos.push({ pedra: encontro[1] })
    inicio = posicao + encontro[0].length
  }
  if (inicio < texto.length) trechos.push({ texto: texto.slice(inicio) })
  return trechos
}
