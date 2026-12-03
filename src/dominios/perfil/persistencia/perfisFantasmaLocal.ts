import type { MaoMinha } from '../logica/perfil'
import {
  comDonoRecente,
  guardarMaoFantasma,
  interpretarPerfisFantasma,
  tirarMaoFantasma,
  type PerfisFantasma,
} from '../logica/perfisFantasma'

/**
 * Perfis fantasma (as mãos dos outros jogadores, pelo id do cadastro) e os donos
 * escolhidos por último na calculadora. Sem armazenamento, valem só enquanto o
 * app está aberto.
 */
export const CHAVE_PERFIS_FANTASMA = 'riichi-perfis-fantasma-v1'
export const CHAVE_DONOS_RECENTES = 'riichi-donos-mao-recentes-v1'

function ler(chave: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(chave) ?? 'null')
  } catch {
    return null
  }
}

function gravar(chave: string, valor: unknown) {
  try {
    window.localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    // Sem armazenamento: nada a fazer.
  }
}

export function lerPerfisFantasma(): PerfisFantasma {
  return interpretarPerfisFantasma(ler(CHAVE_PERFIS_FANTASMA))
}

/** Guarda ou tira a mão do perfil fantasma do jogador. */
export function definirMaoFantasma(jogadorId: string, mao: MaoMinha, guardar: boolean) {
  const atuais = lerPerfisFantasma()
  gravar(
    CHAVE_PERFIS_FANTASMA,
    guardar ? guardarMaoFantasma(atuais, jogadorId, mao) : tirarMaoFantasma(atuais, jogadorId, mao.id),
  )
}

export function lerDonosRecentes(): string[] {
  const salvos = ler(CHAVE_DONOS_RECENTES)
  return Array.isArray(salvos) ? salvos.filter((id): id is string => typeof id === 'string') : []
}

export function lembrarDono(jogadorId: string) {
  gravar(CHAVE_DONOS_RECENTES, comDonoRecente(lerDonosRecentes(), jogadorId))
}
