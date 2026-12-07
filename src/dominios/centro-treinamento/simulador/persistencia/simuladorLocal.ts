/**
 * Números do Simulador para o Perfil, em `riichi-treino-v1` (a chave da spec,
 * em `simulador`). Só as mãos sem dicas e sem repetir contam. Outras partes do
 * Treino podem guardar na mesma chave: gravar mantém o resto.
 */
export const CHAVE_TREINO = 'riichi-treino-v1'

export interface EstatisticasSimulador {
  jogadas: number
  /** De 0 a 1. */
  precisaoMedia: number
  melhorPrecisao: number
  /** Mãos que terminaram em tenpai ou tsumo. */
  tenpais: number
  shantenRespondidas: number
  shantenCertas: number
}

export const ESTATISTICAS_VAZIAS: EstatisticasSimulador = {
  jogadas: 0,
  precisaoMedia: 0,
  melhorPrecisao: 0,
  tenpais: 0,
  shantenRespondidas: 0,
  shantenCertas: 0,
}

function lerTreino(): Record<string, unknown> {
  try {
    const valor: unknown = JSON.parse(window.localStorage.getItem(CHAVE_TREINO) ?? '{}')
    return valor && typeof valor === 'object' && !Array.isArray(valor)
      ? (valor as Record<string, unknown>)
      : {}
  } catch {
    return {}
  }
}

const numero = (valor: unknown) =>
  typeof valor === 'number' && Number.isFinite(valor) && valor >= 0 ? valor : 0

export function lerEstatisticasSimulador(): EstatisticasSimulador {
  const salvo = lerTreino().simulador
  if (!salvo || typeof salvo !== 'object') return ESTATISTICAS_VAZIAS
  const campos = salvo as Record<string, unknown>
  return {
    jogadas: numero(campos.jogadas),
    precisaoMedia: Math.min(1, numero(campos.precisaoMedia)),
    melhorPrecisao: Math.min(1, numero(campos.melhorPrecisao)),
    tenpais: numero(campos.tenpais),
    shantenRespondidas: numero(campos.shantenRespondidas),
    shantenCertas: numero(campos.shantenCertas),
  }
}

function gravar(estatisticas: EstatisticasSimulador) {
  try {
    window.localStorage.setItem(
      CHAVE_TREINO,
      JSON.stringify({ ...lerTreino(), simulador: estatisticas }),
    )
  } catch {
    // Sem armazenamento, os números valem só enquanto o app está aberto.
  }
}

export function somarMao(
  atual: EstatisticasSimulador,
  precisao: number,
  tenpai: boolean,
): EstatisticasSimulador {
  const jogadas = atual.jogadas + 1
  return {
    ...atual,
    jogadas,
    precisaoMedia: (atual.precisaoMedia * atual.jogadas + precisao) / jogadas,
    melhorPrecisao: Math.max(atual.melhorPrecisao, precisao),
    tenpais: atual.tenpais + (tenpai ? 1 : 0),
  }
}

export function somarShanten(atual: EstatisticasSimulador, certa: boolean): EstatisticasSimulador {
  return {
    ...atual,
    shantenRespondidas: atual.shantenRespondidas + 1,
    shantenCertas: atual.shantenCertas + (certa ? 1 : 0),
  }
}

export const registrarMaoSimulador = (precisao: number, tenpai: boolean) =>
  gravar(somarMao(lerEstatisticasSimulador(), precisao, tenpai))

export const registrarShantenSimulador = (certa: boolean) =>
  gravar(somarShanten(lerEstatisticasSimulador(), certa))

/** O que está em `riichi-treino-v1`, para o arquivo de progresso. */
export function lerTreinoParaExportar(): Record<string, unknown> | null {
  const treino = lerTreino()
  return Object.keys(treino).length > 0 ? treino : null
}

export function substituirTreino(treino: Record<string, unknown>) {
  try {
    window.localStorage.setItem(CHAVE_TREINO, JSON.stringify(treino))
  } catch {
    // Sem armazenamento, não há o que substituir.
  }
}
