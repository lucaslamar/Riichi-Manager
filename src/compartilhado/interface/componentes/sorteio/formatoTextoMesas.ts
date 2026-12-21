import { localStorageDireto } from '@/compartilhado/persistencia/armazenamento'

/** "ventos": o texto de sempre. "nomes": uma mesa por linha, sem os ventos. */
export type FormatoTextoMesas = 'ventos' | 'nomes'

export const CHAVE_FORMATO_TEXTO_MESAS = 'riichi-manager-formato-texto-mesas-v1'

/** A última escolha; sem escolha salva, o texto com ventos. */
export function lerFormatoTextoMesas(): FormatoTextoMesas {
  return localStorageDireto.ler(CHAVE_FORMATO_TEXTO_MESAS) === 'nomes' ? 'nomes' : 'ventos'
}

export function gravarFormatoTextoMesas(formato: FormatoTextoMesas) {
  localStorageDireto.gravar(CHAVE_FORMATO_TEXTO_MESAS, formato)
}
