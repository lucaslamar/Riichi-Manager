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
