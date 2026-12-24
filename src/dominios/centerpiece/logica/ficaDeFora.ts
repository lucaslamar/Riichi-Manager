/**
 * Quem fica de fora e quem vai para a mesa de Sanma no clube, em rodízio no mesmo
 * dia. Sem tela. O número aleatório vem de quem chama, para dar para testar.
 */
import { embaralhar, type InteiroAleatorio } from '@/compartilhado/sorteio/aleatorio'

/** Quantas mesas de 4 fecham, se há mesa de Sanma e quantos ficam de fora. */
export interface PlanoDeMesas {
  mesas: number
  sanma: boolean
  ficamDeFora: number
  podeSortear: boolean
}

/**
 * Com Sanma ligado, sobrar exatamente 3 vira uma mesa de 3. Sobrar 1 ou 2 (ou 3 com
 * Sanma desligado): ficam de fora.
 */
export function planoDeMesas(total: number, comSanma: boolean): PlanoDeMesas {
  const resto = total % 4
  const sanma = comSanma && resto === 3
  const mesas = Math.floor(total / 4)
  return { mesas, sanma, ficamDeFora: sanma ? 0 : resto, podeSortear: mesas > 0 || sanma }
}

/**
 * Escolhe `quantos` em rodízio: primeiro quem não está em `evitar`, depois quem foi
 * escolhido menos vezes (`vezes`). Empate é sorteado.
 */
export function escolherEmRodizio(
  candidatos: readonly string[],
  quantos: number,
  vezes: ReadonlyMap<string, number>,
  evitar: ReadonlySet<string>,
  aleatorio: InteiroAleatorio,
): string[] {
  const peso = (chave: string) => (evitar.has(chave) ? 1_000_000 : 0) + (vezes.get(chave) ?? 0)
  return [...embaralhar(candidatos, aleatorio)].sort((um, outro) => peso(um) - peso(outro)).slice(0, quantos)
}

/** Quantas vezes cada um aparece nas listas (ex.: quem ficou de fora em cada rodada). */
export function contarVezes(listas: readonly (readonly string[])[]): Map<string, number> {
  const vezes = new Map<string, number>()
  for (const lista of listas) for (const chave of lista) vezes.set(chave, (vezes.get(chave) ?? 0) + 1)
  return vezes
}
