/**
 * Apostas de uma partida, em TypeScript puro. Os valores são sempre em Riichi Coin (RC),
 * a moeda do app, nunca em moeda real (decisão do usuário em 20/12/2026). Guardados em
 * centésimos de RC, inteiros, nunca em número quebrado.
 */
export interface ConfigApostas {
  ativa: boolean
  /** "A cada 1.000 pontos": pontos de uma unidade da aposta. */
  pontosPorUnidade: number
  /** Quanto vale uma unidade, em centésimos de RC (25 = 0,25 RC). */
  valorPorUnidade: number
}

/** Casas decimais da Riichi Coin. */
export const CASAS_RC = 2

/** Atalhos de valor, em centésimos de RC: 0,10 · 0,25 · 0,50 · 1,00 RC. */
export const ATALHOS_VALOR = [10, 25, 50, 100] as const

export function apostasPadrao(): ConfigApostas {
  return { ativa: false, pontosPorUnidade: 1000, valorPorUnidade: 25 }
}

/** "2,25 RC" e "-2,25 RC", com o separador decimal do idioma e espaço que não quebra. */
export function formatarDinheiro(centesimos: number, idioma: string): string {
  const numero = new Intl.NumberFormat(idioma, {
    minimumFractionDigits: CASAS_RC,
    maximumFractionDigits: CASAS_RC,
  }).format(Math.abs(centesimos) / 10 ** CASAS_RC)
  return `${centesimos < 0 ? '-' : ''}${numero}\u00a0RC`
}

const inteiroPositivo = (valor: unknown): valor is number =>
  typeof valor === 'number' && Number.isInteger(valor) && valor > 0

export function apostasValidas(apostas: ConfigApostas): boolean {
  return inteiroPositivo(apostas.pontosPorUnidade) && inteiroPositivo(apostas.valorPorUnidade)
}

/** Lê o que veio salvo ou importado. Ausente ou com problema = apostas desligadas. */
export function lerApostas(salvo: unknown): ConfigApostas | undefined {
  if (!salvo || typeof salvo !== 'object') return undefined
  const lido = salvo as Partial<ConfigApostas>
  const apostas: ConfigApostas = {
    ativa: lido.ativa === true,
    pontosPorUnidade: lido.pontosPorUnidade as number,
    valorPorUnidade: lido.valorPorUnidade as number,
  }
  return apostasValidas(apostas) ? apostas : undefined
}

export function apostasLigadas(apostas: ConfigApostas | undefined): apostas is ConfigApostas {
  return !!apostas?.ativa && apostasValidas(apostas)
}
