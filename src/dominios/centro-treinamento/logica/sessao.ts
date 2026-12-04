import { parseMao } from '@/compartilhado/mahjong/notacao'
import { codigoPedra, contar } from '@/dominios/analisador-descarte/logica/pedras'
import { classificarEspera, pedrasQueCompletam } from '@/dominios/analisador-descarte/logica/esperas'
import { shantenContagem } from '@/dominios/analisador-descarte/logica/shanten'
import { ukeireDe } from '@/dominios/analisador-descarte/logica/ukeire'
import type { FormaEspera, PedraUkeire } from '@/dominios/analisador-descarte/logica/tipos'
import { FONTES_XP, type EventoXp } from '@/dominios/gamificacao/logica/xp'
import {
  cabeNasPedras,
  dificuldadeDasEsperas,
  dificuldadeDoShanten,
  dificuldadeDoUkeire,
  formaMaisProxima,
  gerarDescarte,
  gerarDescarteIishanten,
  gerarEsperas,
  gerarShanten,
  gerarUkeire,
  perguntaDeDescarte,
  ukeireDaMao,
  type Aleatorio,
} from './geradores'
import { gerarPontos, gerarYaku, pontosDaResposta, PONTOS_POR_MAO } from './batida'
import type {
  AjustesTreino,
  Dificuldade,
  MaoBase,
  NotaTreino,
  PedrasTreino,
  PerguntaTreino,
  RespostaTreino,
  RespostaPontos,
  RespostaYaku,
} from './tipos'

export type ModoComPerguntas = PerguntaTreino['tipo']

const GERADORES: Record<
  ModoComPerguntas,
  (aleatorio: Aleatorio, pedras: PedrasTreino) => PerguntaTreino
> = {
  shanten: gerarShanten,
  esperas: gerarEsperas,
  ukeire: gerarUkeire,
  descarte: gerarDescarte,
  descarteIishanten: gerarDescarteIishanten,
  yaku: gerarYaku,
  pontos: gerarPontos,
}

/** Yaku e Pontos: a mão pronta vem com o contexto da batida, que a base não guarda. Sempre gerada na hora. */
export const MODOS_SEM_BASE: readonly ModoComPerguntas[] = ['yaku', 'pontos']

/** Mãos guardadas no aparelho por modo. Passou disso, sai a mais antiga. */
export const LIMITE_MAOS_SALVAS = 500

/** Chance de a próxima pergunta vir da base (pronta ou salva) em vez de uma mão nova. */
const CHANCE_DA_BASE = 0.5

/** A pergunta de uma mão da base: a resposta sai do motor do analisador, nunca da base. */
export function perguntaDaMao(modo: ModoComPerguntas, { mao }: MaoBase): PerguntaTreino {
  const contagem = contar(parseMao(mao))
  if (modo === 'esperas') {
    const esperas = pedrasQueCompletam(contagem, 0)
    const dificuldade = dificuldadeDasEsperas(esperas.length, contagem)
    return { tipo: 'esperas', dificuldade, mao, resposta: esperas.map(codigoPedra) }
  }
  if (modo === 'descarte' || modo === 'descarteIishanten') return perguntaDeDescarte(modo, contagem)
  if (modo === 'ukeire') {
    const { pedras, total } = ukeireDaMao(contagem)
    return { tipo: 'ukeire', dificuldade: dificuldadeDoUkeire(pedras.length), mao, resposta: pedras, total }
  }
  const shanten = shantenContagem(contagem, 0)
  const dificuldade = dificuldadeDoShanten(shanten, contagem)
  return { tipo: 'shanten', dificuldade, mao, resposta: shanten, forma: formaMaisProxima(contagem) }
}

/** A mão da base serve para os ajustes: só pedras permitidas. */
export function servePara({ mao }: MaoBase, ajustes: AjustesTreino): boolean {
  return cabeNasPedras(contar(parseMao(mao)), ajustes.pedras)
}

export interface ProximaPergunta {
  pergunta: PerguntaTreino
  /** Mão gerada agora que ainda não está na base nem nas salvas: guardar no aparelho. */
  nova: MaoBase | null
}

/**
 * Treino sem fim: metade das vezes uma mão da base que sirva aos ajustes, metade
 * uma mão nova. Não repete as mãos recentes. A mão nova que ainda não existe
 * volta em `nova`, para entrar nas salvas e se misturar com a base.
 */
export function proximaPergunta(
  modo: ModoComPerguntas,
  ajustes: AjustesTreino,
  conhecidas: readonly MaoBase[],
  recentes: ReadonlySet<string>,
  aleatorio: Aleatorio = Math.random,
): ProximaPergunta {
  const candidatas = conhecidas.filter((item) => !recentes.has(item.mao) && servePara(item, ajustes))
  if (candidatas.length > 0 && aleatorio() < CHANCE_DA_BASE) {
    return { pergunta: perguntaDaMao(modo, candidatas[Math.floor(aleatorio() * candidatas.length)]), nova: null }
  }
  let pergunta = GERADORES[modo](aleatorio, ajustes.pedras)
  for (let tentativa = 0; tentativa < 20 && recentes.has(pergunta.mao); tentativa++) {
    pergunta = GERADORES[modo](aleatorio, ajustes.pedras)
  }
  if (MODOS_SEM_BASE.includes(modo)) return { pergunta, nova: null }
  const existe = conhecidas.some(({ mao }) => mao === pergunta.mao)
  return { pergunta, nova: existe ? null : { mao: pergunta.mao } }
}

