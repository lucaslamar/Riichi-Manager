/**
 * Mascote com a placa do QR, na assinatura da imagem da mão. Trocar a arte é
 * trocar só este arquivo: a nova precisa ter a mesma prancheta (800×1000, fundo
 * transparente) e a área do QR no mesmo lugar. O código não depende do desenho,
 * só destas medidas.
 */
export const MASCOTE_QR_SRC = `${import.meta.env.BASE_URL}mascote/mascote-qr-placeholder.svg`

/** Cores do boné, da hélice e da moldura da placa na arte (roxo do app). */
const LILAS = /#b39ddb/gi
const ROXO = /#5b4b7a/gi

/** Mistura duas cores #rrggbb (`peso` é a parte da segunda). */
function misturar(cor: string, outra: string, peso: number): string {
  const canal = (valor: string, inicio: number) => parseInt(valor.slice(inicio, inicio + 2), 16)
  return `#${[1, 3, 5]
    .map((inicio) => Math.round(canal(cor, inicio) * (1 - peso) + canal(outra, inicio) * peso))
    .map((valor) => valor.toString(16).padStart(2, '0'))
    .join('')}`
}

/**
 * A arte do mascote na cor do tema: nos temas claros (corTema = --primario, em
 * #rrggbb), o boné e a moldura da placa saem do roxo do app para a cor do tema.
 * Sem cor (tema escuro) ou sem conseguir ler a arte, fica a original.
 */
export async function enderecoDoMascote(corTema: string | null): Promise<string> {
  if (!corTema || !/^#[0-9a-f]{6}$/i.test(corTema)) return MASCOTE_QR_SRC
  try {
    const svg = await (await fetch(MASCOTE_QR_SRC)).text()
    const tingido = svg
      // A pá rosa da hélice também é do chapéu; o rosa da língua fica.
      .replace(/<g id="helice">[\s\S]*?<\/g>/, (helice) => helice.replace(/#e06ab0/gi, corTema))
      .replace(LILAS, misturar(corTema, '#ffffff', 0.55))
      .replace(ROXO, corTema)
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(tingido)}`
  } catch {
    return MASCOTE_QR_SRC
  }
}

/** Prancheta da arte: 800×1000, proporção 4:5. */
export const MASCOTE_PROPORCAO = 800 / 1000

/** Área do QR na placa (x 240, y 560, 320×320), em fração da prancheta. */
export const MASCOTE_AREA_QR = {
  esquerda: 240 / 800,
  topo: 560 / 1000,
  largura: 320 / 800,
  altura: 320 / 1000,
}
