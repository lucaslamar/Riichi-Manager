/**
 * Apostas de uma partida, em TypeScript puro. Dinheiro sempre em inteiros da menor
 * unidade da moeda (centavos no real), nunca em número quebrado.
 */
export interface ConfigApostas {
  ativa: boolean
  /** "A cada 1.000 pontos": pontos de uma unidade da aposta. */
  pontosPorUnidade: number
  /** Quanto vale uma unidade, na menor unidade da moeda (25 = R$ 0,25). */
  valorPorUnidade: number
  /** Código ISO 4217, guardado com a partida. */
  moeda: string
}

export const MOEDAS = ['BRL', 'USD', 'EUR', 'JPY', 'CNY', 'KRW'] as const

/** Atalhos de valor, na menor unidade da moeda: R$ 0,10 · 0,25 · 0,50 · 1,00. */
export const ATALHOS_VALOR = [10, 25, 50, 100] as const

const MOEDA_DO_IDIOMA: Record<string, string> = {
  'pt-BR': 'BRL',
  en: 'USD',
  es: 'EUR',
  ja: 'JPY',
  'zh-Hans': 'CNY',
  ko: 'KRW',
  lt: 'EUR',
}

export function moedaDoIdioma(idioma: string): string {
  return MOEDA_DO_IDIOMA[idioma] ?? 'USD'
}

export function apostasPadrao(idioma: string): ConfigApostas {
  return { ativa: false, pontosPorUnidade: 1000, valorPorUnidade: 25, moeda: moedaDoIdioma(idioma) }
}

/** Casas decimais da moeda (2 no real, 0 no iene). */
export function casasDaMoeda(moeda: string): number {
  return new Intl.NumberFormat('en', { style: 'currency', currency: moeda }).resolvedOptions()
    .maximumFractionDigits ?? 2
}

export function formatarDinheiro(centavos: number, moeda: string, idioma: string): string {
  return new Intl.NumberFormat(idioma, { style: 'currency', currency: moeda }).format(
    centavos / 10 ** casasDaMoeda(moeda),
  )
}

const inteiroPositivo = (valor: unknown): valor is number =>
  typeof valor === 'number' && Number.isInteger(valor) && valor > 0

function moedaValida(moeda: unknown): moeda is string {
  if (typeof moeda !== 'string' || !/^[A-Z]{3}$/.test(moeda)) return false
  try {
    casasDaMoeda(moeda)
    return true
  } catch {
    return false
  }
}

export function apostasValidas(apostas: ConfigApostas): boolean {
  return (
    inteiroPositivo(apostas.pontosPorUnidade) &&
    inteiroPositivo(apostas.valorPorUnidade) &&
    moedaValida(apostas.moeda)
  )
}

/** Lê o que veio salvo ou importado. Ausente ou com problema = apostas desligadas. */
export function lerApostas(salvo: unknown): ConfigApostas | undefined {
  if (!salvo || typeof salvo !== 'object') return undefined
  const lido = salvo as Partial<ConfigApostas>
  const apostas: ConfigApostas = {
    ativa: lido.ativa === true,
    pontosPorUnidade: lido.pontosPorUnidade as number,
    valorPorUnidade: lido.valorPorUnidade as number,
    moeda: lido.moeda as string,
  }
  return apostasValidas(apostas) ? apostas : undefined
}

export function apostasLigadas(apostas: ConfigApostas | undefined): apostas is ConfigApostas {
  return !!apostas?.ativa && apostasValidas(apostas)
}
