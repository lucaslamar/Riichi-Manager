import type { ConfiguracaoCalculo } from '@/compartilhado/mahjong/pontuacao'
import { calcularEsperasPossiveis } from '@/dominios/calculadora-mao/logica/esperas'
import type { Mao } from '@/dominios/calculadora-mao/logica/tipos'
import { contar, shantenContagem } from '../logica'
import type { OpcaoDescarte } from '../logica/tipos'

function semUma<T>(lista: T[], item: T): T[] {
  const indice = lista.indexOf(item)
  return lista.filter((_, posicao) => posicao !== indice)
}

/** Tenpai com yaku de ron sem contar o riichi (Pinfu, Tan'yao, Yakuhai…). */
function tenpaiComYaku(mao: Mao, pedras: string[], configuracao: ConfiguracaoCalculo): boolean {
  const candidata: Mao = { ...mao, pedras, indiceAgari: -1, agariMeld: null, agari: 'ron', riichi: null }
  return calcularEsperasPossiveis(candidata, configuracao, 13).some((espera) => !espera.semYaku)
}

/**
 * Pedras úteis (contando as que restam) que levam a um tenpai com yaku sem
 * riichi: para cada compra, vale se algum descarte deixa a mão assim.
 */
export function ukeireComYaku(mao: Mao, opcao: OpcaoDescarte, configuracao: ConfiguracaoCalculo): number {
  const base = semUma(mao.pedras, opcao.pedra)
  const melds = mao.melds.length
  let total = 0
  for (const { pedra: compra, restantes } of opcao.ukeire) {
    if (restantes === 0) continue
    const quatorze = [...base, compra]
    const serve = [...new Set(quatorze)].some((descarte) => {
      const treze = semUma(quatorze, descarte)
      return shantenContagem(contar(treze), melds) === 0 && tenpaiComYaku(mao, treze, configuracao)
    })
    if (serve) total += restantes
  }
  return total
}

/**
 * Riichi Book 1, cap. 1: com o mesmo shanten (1-shanten) e as mesmas pedras
 * úteis, vale mais o descarte em que mais compras deixam tenpai com yaku.
 * Reordena só o grupo empatado com a melhor opção.
 */
export function desempatarPorYaku(opcoes: OpcaoDescarte[], mao: Mao, configuracao: ConfiguracaoCalculo): OpcaoDescarte[] {
  const [melhor] = opcoes
  if (!melhor || melhor.shanten !== 1) return opcoes
  const empatadas = opcoes.filter(
    (opcao) => opcao.shanten === melhor.shanten && opcao.totalUkeire === melhor.totalUkeire,
  )
  if (empatadas.length < 2) return opcoes
  const comYaku = new Map(empatadas.map((opcao) => [opcao, ukeireComYaku(mao, opcao, configuracao)]))
  const ordenadas = [...empatadas].sort((a, b) => (comYaku.get(b) ?? 0) - (comYaku.get(a) ?? 0))
  return [...ordenadas, ...opcoes.filter((opcao) => !comYaku.has(opcao))]
}
