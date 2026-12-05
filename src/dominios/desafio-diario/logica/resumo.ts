import { diaAnterior, QUADRADO } from './desafio'
import type { HistoricoDesafio, RegistroDia } from './tipos'

/**
 * O histórico pessoal do Desafio do dia (spec centro-treinamento.md, Goal 3):
 * números, o calendário dos dias jogados e o texto de compartilhar. Puro.
 */

export interface ResumoDesafio {
  /** Dias terminados. */
  dias: number
  mediaPontos: number | null
  melhorNota: number | null
  melhorTempoMs: number | null
  tempoMedioMs: number | null
  /** Dias seguidos até hoje, ou até ontem se hoje ainda não terminou. */
  sequenciaAtual: number
  melhorSequencia: number
}

const media = (valores: number[]) =>
  valores.length > 0 ? valores.reduce((soma, valor) => soma + valor, 0) / valores.length : null

export function resumoDoHistorico(historico: HistoricoDesafio, hoje: string): ResumoDesafio {
  const feitos = Object.entries(historico)
    .filter(([, registro]) => registro.concluido)
    .sort(([uma], [outra]) => uma.localeCompare(outra))
  const tempos = feitos.map(([, registro]) => registro.tempoMs)

  let melhorSequencia = 0
  let seguidos = 0
  let anterior: string | null = null
  for (const [data] of feitos) {
    seguidos = anterior !== null && diaAnterior(data) === anterior ? seguidos + 1 : 1
    melhorSequencia = Math.max(melhorSequencia, seguidos)
    anterior = data
  }

  let sequenciaAtual = 0
  let dia = historico[hoje]?.concluido ? hoje : diaAnterior(hoje)
  while (historico[dia]?.concluido) {
    sequenciaAtual++
    dia = diaAnterior(dia)
  }

  return {
    dias: feitos.length,
    mediaPontos: media(feitos.map(([, registro]) => registro.acertos)),
    melhorNota: feitos.length > 0 ? Math.max(...feitos.map(([, registro]) => registro.acertos)) : null,
    melhorTempoMs: tempos.length > 0 ? Math.min(...tempos) : null,
    tempoMedioMs: media(tempos),
    sequenciaAtual,
    melhorSequencia,
  }
}

/** Nível da casa do calendário: 0 sem desafio, 1 começado, 2 a 5 pela nota terminada. */
export type NivelDia = 0 | 1 | 2 | 3 | 4 | 5

export interface DiaCalendario {
  data: string
  nivel: NivelDia
  registro: RegistroDia | null
}

export const SEMANAS_DO_CALENDARIO = 12

export function nivelDoDia(registro: RegistroDia | undefined): NivelDia {
  if (!registro) return 0
  if (!registro.concluido) return 1
  const fracao = registro.acertos / (registro.total ?? 10)
  if (fracao > 0.75) return 5
  if (fracao > 0.5) return 4
  if (fracao > 0.25) return 3
  return 2
}

/** Dia da semana de segunda (0) a domingo (6), sem fuso. */
function diaDaSemana(data: string): number {
  const [ano, mes, dia] = data.split('-').map(Number)
  return (new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay() + 6) % 7
}

/**
 * As últimas semanas, de segunda a domingo, em colunas (uma por semana), como
 * no calendário do GitHub. A última coluna é a semana de hoje e para em hoje.
 */
export function calendarioDoHistorico(
  historico: HistoricoDesafio,
  hoje: string,
  semanas = SEMANAS_DO_CALENDARIO,
): DiaCalendario[][] {
  let inicio = hoje
  for (let volta = 0; volta < diaDaSemana(hoje) + (semanas - 1) * 7; volta++) inicio = diaAnterior(inicio)
  const dias: string[] = []
  for (let dia = hoje; dia >= inicio; dia = diaAnterior(dia)) dias.unshift(dia)
  const colunas: DiaCalendario[][] = []
  dias.forEach((data, posicao) => {
    if (posicao % 7 === 0) colunas.push([])
    const registro = historico[data] ?? null
    colunas[colunas.length - 1].push({ data, nivel: nivelDoDia(registro ?? undefined), registro })
  })
  return colunas
}

/**
 * Texto de compartilhar (spec): o título com a data, a nota e o tempo, e um
 * quadrado por desafio. `titulo` e `nota` já vêm no idioma.
 */
export function textoDeCompartilhar(titulo: string, nota: string, tempo: string, registro: RegistroDia): string {
  const quadrados = registro.respostas.map(({ resultado }) => QUADRADO[resultado]).join('')
  return `${titulo}\n${nota} · ${tempo}\n${quadrados}`
}
