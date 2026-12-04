import { lerMaoMinha, type MaoMinha } from './perfil'

/**
 * Perfil fantasma (pedido do usuário em 03/12/2026): quando a mão da calculadora
 * é de outro jogador cadastrado, ela fica guardada para ele, sem tela própria,
 * para estatísticas futuras (o Ranking, por exemplo). Guarda as últimas 100 mãos
 * de cada jogador, pelo id do cadastro.
 */
export const LIMITE_MAOS_FANTASMA = 100

export type PerfisFantasma = Record<string, MaoMinha[]>

/** Junta a mão às do jogador, sem repetir o id, e deixa só as últimas 100. */
export function guardarMaoFantasma(perfis: PerfisFantasma, jogadorId: string, mao: MaoMinha): PerfisFantasma {
  const maos = (perfis[jogadorId] ?? []).filter(({ id }) => id !== mao.id)
  return { ...perfis, [jogadorId]: [...maos, mao].slice(-LIMITE_MAOS_FANTASMA) }
}

/** Tira a mão do jogador (a dona trocou ou voltou a Ninguém). */
export function tirarMaoFantasma(perfis: PerfisFantasma, jogadorId: string, id: string): PerfisFantasma {
  const maos = perfis[jogadorId]
  if (!maos?.some((mao) => mao.id === id)) return perfis
  const restantes = maos.filter((mao) => mao.id !== id)
  const outros = Object.fromEntries(Object.entries(perfis).filter(([outroId]) => outroId !== jogadorId))
  return restantes.length > 0 ? { ...outros, [jogadorId]: restantes } : outros
}

/** Lê os perfis salvos, descartando o que não for mão válida. */
export function interpretarPerfisFantasma(valor: unknown): PerfisFantasma {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) return {}
  return Object.fromEntries(
    Object.entries(valor)
      .map(([jogadorId, maos]): [string, MaoMinha[]] => [jogadorId, Array.isArray(maos) ? maos.flatMap(lerMaoMinha) : []])
      .filter(([, maos]) => maos.length > 0),
  )
}

/** Quantos donos recentes a escolha mostra no topo, depois de você. */
export const LIMITE_DONOS_RECENTES = 4

export function comDonoRecente(recentes: readonly string[], jogadorId: string): string[] {
  return [jogadorId, ...recentes.filter((id) => id !== jogadorId)].slice(0, LIMITE_DONOS_RECENTES)
}
