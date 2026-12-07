import { FONTES_XP, type EventoXp } from '@/dominios/gamificacao/logica/xp'
import type { EstadoSimulador, Fim, Jogada } from './jogo'

/** XP do Simulador (spec simulador.md Goal 9), dentro do limite diário do Treino. */
export const XP_SIMULADOR = {
  verde: 2,
  amarelo: 1,
  tenpai: 10,
  tsumo: 20,
  precisao: 15,
  shantenInicial: 3,
  shantenTurno: 1,
} as const

/** Precisão que vale o bônus no fim da mão. */
export const PRECISAO_DO_BONUS = 0.8

/** Shanten das opções da pergunta: de Tenpai a 5, e o 5 vale "5 ou mais". */
export const OPCOES_SHANTEN = [0, 1, 2, 3, 4, 5]

export const respostaCertaDoShanten = (shanten: number) =>
  Math.min(shanten, OPCOES_SHANTEN[OPCOES_SHANTEN.length - 1])

/**
 * Evento de XP do Simulador. Entra pela fonte do acerto do Treino, para somar no
 * mesmo limite de 150 por dia. A chave junta a semente da mão e o que rendeu,
 * para cada turno contar uma vez só, também jogando a mesma mão de novo.
 */
export function eventoDoSimulador(semente: string, chave: string, xp: number): EventoXp {
  return { fonte: FONTES_XP.treinoAcerto, chave: `sim-${semente}-${chave}`, xp }
}

/**
 * Pedras úteis perdidas no turno (decisão do usuário em 05/12/2026): o verde não
 * perde nada, o amarelo perde a diferença para a melhor e o vermelho perde todas as da melhor.
 */
export function perdidasNaJogada({ cor, escolhida, melhor }: Jogada): number {
  if (cor === 'verde') return 0
  return cor === 'amarelo' ? melhor.total - escolhida.total : melhor.total
}

export interface ResumoMao {
  fim: Fim
  verdes: number
  amarelos: number
  vermelhos: number
  /** Verdes sobre o total de descartes, de 0 a 1 (null sem descarte). */
  precisao: number | null
  perdidasPorTurno: number
  /** Posição da jogada que mais perdeu pedras úteis (null quando tudo foi verde). */
  pior: number | null
  /** Turno do tenpai (o primeiro descarte que deixou a mão em tenpai) ou do tsumo. */
  turnoFinal: number | null
}

export function resumoDaMao(estado: EstadoSimulador): ResumoMao {
  const { jogadas } = estado
  const contar = (cor: Jogada['cor']) => jogadas.filter((jogada) => jogada.cor === cor).length
  const perdidas = jogadas.map(perdidasNaJogada)
  let pior: number | null = null
  perdidas.forEach((valor, posicao) => {
    if (jogadas[posicao].cor !== 'verde' && (pior === null || valor > perdidas[pior]))
      pior = posicao
  })
  const primeiroTenpai = jogadas.findIndex((jogada) => jogada.escolhida.shanten === 0)
  return {
    fim: estado.fim ?? 'noten',
    verdes: contar('verde'),
    amarelos: contar('amarelo'),
    vermelhos: contar('vermelho'),
    precisao: jogadas.length > 0 ? contar('verde') / jogadas.length : null,
    perdidasPorTurno:
      jogadas.length > 0 ? perdidas.reduce((soma, valor) => soma + valor, 0) / jogadas.length : 0,
    pior,
    turnoFinal:
      estado.fim === 'tsumo' ? jogadas.length + 1 : primeiroTenpai >= 0 ? primeiroTenpai + 1 : null,
  }
}

/** XP de um descarte: a cor, e o primeiro tenpai da mão. */
export function xpDoDescarte(
  antes: EstadoSimulador,
  depois: EstadoSimulador,
): { chave: string; xp: number }[] {
  const jogada = depois.jogadas[depois.jogadas.length - 1]
  const turno = depois.jogadas.length
  const eventos: { chave: string; xp: number }[] = []
  if (jogada.cor !== 'vermelho') eventos.push({ chave: `t${turno}`, xp: XP_SIMULADOR[jogada.cor] })
  const jaEstavaEmTenpai = antes.jogadas.some((anterior) => anterior.escolhida.shanten === 0)
  if (jogada.escolhida.shanten === 0 && !jaEstavaEmTenpai)
    eventos.push({ chave: 'tenpai', xp: XP_SIMULADOR.tenpai })
  if (depois.fim === 'tsumo') eventos.push({ chave: 'tsumo', xp: XP_SIMULADOR.tsumo })
  if (depois.fim) {
    const { precisao } = resumoDaMao(depois)
    if (precisao !== null && precisao >= PRECISAO_DO_BONUS)
      eventos.push({ chave: 'precisao', xp: XP_SIMULADOR.precisao })
  }
  return eventos
}

/** Quadrados do texto de compartilhar: 🟩12 🟨4 🟥2. */
export function quadradosDoResumo({ verdes, amarelos, vermelhos }: ResumoMao): string {
  return `🟩${verdes} 🟨${amarelos} 🟥${vermelhos}`
}
