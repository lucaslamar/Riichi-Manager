/** "Leste 東". No idioma em que o vento já é o kanji, só "東". */
export const tituloVento = (vento: string, kanji: string) => (vento === kanji ? kanji : `${vento} ${kanji}`)
