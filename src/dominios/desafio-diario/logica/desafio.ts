import { FONTES_XP, type EventoXp } from '@/dominios/gamificacao/logica/xp'
import { corrigirHanFu, yakuCertos } from '@/dominios/centro-treinamento/logica/batida'
import { notaDaResposta } from '@/dominios/centro-treinamento/logica/sessao'
import type {
  RespostaPontos,
  RespostaTreino,
  RespostaYaku,
} from '@/dominios/centro-treinamento/logica/tipos'
import type {
  Desafio,
  HistoricoDesafio,
  PerguntaDesafio,
  RegistroDia,
  RespostaDesafio,
  Resultado,
} from './tipos'

/** Han e fu certos no Calcular pontos (os 3 pontos da etapa). */
const PONTOS_DO_HAN_FU = 3

/**
 * Regras do Desafio do dia (spec centro-treinamento.md, Goals 3 e 5): correção,
 * pontos, XP e a sequência de dias. Funções puras.
 */

/** "2026-12" de "2026-12-03". */
export const mesDaData = (data: string) => data.slice(0, 7)

/** "03/12/2026" (a data do desafio no formato do Brasil, como na spec). */
export function dataCurta(data: string): string {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

/** Dia anterior a uma data AAAA-MM-DD, sem fuso (conta no calendário). */
export function diaAnterior(data: string): string {
  const [ano, mes, dia] = data.split('-').map(Number)
  const anterior = new Date(Date.UTC(ano, mes - 1, dia - 1))
  return anterior.toISOString().slice(0, 10)
}

/**
 * Resolução e Yaku valem 1 ou nada (o descarte aceitável vale meio). Na
 * pontuação, o han e o fu certos e o pagamento certo valem 1, só um dos dois
 * vale meio (decisão do usuário em 05/12/2026).
 */
export function corrigir(pergunta: PerguntaDesafio, resposta: RespostaDesafio): Resultado {
  if (pergunta.tipo === 'yaku') {
    const marcada = resposta as RespostaYaku
    return Array.isArray(marcada?.yaku) && yakuCertos(pergunta.yaku.resposta, marcada)
      ? 'certa'
      : 'errada'
  }
  if (pergunta.tipo === 'pontos') {
    const { han, fu, opcao } = resposta as RespostaPontos
    const hanFu = corrigirHanFu(pergunta, han, fu).pontos === PONTOS_DO_HAN_FU
    const pagamento = opcao === pergunta.resposta
    return hanFu && pagamento ? 'certa' : hanFu || pagamento ? 'aceitavel' : 'errada'
  }
  const nota = notaDaResposta(pergunta, resposta as RespostaTreino)
  return nota === 1 ? 'certa' : nota > 0 ? 'aceitavel' : 'errada'
}

export const PONTOS: Record<Resultado, number> = { certa: 1, aceitavel: 0.5, errada: 0 }

export function somarPontos(resultados: readonly Resultado[]): number {
  return resultados.reduce((soma, resultado) => soma + PONTOS[resultado], 0)
}

/** Menos de 5 minutos, com 8 ou mais, dá o bônus de rapidez. */
export const TEMPO_RAPIDO_MS = 5 * 60 * 1000
export const PONTOS_RAPIDO = 8
export const MAXIMO_DIAS_SEQUENCIA = 7

/** XP de uma resposta do dia oficial: 5 × dificuldade a certa, 2 × dificuldade a aceitável (meio ponto). */
export function eventoDaResposta(
  data: string,
  desafio: Desafio,
  resultado: Resultado,
): EventoXp | null {
  if (resultado === 'errada') return null
  const xp =
    (resultado === 'certa' ? FONTES_XP.desafioAcerto.xp : FONTES_XP.desafioAceitavel.xp) *
    desafio.dificuldade
  const fonte = resultado === 'certa' ? FONTES_XP.desafioAcerto : FONTES_XP.desafioAceitavel
  return { fonte, chave: `${data}-${desafio.id}`, xp }
}

/**
 * Dias seguidos com o desafio concluído, terminando em `data` (que precisa
 * estar concluída para contar).
 */
export function sequenciaAte(historico: HistoricoDesafio, data: string): number {
  let dias = 0
  for (let dia = data; historico[dia]?.concluido; dia = diaAnterior(dia)) dias++
  return dias
}

/** Bônus do fim do dia: 10 de 10 (+50), rápido (+20) e a sequência (+10 por dia, até +70). */
export function eventosDoFim(
  data: string,
  registro: RegistroDia,
  total: number,
  historico: HistoricoDesafio,
): EventoXp[] {
  const eventos: EventoXp[] = []
  if (registro.acertos === total) eventos.push({ fonte: FONTES_XP.desafioPerfeito, chave: data })
  if (registro.tempoMs < TEMPO_RAPIDO_MS && registro.acertos >= PONTOS_RAPIDO) {
    eventos.push({ fonte: FONTES_XP.desafioRapido, chave: data })
  }
  const sequencia = Math.min(sequenciaAte(historico, data), MAXIMO_DIAS_SEQUENCIA)
  if (sequencia > 0)
    eventos.push({
      fonte: FONTES_XP.desafioSequencia,
      chave: data,
      xp: FONTES_XP.desafioSequencia.xp * sequencia,
    })
  return eventos
}

/** 🟩 certa, 🟨 aceitável, 🟥 errada. */
export const QUADRADO: Record<Resultado, string> = { certa: '🟩', aceitavel: '🟨', errada: '🟥' }

/** "3:42" (ou "1:02:05" acima de uma hora). */
export function tempoCurto(ms: number): string {
  const segundos = Math.max(0, Math.floor(ms / 1000))
  const horas = Math.floor(segundos / 3600)
  const minutos = Math.floor((segundos % 3600) / 60)
  const resto = String(segundos % 60).padStart(2, '0')
  return horas > 0 ? `${horas}:${String(minutos).padStart(2, '0')}:${resto}` : `${minutos}:${resto}`
}
