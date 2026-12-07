import { maoEmMpsz } from './jogo'
import { lerMaoDigitada, VENTOS_ASSENTO, VENTOS_RODADA, type ContextoEscolhido } from './muralha'

/**
 * Código da mão (decisão do usuário em 05/12/2026, no lugar de um link): a
 * semente, a mão digitada e o contexto escolhido, separados por "-". Com ele, a
 * mesma mão sai com as mesmas compras em qualquer aparelho.
 */
export interface PartidaDoCodigo {
  semente: string
  mao: number[] | null
  contexto: ContextoEscolhido
}

export function codigoDaPartida({ semente, mao, contexto }: PartidaDoCodigo): string {
  const partes = [
    semente,
    mao ? maoEmMpsz(mao) : '',
    contexto.ventoRodada ?? '',
    contexto.ventoAssento ?? '',
    contexto.indicador ?? '',
  ]
  while (partes.length > 1 && partes[partes.length - 1] === '') partes.pop()
  return partes.join('-')
}

const PEDRA = /^([1-9][mps]|[1-7]z)$/

export function lerCodigo(texto: string): PartidaDoCodigo | null {
  const [semente = '', mao = '', ventoRodada = '', ventoAssento = '', indicador = '', ...sobra] =
    texto.trim().split('-')
  if (sobra.length > 0 || !/^[0-9a-z]{4,16}$/.test(semente)) return null
  const lida = mao ? lerMaoDigitada(mao) : null
  if (lida && 'erro' in lida) return null
  if (ventoRodada && !(VENTOS_RODADA as readonly string[]).includes(ventoRodada)) return null
  if (ventoAssento && !(VENTOS_ASSENTO as readonly string[]).includes(ventoAssento)) return null
  if (indicador && !PEDRA.test(indicador)) return null
  return {
    semente,
    mao: lida ? lida.pedras : null,
    contexto: {
      ventoRodada: ventoRodada || null,
      ventoAssento: ventoAssento || null,
      indicador: indicador || null,
    },
  }
}
