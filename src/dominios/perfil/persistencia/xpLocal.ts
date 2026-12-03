import { lerProgressoGuia } from '@/dominios/aprender-a-jogar/persistencia/progressoGuia'
import { desbloquearConquistas } from '@/dominios/gamificacao/logica/conquistas'
import { rankDoXp, type Rank } from '@/dominios/gamificacao/logica/ranks'
import { aplicarEventoXp, dataLocal, eventosDoTutorial, type EventoXp } from '@/dominios/gamificacao/logica/xp'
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

/**
 * Conta os eventos no perfil (os já contados não somam de novo) e guarda as
 * conquistas alcançadas. Sem perfil (o app sempre cria um na abertura), nada
 * acontece. Ao subir de rank, avisa o toast, menos quando `silencioso`.
 */
export function ganharXp(eventos: EventoXp[], { silencioso = false } = {}) {
  const atual = lerPerfil()
  if (!atual) return
  const agora = new Date()
  const hoje = dataLocal(agora)
  const comXp = eventos.reduce((parcial, evento) => aplicarEventoXp(parcial, evento, hoje).perfil, atual)
  const { concluidos } = lerProgressoGuia('riichi')
  const perfil = desbloquearConquistas(comXp, { concluidos, xp: comXp.xp }, agora)
  if (perfil === atual) return
  salvarPerfil(perfil)
  const depois = rankDoXp(perfil.xp)
  if (!silencioso && depois.indice > rankDoXp(atual.xp).indice) {
    ouvintesSubida.forEach((ouvinte) => ouvinte(depois.rank))
  }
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
