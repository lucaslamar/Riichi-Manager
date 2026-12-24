/**
 * Chombo e penalidade do juiz lançados no resultado final. Puro, só dados
 * serializáveis. Valores em pontos do ranking: 20 tira 20,0 do resultado.
 */
import type { ConfigMesa } from './configMesa'
import type { Cadeira, Partida } from './partida'

export interface Penalidade {
  cadeira: Cadeira
  tipo: 'chombo' | 'juiz'
  valor: number
  /** Só aparece no app, nunca no texto ou na imagem compartilhada. */
  motivo?: string
}

/** O que está no formulário de cada pessoa. */
export interface PenalidadeDigitada {
  chombos: number
  /** Texto do campo, com vírgula ou ponto. */
  juiz: string
  motivo: string
}

export type PenalidadesDigitadas = Readonly<Record<string, PenalidadeDigitada>>

export const MAXIMO_CHOMBOS = 9
export const PENALIDADE_VAZIA: PenalidadeDigitada = { chombos: 0, juiz: '', motivo: '' }

/** null: a regra paga o chombo na mesa, então ele já está nos pontos. */
export function valorDoChombo(config: Pick<ConfigMesa, 'chombo'>): number | null {
  return config.chombo.tipo === 'fixo' ? config.chombo.valor / 1000 : null
}

/** Até 999, com uma casa. */
export const valorDigitavel = (texto: string) => /^(\d{1,3}([.,]\d?)?)?$/.test(texto)

const lerValor = (texto: string) => Number(texto.replace(',', '.')) || 0

/** Quanto o − e o + mudam na penalidade do juiz. Outro valor, a pessoa digita. */
export const PASSO_JUIZ = 5

/** Soma ao texto do campo, de 0 a 999. Zero deixa o campo vazio. */
export function somarAoJuiz(texto: string, quanto: number, escrever: (valor: number) => string): string {
  const valor = Math.min(999, Math.max(0, lerValor(texto) + quanto))
  return valor === 0 ? '' : escrever(valor)
}

/** Do formulário para a partida, na ordem dos lugares. */
export function penalidadesDaMesa(
  digitadas: PenalidadesDigitadas,
  jogadorIds: readonly (string | null)[],
  valorChombo: number | null,
): Penalidade[] {
  return jogadorIds.flatMap((id, indice): Penalidade[] => {
    const digitada = id ? digitadas[id] : undefined
    if (!digitada) return []
    const cadeira = indice as Cadeira
    const juiz = lerValor(digitada.juiz)
    const motivo = digitada.motivo.trim()
    return [
      ...Array.from({ length: valorChombo ? digitada.chombos : 0 }, () => ({
        cadeira,
        tipo: 'chombo' as const,
        valor: valorChombo ?? 0,
      })),
      ...(juiz > 0 ? [{ cadeira, tipo: 'juiz' as const, valor: juiz, ...(motivo ? { motivo } : {}) }] : []),
    ]
  })
}

/** De volta para o formulário, por jogador. */
export function digitarPenalidades(
  penalidades: readonly Penalidade[],
  jogadorIds: readonly (string | null)[],
  escrever: (valor: number) => string,
): PenalidadesDigitadas {
  const digitadas: Record<string, PenalidadeDigitada> = {}
  for (const { cadeira, tipo, valor, motivo } of penalidades) {
    const id = jogadorIds[cadeira]
    if (!id) continue
    const atual = digitadas[id] ?? PENALIDADE_VAZIA
    digitadas[id] =
      tipo === 'chombo'
        ? { ...atual, chombos: Math.min(MAXIMO_CHOMBOS, atual.chombos + 1) }
        : { ...atual, juiz: escrever(valor), motivo: motivo ?? '' }
  }
  return digitadas
}

/** Todas as da partida: as do registro e os chombos de valor fixo da mesa mão a mão. */
export function penalidadesDaPartida({ penalidades = [], eventos }: Partida): Penalidade[] {
  const daMesa = eventos.flatMap(({ detalhe }): Penalidade[] =>
    detalhe?.multa ? [{ cadeira: detalhe.multa.cadeira, tipo: 'chombo', valor: detalhe.multa.valor / 1000 }] : [],
  )
  return [...daMesa, ...penalidades]
}

/** Lê uma lista salva sem confiar nela: o que não serve sai. */
export function lerPenalidades(valor: unknown): Penalidade[] {
  if (!Array.isArray(valor)) return []
  return (valor as (Partial<Penalidade> | null)[]).flatMap((item): Penalidade[] => {
    const { cadeira, tipo, valor: pontos, motivo } = item ?? {}
    if (cadeira === undefined || ![0, 1, 2, 3].includes(cadeira)) return []
    if ((tipo !== 'chombo' && tipo !== 'juiz') || !Number.isFinite(pontos) || (pontos as number) <= 0) return []
    return [{ cadeira, tipo, valor: pontos as number, ...(typeof motivo === 'string' && motivo ? { motivo } : {}) }]
  })
}
