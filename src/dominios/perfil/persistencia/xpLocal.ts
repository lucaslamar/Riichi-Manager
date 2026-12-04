import { lerProgressoGuia } from '@/dominios/aprender-a-jogar/persistencia/progressoGuia'
import type { Partida } from '@/dominios/centerpiece/logica/partida'
import type { PlacarMcr } from '@/dominios/placar-mcr/logica/placar'
import { desbloquearConquistas } from '@/dominios/gamificacao/logica/conquistas'
import { historicoDasPartidas } from '@/dominios/gamificacao/logica/partidasConquistas'
import { rankDoXp, type Rank } from '@/dominios/gamificacao/logica/ranks'
import { aplicarEventoXp, dataLocal, eventosDoTutorial, type EventoXp } from '@/dominios/gamificacao/logica/xp'
import { desmarcarMaoMinha, marcarMaoMinha, type MaoMinha, type PerfilJogador } from '../logica/perfil'
import { garantirPerfil, lerPerfil, salvarPerfil } from './perfilLocal'

/**
 * Porta de entrada do XP e das conquistas para as telas: o Tutorial chama
 * `ganharXp` ao concluir um módulo e ao acertar uma pergunta. O Quiz, o Treino
 * e o Desafio do dia entram pelo mesmo caminho, com uma fonte nova em `FONTES_XP`.
 */
const ouvintesSubida = new Set<(rank: Rank) => void>()

export function assinarSubidaRank(ouvinte: (rank: Rank) => void): () => void {
  ouvintesSubida.add(ouvinte)
  return () => ouvintesSubida.delete(ouvinte)
}

const ouvintesConquistas = new Set<(ids: string[]) => void>()

/** Conquistas novas (os ids), para o aviso "Conquista desbloqueada". */
export function assinarConquistasNovas(ouvinte: (ids: string[]) => void): () => void {
  ouvintesConquistas.add(ouvinte)
  return () => ouvintesConquistas.delete(ouvinte)
}

/** Grava o perfil novo e avisa o que mudou, menos quando `silencioso`. */
function gravarEAvisar(antes: PerfilJogador, depois: PerfilJogador, silencioso: boolean) {
  if (depois === antes) return
  salvarPerfil(depois)
  if (silencioso) return
  const rank = rankDoXp(depois.xp)
  if (rank.indice > rankDoXp(antes.xp).indice) ouvintesSubida.forEach((ouvinte) => ouvinte(rank.rank))
  const novas = depois.conquistas.slice(antes.conquistas.length).map(({ id }) => id)
  if (novas.length > 0) ouvintesConquistas.forEach((ouvinte) => ouvinte(novas))
}

/**
 * Conta os eventos no perfil (os já contados não somam de novo) e guarda as
 * conquistas alcançadas. Sem perfil (o app sempre cria um na abertura), nada
 * acontece. Avisa a subida de rank e as conquistas novas, menos quando `silencioso`.
 * Devolve o XP que entrou (menos que o pedido quando bate no limite do dia).
 */
export function ganharXp(eventos: EventoXp[], { silencioso = false } = {}): number {
  const atual = lerPerfil()
  if (!atual) return 0
  const agora = new Date()
  const hoje = dataLocal(agora)
  const comXp = eventos.reduce((parcial, evento) => aplicarEventoXp(parcial, evento, hoje).perfil, atual)
  const { concluidos } = lerProgressoGuia('riichi')
  gravarEAvisar(atual, desbloquearConquistas(comXp, { concluidos, xp: comXp.xp }, agora), silencioso)
  return comXp.xp - atual.xp
}

/**
 * Conquistas das partidas (do Riichi e do MCR) do jogador marcado como "Este sou eu". Roda na
 * abertura e a cada mudança nas partidas. Na abertura e ao trocar o "eu", sem
 * aviso: é o que já tinha acontecido.
 */
export function verificarConquistasDasPartidas(
  partidas: readonly Partida[],
  placaresMcr: readonly PlacarMcr[],
  euId: string | null,
  { silencioso = false } = {},
) {
  const atual = lerPerfil()
  if (!atual) return
  const { concluidos } = lerProgressoGuia('riichi')
  const historico = historicoDasPartidas(partidas, euId, placaresMcr, atual.maosMinhas)
  gravarEAvisar(atual, desbloquearConquistas(atual, { concluidos, xp: atual.xp }, new Date(), historico), silencioso)
}

/** Conquistas de ação (usar a calculadora chinesa, salvar a foto da mão), ganhas na hora, com aviso. */
export function registrarAcao(...ids: string[]) {
  const atual = lerPerfil()
  if (!atual) return
  const { concluidos } = lerProgressoGuia('riichi')
  gravarEAvisar(atual, desbloquearConquistas(atual, { concluidos, xp: atual.xp }, new Date(), [], ids), false)
}

/** A mão do resultado (pelo id) já está marcada como minha. */
export function maoEstaMarcada(id: string): boolean {
  return lerPerfil()?.maosMinhas?.some((mao) => mao.id === id) ?? false
}

/**
 * Marca ou desmarca "Essa mão é minha". Ao marcar, confere as conquistas das
 * mãos marcadas (as das partidas saem pelo `verificarConquistasDasPartidas`),
 * com aviso. Desmarcar não tira conquista já ganha.
 */
export function definirMaoMinha(mao: MaoMinha, minha: boolean) {
  const atual = lerPerfil()
  if (!atual) return
  if (!minha) {
    gravarEAvisar(atual, desmarcarMaoMinha(atual, mao.id), true)
    return
  }
  const marcado = marcarMaoMinha(atual, mao)
  const { concluidos } = lerProgressoGuia('riichi')
  const historico = historicoDasPartidas([], null, [], marcado.maosMinhas)
  const depois = desbloquearConquistas(marcado, { concluidos, xp: marcado.xp }, new Date(), historico)
  // As conquistas novas saem da comparação com o perfil antes de marcar.
  gravarEAvisar(atual, depois, false)
}

/**
 * XP e conquistas do progresso que já existia (módulos do Tutorial dos dois
 * livros). Roda a cada abertura e depois de importar, sem toast: os eventos
 * já contados não somam de novo.
 */
export function aplicarXpRetroativo() {
  ganharXp(eventosDoTutorial(lerProgressoGuia('riichi').concluidos), { silencioso: true })
}

/** Na abertura do app: o perfil (sem nome, se ainda não existe) e o XP retroativo. */
export function iniciarPerfil() {
  garantirPerfil()
  aplicarXpRetroativo()
}
