import { parseMao } from '@/compartilhado/mahjong/notacao'
import { contar } from '@/dominios/analisador-descarte/logica/pedras'
import { pedrasQueCompletam } from '@/dominios/analisador-descarte/logica/esperas'
import { FONTES_XP, type EventoXp } from '@/dominios/gamificacao/logica/xp'
import type { PerguntaTreino } from '@/dominios/centro-treinamento/logica/tipos'

/**
 * Desafio Amigo (spec centro-treinamento.md, Goal 4): a pergunta vai inteira no
 * hash do link, sem backend: `#/desafio-amigo?t=descarte&m=699m444577p45666s&n=Lucas`.
 * Só as perguntas de uma mão sem contexto (as batidas precisam de vento, dora e
 * vitória, que o link não leva).
 */
export const ROTA_DESAFIO_AMIGO = '#/desafio-amigo'

export const TIPOS_DESAFIO_AMIGO = ['shanten', 'esperas', 'ukeire', 'descarte', 'descarteIishanten'] as const

export type TipoDesafioAmigo = (typeof TIPOS_DESAFIO_AMIGO)[number]

export interface DesafioAmigo {
  tipo: TipoDesafioAmigo
  /** Notação compacta, como a pergunta do Treino guarda. */
  mao: string
  /** Quem mandou. Sem nome, o link diz só "um amigo". */
  nome: string | null
}

/** Por que o link não abre: cada um tem a sua mensagem. */
export type ErroDesafioAmigo = 'tipo' | 'mao' | 'tamanho' | 'copias' | 'semEspera'

export type LeituraDesafio = { ok: true; desafio: DesafioAmigo } | { ok: false; erro: ErroDesafioAmigo }

export const TAMANHO_MAXIMO_NOME = 24
const TAMANHO_MAXIMO_MAO = 60
/** Só números com naipe, as honras de 1 a 7 e o 0 (5 vermelho) nos naipes. */
const MAO_VALIDA = /^(?:[0-9]+[mps]|[1-7]+z)+$/
const CONTROLE = /\p{Cc}/gu

export function ehTipoDesafioAmigo(tipo: string): tipo is TipoDesafioAmigo {
  return (TIPOS_DESAFIO_AMIGO as readonly string[]).includes(tipo)
}

export const ehLinkDeDesafio = (hash: string) =>
  hash === ROTA_DESAFIO_AMIGO || hash.startsWith(`${ROTA_DESAFIO_AMIGO}?`)

const pedrasDoTipo = (tipo: TipoDesafioAmigo) => (tipo === 'descarte' || tipo === 'descarteIishanten' ? 14 : 13)

function limparNome(nome: string | null): string | null {
  const limpo = (nome ?? '').replace(CONTROLE, '').replace(/\s+/g, ' ').trim()
  return limpo ? [...limpo].slice(0, TAMANHO_MAXIMO_NOME).join('') : null
}

/** O link da pergunta, para a pessoa mandar ao amigo. `base` é o endereço do app (origem e BASE_URL). */
export function linkDoDesafio(base: string, desafio: DesafioAmigo): string {
  const parametros = new URLSearchParams({ t: desafio.tipo, m: desafio.mao })
  const nome = limparNome(desafio.nome)
  if (nome) parametros.set('n', nome)
  return `${base}${ROTA_DESAFIO_AMIGO}?${parametros.toString()}`
}

/** Lê e confere o hash: tipo conhecido, mão em mpsz, 13 ou 14 pedras pelo tipo e no máximo 4 de cada. */
export function lerDesafio(hash: string): LeituraDesafio {
  const inicio = hash.indexOf('?')
  const parametros = new URLSearchParams(inicio >= 0 ? hash.slice(inicio + 1) : '')
  const tipo = parametros.get('t') ?? ''
  if (!ehTipoDesafioAmigo(tipo)) return { ok: false, erro: 'tipo' }

  const mao = (parametros.get('m') ?? '').replace(/\s/g, '')
  if (mao.length > TAMANHO_MAXIMO_MAO || !MAO_VALIDA.test(mao)) return { ok: false, erro: 'mao' }
  const pedras = parseMao(mao)
  if (pedras.length !== pedrasDoTipo(tipo)) return { ok: false, erro: 'tamanho' }
  const contagem = contar(pedras)
  if (contagem.some((quantas) => quantas > 4)) return { ok: false, erro: 'copias' }
  if (tipo === 'esperas' && pedrasQueCompletam(contagem, 0).length === 0) return { ok: false, erro: 'semEspera' }

  return { ok: true, desafio: { tipo, mao, nome: limparNome(parametros.get('n')) } }
}

/** O desafio de uma pergunta do Treino ou do Desafio do dia. Batida não vira link. */
export function desafioDaPergunta(pergunta: PerguntaTreino, nome: string | null): DesafioAmigo | null {
  if (!ehTipoDesafioAmigo(pergunta.tipo)) return null
  return { tipo: pergunta.tipo, mao: pergunta.mao, nome: limparNome(nome) }
}

/** XP de resolver: uma vez por mão e tipo, com o limite do dia da fonte. */
export function eventoDoDesafioAmigo({ tipo, mao }: DesafioAmigo): EventoXp {
  return { fonte: FONTES_XP.desafioAmigo, chave: `${tipo}-${mao}` }
}

/** O resultado para mandar de volta, no formato do Desafio do dia: título, nota e tempo, e o quadrado. */
export function textoDoResultado(titulo: string, nota: string, tempo: string, quadrado: string): string {
  return `${titulo}\n${nota} · ${tempo}\n${quadrado}`
}
