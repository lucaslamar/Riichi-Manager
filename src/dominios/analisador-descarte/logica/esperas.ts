import { codigoPedra, existeNaVariante, TOTAL_TIPOS } from './pedras'
import { shantenChiitoitsu, shantenContagem, shantenKokushi } from './shanten'
import type { Espera, FormaEspera } from './tipos'

/** Da melhor para a pior, para escolher a forma de cada pedra. */
const ORDEM_FORMAS: FormaEspera[] = ['ryanmen', 'shanpon', 'kanchan', 'penchan', 'tanki']

type Grupo = { tipo: 'par' | 'trinca' | 'sequencia'; inicio: number }

/** Todas as divisões de uma mão completa (forma padrão) em grupos e par. */
function divisoesCompletas(contagem: number[]): Grupo[][] {
  const resto = [...contagem]
  const divisoes: Grupo[][] = []
  const grupos = (i: number, atual: Grupo[]) => {
    while (i < TOTAL_TIPOS && resto[i] === 0) i++
    if (i >= TOTAL_TIPOS) {
      divisoes.push([...atual])
      return
    }
    if (resto[i] >= 3) {
      resto[i] -= 3
      grupos(i, [...atual, { tipo: 'trinca', inicio: i }])
      resto[i] += 3
    }
    if (i < 27 && i % 9 <= 6 && resto[i + 1] > 0 && resto[i + 2] > 0) {
      resto[i]--
      resto[i + 1]--
      resto[i + 2]--
      grupos(i, [...atual, { tipo: 'sequencia', inicio: i }])
      resto[i]++
      resto[i + 1]++
      resto[i + 2]++
    }
  }
  for (let par = 0; par < TOTAL_TIPOS; par++) {
    if (resto[par] < 2) continue
    resto[par] -= 2
    grupos(0, [{ tipo: 'par', inicio: par }])
    resto[par] += 2
  }
  return divisoes
}

function formaDoGrupo(grupo: Grupo, pedra: number): FormaEspera | null {
  if (grupo.tipo === 'par') return grupo.inicio === pedra ? 'tanki' : null
  if (grupo.tipo === 'trinca') return grupo.inicio === pedra ? 'shanpon' : null
  const posicao = pedra - grupo.inicio
  if (posicao < 0 || posicao > 2) return null
  if (posicao === 1) return 'kanchan'
  if (posicao === 0) return grupo.inicio % 9 === 6 ? 'penchan' : 'ryanmen'
  return grupo.inicio % 9 === 0 ? 'penchan' : 'ryanmen'
}

/** Melhor forma com que a pedra completa a mão (já com ela, 14 pedras). */
export function formaDaPedra(completa: number[], pedra: number, melds: number): FormaEspera {
  const formas = new Set<FormaEspera>()
  for (const divisao of divisoesCompletas(completa)) {
    for (const grupo of divisao) {
      const forma = formaDoGrupo(grupo, pedra)
      if (forma) formas.add(forma)
    }
  }
  if (formas.size === 0 && melds === 0 && (shantenChiitoitsu(completa) === -1 || shantenKokushi(completa) === -1)) {
    return 'tanki'
  }
  return ORDEM_FORMAS.find((forma) => formas.has(forma)) ?? 'tanki'
}

/** Pedras que completam uma mão em tenpai (13 pedras − 3 por meld). */
export function pedrasQueCompletam(contagem: number[], melds: number, sanma = false): number[] {
  const esperas: number[] = []
  for (let i = 0; i < TOTAL_TIPOS; i++) {
    if (contagem[i] >= 4 || !existeNaVariante(i, sanma)) continue
    contagem[i]++
    if (shantenContagem(contagem, melds) === -1) esperas.push(i)
    contagem[i]--
  }
  return esperas
}

/**
 * Forma da espera de uma mão em tenpai. Três tipos ou mais é espera múltipla
 * (sanmenchan, nobetan longo, entotsu). Com dois, vale o ryanmen e o shanpon;
 * o resto (nobetan, kanchan com tanki) também é múltipla.
 */
export function classificarEspera(contagem: number[], melds: number, sanma = false): Espera | null {
  const esperas = pedrasQueCompletam(contagem, melds, sanma)
  if (esperas.length === 0) return null
  const pedras = esperas.map(codigoPedra)
  const formas = esperas.map((pedra) => {
    contagem[pedra]++
    const forma = formaDaPedra(contagem, pedra, melds)
    contagem[pedra]--
    return forma
  })
  if (esperas.length >= 3) return { forma: 'multipla', pedras }
  if (esperas.length === 2) {
    if (formas.includes('ryanmen')) return { forma: 'ryanmen', pedras }
    if (formas.every((forma) => forma === 'shanpon')) return { forma: 'shanpon', pedras }
    return { forma: 'multipla', pedras }
  }
  return { forma: formas[0], pedras }
}

/** Espera boa: dois lados ou mais (ryanmen ou múltipla). */
export function esperaBoa(espera: Espera | null): boolean {
  return espera?.forma === 'ryanmen' || espera?.forma === 'multipla'
}
