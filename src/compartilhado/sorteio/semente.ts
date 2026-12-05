/**
 * Sorteio repetível: o mesmo texto (uma data, uma semente) dá sempre a mesma
 * sequência de números entre 0 e 1, no lugar do `Math.random`.
 */
export type Aleatorio = () => number

/** Número de 32 bits do texto (FNV-1a). */
function hashDoTexto(texto: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < texto.length; i++) {
    hash ^= texto.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** Mulberry32: rápido e bom o bastante para sortear pedras. */
export function aleatorioComSemente(semente: string): Aleatorio {
  let estado = hashDoTexto(semente)
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let valor = estado
    valor = Math.imul(valor ^ (valor >>> 15), valor | 1)
    valor ^= valor + Math.imul(valor ^ (valor >>> 7), valor | 61)
    return ((valor ^ (valor >>> 14)) >>> 0) / 4294967296
  }
}

/** Semente curta para mostrar e copiar (8 letras e números). */
export function novaSemente(aleatorio: Aleatorio = Math.random): string {
  return Array.from({ length: 8 }, () => Math.floor(aleatorio() * 36).toString(36)).join('')
}
