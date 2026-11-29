/**
 * Grades All Leste de 4 rodadas calculadas por este app (`npm run gerar:grades`), para os
 * tamanhos em que buscar na hora é lento ou não acha o melhor: 8 e 12 no mínimo de
 * duplas repetidas (24 e 18) e 16 e 24 sem nenhuma. Índices de jogador, mesa a mesa,
 * na ordem 東 南 西 北. Cada sorteio troca quem é quem e a ordem das mesas: só
 * transformações que não mudam ventos nem encontros.
 */
import { embaralhar, inteiroAleatorioSeguro, type InteiroAleatorio } from '@/compartilhado/sorteio/aleatorio'
import GRADES from './gradesProntas.json'

/** A grade pronta com os jogadores sorteados, ou null sem grade para esse tamanho. */
export function gradePronta(
  jogadores: readonly string[],
  rodadas: number,
  aleatorio: InteiroAleatorio = inteiroAleatorioSeguro,
): string[][][] | null {
  const grade = (GRADES as Record<string, number[][][]>)[jogadores.length]
  if (!grade || rodadas !== grade.length) return null
  const quem = embaralhar(jogadores, aleatorio)
  return grade.map((mesas) => embaralhar(mesas, aleatorio).map((mesa) => mesa.map((indice) => quem[indice])))
}
