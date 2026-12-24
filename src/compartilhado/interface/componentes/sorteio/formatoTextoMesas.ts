import { localStorageDireto } from '@/compartilhado/persistencia/armazenamento'

/** "ventos": o texto de sempre. "nomes": sem os ventos. "tabela": texto com linhas. "imagem": a tabela em PNG. */
const FORMATOS = ['ventos', 'nomes', 'tabela', 'imagem'] as const
export type FormatoTextoMesas = (typeof FORMATOS)[number]

export const CHAVE_FORMATO_TEXTO_MESAS = 'riichi-manager-formato-texto-mesas-v1'

/** A última escolha; sem escolha salva, o texto com ventos. */
export function lerFormatoTextoMesas(): FormatoTextoMesas {
  const salvo = localStorageDireto.ler(CHAVE_FORMATO_TEXTO_MESAS)
  return FORMATOS.find((formato) => formato === salvo) ?? 'ventos'
}

export function gravarFormatoTextoMesas(formato: FormatoTextoMesas) {
  localStorageDireto.gravar(CHAVE_FORMATO_TEXTO_MESAS, formato)
}
