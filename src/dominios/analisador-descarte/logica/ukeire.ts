import { shantenAlvo, type ContextoAlvo } from './alvos'
import { classificarEspera, esperaBoa } from './esperas'
import { codigoPedra, existeNaVariante, TOTAL_TIPOS } from './pedras'
import { shantenContagem, shantenPadrao } from './shanten'
import type { FormaEspera, PedraUkeire } from './tipos'

/** Pedras que baixam o shanten (pelo alvo) e quantas ainda não apareceram. */
export function ukeireDe(
  contagem: number[],
  contexto: ContextoAlvo,
  shanten: number,
  visiveis: number[],
  sanma = false,
): PedraUkeire[] {
  const ukeire: PedraUkeire[] = []
  for (let i = 0; i < TOTAL_TIPOS; i++) {
    if (contagem[i] >= 4 || !existeNaVariante(i, sanma)) continue
    contagem[i]++
    const novo = shantenAlvo(contagem, contexto).shanten
    contagem[i]--
    if (novo < shanten) ukeire.push({ pedra: codigoPedra(i), restantes: Math.max(0, 4 - visiveis[i]) })
  }
  return ukeire
}

const ORDEM_FORMAS: FormaEspera[] = ['multipla', 'ryanmen', 'shanpon', 'kanchan', 'penchan', 'tanki']

export interface AnaliseUmShanten {
  perfeito: boolean
  /** Parte das pedras úteis (pelas que restam) que leva a um tenpai bom. */
  fracaoBoa: number
  melhorForma?: FormaEspera
}

/** Pedras úteis na forma padrão (n-shanten perfeito não vale para Chiitoitsu), sem olhar as visíveis. */
function tiposUteis(contagem: number[], melds: number, shanten: number, sanma: boolean): number[] {
  const uteis: number[] = []
  for (let i = 0; i < TOTAL_TIPOS; i++) {
    if (contagem[i] >= 4 || !existeNaVariante(i, sanma)) continue
    contagem[i]++
    if (shantenPadrao(contagem, melds) < shanten) uteis.push(i)
    contagem[i]--
  }
  return uteis
}

/** Aceita uma compra que fecha uma trinca (pon), sem perder a cabeça. */
function aceitaPon(contagem: number[], uteis: number[]): boolean {
  return uteis.some((i) => contagem[i] === 2)
}

/**
 * 1-shanten: olha cada compra útil e a melhor espera que ela deixa. É perfeito
 * quando toda compra útil permite escolher uma espera de dois lados ou mais e
 * a mão também avança por pon (Riichi Book 1, 1.2.7).
 */
export function analisarUmShanten(contagem: number[], melds: number, visiveis: number[], sanma = false): AnaliseUmShanten {
  const uteis = tiposUteis(contagem, melds, 1, sanma)
  let total = 0
  let boas = 0
  let todasBoas = uteis.length > 0
  let melhorForma: FormaEspera | undefined
  for (const compra of uteis) {
    const restantes = Math.max(0, 4 - visiveis[compra])
    contagem[compra]++
    let boa = false
    for (let descarte = 0; descarte < TOTAL_TIPOS && !boa; descarte++) {
      if (contagem[descarte] === 0) continue
      contagem[descarte]--
      if (shantenContagem(contagem, melds) === 0) {
        const espera = classificarEspera(contagem, melds, sanma)
        if (espera && (!melhorForma || ORDEM_FORMAS.indexOf(espera.forma) < ORDEM_FORMAS.indexOf(melhorForma))) {
          melhorForma = espera.forma
        }
        boa = esperaBoa(espera)
      }
      contagem[descarte]++
    }
    contagem[compra]--
    total += restantes
    if (boa) boas += restantes
    else todasBoas = false
  }
  return {
    perfeito: todasBoas && aceitaPon(contagem, uteis),
    fracaoBoa: total > 0 ? boas / total : 0,
    melhorForma,
  }
}

/** 2-shanten perfeito: toda compra útil pode virar um 1-shanten perfeito. */
export function doisShantenPerfeito(contagem: number[], melds: number, sanma = false): boolean {
  const uteis = tiposUteis(contagem, melds, 2, sanma)
  if (uteis.length === 0 || !aceitaPon(contagem, uteis)) return false
  const semVisiveis = new Array<number>(TOTAL_TIPOS).fill(0)
  return uteis.every((compra) => {
    contagem[compra]++
    let achou = false
    for (let descarte = 0; descarte < TOTAL_TIPOS && !achou; descarte++) {
      if (contagem[descarte] === 0) continue
      contagem[descarte]--
      achou = shantenPadrao(contagem, melds) === 1 && analisarUmShanten(contagem, melds, semVisiveis, sanma).perfeito
      contagem[descarte]++
    }
    contagem[compra]--
    return achou
  })
}
