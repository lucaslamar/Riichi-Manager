import type { ModoComPerguntas } from '../logica/sessao'
import { AJUSTES_PADRAO, PEDRAS_TREINO, type AjustesTreino, type MaoBase } from '../logica/tipos'

/**
 * O Treino guarda no aparelho os ajustes de cada modo e as mãos geradas que
 * ainda não estavam na base (até 500 por modo). Nenhuma das duas é progresso:
 * perder uma delas só volta os ajustes ao padrão e a base às 100 do app.
 */
export const CHAVE_AJUSTES_TREINO = 'riichi-treino-ajustes-v1'
export const CHAVE_MAOS_TREINO = 'riichi-treino-maos-v1'

type PorModo<T> = Partial<Record<ModoComPerguntas, T>>

function ler<T>(chave: string): PorModo<T> {
  try {
    const valor: unknown = JSON.parse(window.localStorage.getItem(chave) ?? '{}')
    return valor && typeof valor === 'object' ? (valor as PorModo<T>) : {}
  } catch {
    return {}
  }
}

function gravar<T>(chave: string, modo: ModoComPerguntas, valor: T) {
  try {
    window.localStorage.setItem(chave, JSON.stringify({ ...ler<T>(chave), [modo]: valor }))
  } catch {
    // Sem armazenamento, os ajustes e as mãos valem só enquanto o app está aberto.
  }
}

// As salvas antes de 03/12/2026 têm também a dificuldade, que hoje sai da própria mão.
const ehMaoBase = (item: unknown): item is MaoBase => typeof (item as MaoBase)?.mao === 'string'

export function lerAjustesTreino(modo: ModoComPerguntas): AjustesTreino {
  const { pedras, mostrarDora } = ler<Partial<AjustesTreino>>(CHAVE_AJUSTES_TREINO)[modo] ?? {}
  return {
    pedras: pedras && PEDRAS_TREINO.includes(pedras) ? pedras : AJUSTES_PADRAO.pedras,
    mostrarDora: typeof mostrarDora === 'boolean' ? mostrarDora : AJUSTES_PADRAO.mostrarDora,
  }
}

export function salvarAjustesTreino(modo: ModoComPerguntas, ajustes: AjustesTreino) {
  gravar(CHAVE_AJUSTES_TREINO, modo, ajustes)
}

export function lerMaosSalvas(modo: ModoComPerguntas): MaoBase[] {
  const salvas = ler<unknown[]>(CHAVE_MAOS_TREINO)[modo]
  return Array.isArray(salvas) ? salvas.filter(ehMaoBase) : []
}

export function salvarMaosSalvas(modo: ModoComPerguntas, maos: MaoBase[]) {
  gravar(CHAVE_MAOS_TREINO, modo, maos)
}
