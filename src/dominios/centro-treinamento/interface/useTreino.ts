import { useRef, useState } from 'react'
import { ganharXp } from '@/dominios/perfil/persistencia/xpLocal'
import BASE from '../dados/base-treino.json'
import {
  acertou,
  eventoDaSequencia,
  eventoDoAcerto,
  guardarMao,
  novoIdSessao,
  proximaPergunta,
  SEQUENCIA_DO_BONUS,
  type ModoComPerguntas,
} from '../logica/sessao'
import type { AjustesTreino, MaoBase, PerguntaTreino, RespostaTreino } from '../logica/tipos'
import {
  lerAjustesTreino,
  lerMaosSalvas,
  salvarAjustesTreino,
  salvarMaosSalvas,
} from '../persistencia/treinoLocal'

/** Mãos que não voltam enquanto o modo está aberto. */
const RECENTES_SEM_REPETIR = 50

export interface RespostaDada {
  resposta: RespostaTreino
  certa: boolean
  /** XP que entrou no perfil com esta resposta (0 no erro ou no limite do dia). */
  xp: number
  /** XP do bônus da sequência, quando esta resposta fechou 10 seguidas. */
  bonus: number
}

interface EstadoTreino {
  pergunta: PerguntaTreino
  /** Número da pergunta na tela, desde que o modo abriu (chave do teclado e do foco). */
  numero: number
  respondida: RespostaDada | null
  respondidas: number
  acertos: number
  sequencia: number
}

/**
 * Treino sem fim de um modo: responder corrige e soma o XP na hora, avançar traz
 * outra mão (da base ou gerada agora, nunca uma das recentes). A mão gerada que
 * ainda não existia fica salva no aparelho e passa a sair junto com a base.
 */
export function useTreino(modo: ModoComPerguntas) {
  const [id] = useState(() => novoIdSessao(new Date()))
  const [ajustes, setAjustes] = useState(() => lerAjustesTreino(modo))
  const recentes = useRef<string[]>([])

  const sortear = (comAjustes: AjustesTreino): PerguntaTreino => {
    const salvas = lerMaosSalvas(modo)
    const conhecidas = [...(BASE[modo] as MaoBase[]), ...salvas]
    const { pergunta, nova } = proximaPergunta(modo, comAjustes, conhecidas, new Set(recentes.current))
    if (nova) salvarMaosSalvas(modo, guardarMao(salvas, nova))
    recentes.current = [...recentes.current, pergunta.mao].slice(-RECENTES_SEM_REPETIR)
    return pergunta
  }

  const [estado, setEstado] = useState<EstadoTreino>(() => ({
    pergunta: sortear(ajustes),
    numero: 1,
    respondida: null,
    respondidas: 0,
    acertos: 0,
    sequencia: 0,
  }))

  const responder = (resposta: RespostaTreino) => {
    if (estado.respondida) return
    const certa = acertou(estado.pergunta, resposta)
    const respondidas = estado.respondidas + 1
    const sequencia = certa ? estado.sequencia + 1 : 0
    const xp = certa ? ganharXp([eventoDoAcerto(id, respondidas, estado.pergunta.dificuldade)]) : 0
    const fechouSequencia = certa && sequencia % SEQUENCIA_DO_BONUS === 0
    const bonus = fechouSequencia ? ganharXp([eventoDaSequencia(id, respondidas)]) : 0
    setEstado({
      ...estado,
      respondida: { resposta, certa, xp, bonus },
      respondidas,
      acertos: estado.acertos + (certa ? 1 : 0),
      sequencia,
    })
  }

  const trocarPergunta = (comAjustes: AjustesTreino) =>
    setEstado({ ...estado, pergunta: sortear(comAjustes), numero: estado.numero + 1, respondida: null })

  const mudarAjustes = (novos: AjustesTreino) => {
    salvarAjustesTreino(modo, novos)
    setAjustes(novos)
    trocarPergunta(novos)
  }

  return { ...estado, ajustes, responder, avancar: () => trocarPergunta(ajustes), mudarAjustes }
}