/** Junta a mão nova às salvas, sem passar do limite (sai a mais antiga). */
export function guardarMao(salvas: readonly MaoBase[], nova: MaoBase): MaoBase[] {
  return [...salvas.filter(({ mao }) => mao !== nova.mao), nova].slice(-LIMITE_MAOS_SALVAS)
}

/** Mesmo conjunto de pedras, sem olhar a ordem (esperas: tem que marcar todas e só elas). */
export function mesmoConjunto(primeiro: readonly string[], segundo: readonly string[]): boolean {
  const unicos = new Set(primeiro)
  return unicos.size === new Set(segundo).size && segundo.every((pedra) => unicos.has(pedra))
}

/** Yaku: todos marcados e só eles, e as doras contadas certas. */
function mesmosYaku(certa: RespostaYaku, dada: RespostaYaku): boolean {
  return (
    mesmoConjunto(certa.yaku, dada.yaku) && certa.doras === dada.doras
  )
}

/**
 * Nota da resposta: 1 acerto, 0,5 descarte aceitável e 0 erro. Nos Pontos, os
 * pontos da mão divididos por 5 (decisões do usuário em 03/12/2026).
 */
export function notaDaResposta(pergunta: PerguntaTreino, resposta: RespostaTreino): NotaTreino {
  if (pergunta.tipo === 'descarte' || pergunta.tipo === 'descarteIishanten') {
    if (typeof resposta !== 'string') return 0
    if (pergunta.resposta.includes(resposta)) return 1
    return pergunta.aceitaveis.includes(resposta) ? 0.5 : 0
  }
  if (pergunta.tipo === 'yaku') return ehRespostaYaku(resposta) && mesmosYaku(pergunta.resposta, resposta) ? 1 : 0
  if (pergunta.tipo === 'pontos') {
    return ehRespostaPontos(resposta) ? pontosDaResposta(pergunta, resposta) / PONTOS_POR_MAO : 0
  }
  if (pergunta.tipo === 'esperas' || pergunta.tipo === 'ukeire') {
    return Array.isArray(resposta) && mesmoConjunto(pergunta.resposta, resposta) ? 1 : 0
  }
  return pergunta.resposta === resposta ? 1 : 0
}

const ehObjeto = (resposta: RespostaTreino) => typeof resposta === 'object' && !Array.isArray(resposta)
const ehRespostaYaku = (resposta: RespostaTreino): resposta is RespostaYaku => ehObjeto(resposta) && 'yaku' in (resposta as object)
const ehRespostaPontos = (resposta: RespostaTreino): resposta is RespostaPontos =>
  ehObjeto(resposta) && 'opcao' in (resposta as object)

/**
 * A sequência: o acerto inteiro soma e o erro zera. O descarte aceitável não
 * mexe nela. Nos Pontos, só a mão perfeita (5 de 5) soma, e qualquer outra zera.
 */
export function proximaSequencia(pergunta: PerguntaTreino, nota: NotaTreino, sequencia: number): number {
  if (nota === 1) return sequencia + 1
  if (nota === 0 || pergunta.tipo === 'pontos') return 0
  return sequencia
}

export function acertou(pergunta: PerguntaTreino, resposta: RespostaTreino): boolean {
  return notaDaResposta(pergunta, resposta) === 1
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
 * XP do Treino (spec centro-treinamento.md, Goal 5): 2 × dificuldade da mão por acerto,
 * com o limite diário da fonte, e +10 a cada 10 acertos seguidos (decisão do
 * usuário em 03/12/2026, no lugar do 10 de 10 da sessão). A chave junta o id da
 * abertura do modo e o número da resposta, para cada acerto contar uma vez só.
 */
export function eventoDoAcerto(idSessao: string, numero: number, dificuldade: Dificuldade, nota: NotaTreino = 1): EventoXp {
  return {
    fonte: FONTES_XP.treinoAcerto,
    chave: `${idSessao}-${numero}`,
    xp: Math.round(FONTES_XP.treinoAcerto.xp * dificuldade * nota),
  }
}

/** Acertos seguidos que valem o bônus. */
export const SEQUENCIA_DO_BONUS = 10

export function eventoDaSequencia(idSessao: string, numero: number): EventoXp {
  return { fonte: FONTES_XP.treinoSequencia, chave: `${idSessao}-${numero}` }
}

/** Id curto e único o bastante para as chaves de XP de uma abertura do modo. */
export function novoIdSessao(agora: Date, aleatorio: Aleatorio = Math.random): string {
  return `${agora.getTime().toString(36)}${Math.floor(aleatorio() * 1296).toString(36)}`
}
