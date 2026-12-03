import { parseMao } from '@/compartilhado/mahjong/notacao'
import { contar } from '@/dominios/analisador-descarte/logica/pedras'
import { classificarEspera } from '@/dominios/analisador-descarte/logica/esperas'
import { shantenContagem } from '@/dominios/analisador-descarte/logica/shanten'
import { ukeireDe } from '@/dominios/analisador-descarte/logica/ukeire'
import type { FormaEspera, PedraUkeire } from '@/dominios/analisador-descarte/logica/tipos'
import { FONTES_XP, type EventoXp } from '@/dominios/gamificacao/logica/xp'
import { gerarEsperas, gerarShanten, type Aleatorio } from './geradores'
import type { Dificuldade, PerguntaTreino, RespostaTreino } from './tipos'

/** Uma sessão do Treino tem sempre 10 perguntas (spec centro-treinamento.md, Goal 2). */
export const PERGUNTAS_POR_SESSAO = 10

export type ModoComPerguntas = PerguntaTreino['tipo']

const GERADORES: Record<ModoComPerguntas, (dificuldade: Dificuldade, aleatorio: Aleatorio) => PerguntaTreino> = {
  shanten: gerarShanten,
  esperas: gerarEsperas,
}

/** As 10 perguntas da sessão, sem repetir mão. */
export function gerarSessao(
  modo: ModoComPerguntas,
  dificuldade: Dificuldade,
  aleatorio: Aleatorio = Math.random,
): PerguntaTreino[] {
  const perguntas: PerguntaTreino[] = []
  const maos = new Set<string>()
  while (perguntas.length < PERGUNTAS_POR_SESSAO) {
    const pergunta = GERADORES[modo](dificuldade, aleatorio)
    if (maos.has(pergunta.mao)) continue
    maos.add(pergunta.mao)
    perguntas.push(pergunta)
  }
  return perguntas
}

/** Mesmo conjunto de pedras, sem olhar a ordem (esperas: tem que marcar todas e só elas). */
export function mesmoConjunto(primeiro: readonly string[], segundo: readonly string[]): boolean {
  const unicos = new Set(primeiro)
  return unicos.size === new Set(segundo).size && segundo.every((pedra) => unicos.has(pedra))
}

export function acertou(pergunta: PerguntaTreino, resposta: RespostaTreino): boolean {
  if (pergunta.tipo === 'esperas') return Array.isArray(resposta) && mesmoConjunto(pergunta.resposta, resposta)
  return pergunta.resposta === resposta
}

/** Pedras que baixam o shanten da mão e quantas ainda restam (4 menos as da mão). */
export function pedrasUteis(mao: string): PedraUkeire[] {
  const contagem = contar(parseMao(mao))
  const shanten = shantenContagem(contagem, 0)
  return ukeireDe(contagem, { alvo: 'eficiencia', melds: [], pedrasValor: [] }, shanten, contagem)
}

/** Forma da espera de uma mão em tenpai (ryanmen, kanchan, múltipla…), ou null fora do tenpai. */
export function formaDaEspera(mao: string): FormaEspera | null {
  return classificarEspera(contar(parseMao(mao)), 0)?.forma ?? null
}

/**
 * XP do Treino (spec centro-treinamento.md, Goal 5): 2 × dificuldade por acerto,
 * com o limite diário da fonte, e +10 na sessão com 10 acertos. A chave junta o
 * id da sessão e a pergunta, para cada acerto contar uma vez só.
 */
export function eventoDoAcerto(idSessao: string, indice: number, dificuldade: Dificuldade): EventoXp {
  return { fonte: FONTES_XP.treinoAcerto, chave: `${idSessao}-${indice + 1}`, xp: FONTES_XP.treinoAcerto.xp * dificuldade }
}

export function eventoDaSessaoPerfeita(idSessao: string): EventoXp {
  return { fonte: FONTES_XP.treinoSessaoPerfeita, chave: idSessao }
}

/** Id curto e único o bastante para as chaves de XP de uma sessão. */
export function novoIdSessao(agora: Date, aleatorio: Aleatorio = Math.random): string {
  return `${agora.getTime().toString(36)}${Math.floor(aleatorio() * 1296).toString(36)}`
}
