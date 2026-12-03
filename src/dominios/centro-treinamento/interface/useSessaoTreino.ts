import { useState } from 'react'
import { ganharXp } from '@/dominios/perfil/persistencia/xpLocal'
import {
  acertou,
  eventoDaSessaoPerfeita,
  eventoDoAcerto,
  gerarSessao,
  novoIdSessao,
  PERGUNTAS_POR_SESSAO,
  type ModoComPerguntas,
} from '../logica/sessao'
import type { Dificuldade, PerguntaTreino, RespostaTreino } from '../logica/tipos'

export interface RespostaDada {
  resposta: RespostaTreino
  certa: boolean
  /** XP que entrou no perfil com esta resposta (0 no erro ou no limite do dia). */
  xp: number
}

interface EstadoSessao {
  id: string
  perguntas: PerguntaTreino[]
  respostas: RespostaDada[]
  indice: number
  /** XP do bônus de 10 em 10, quando a sessão termina. */
  bonus: number
}

function novaSessao(modo: ModoComPerguntas, dificuldade: Dificuldade): EstadoSessao {
  return { id: novoIdSessao(new Date()), perguntas: gerarSessao(modo, dificuldade), respostas: [], indice: 0, bonus: 0 }
}

/**
 * Uma sessão de 10 perguntas: responder mostra a correção (e soma o XP na hora),
 * avançar vai para a próxima e, depois da 10ª, para o resultado.
 */
export function useSessaoTreino(modo: ModoComPerguntas, dificuldade: Dificuldade) {
  const [sessao, setSessao] = useState(() => novaSessao(modo, dificuldade))
  const { perguntas, respostas, indice } = sessao
  const pergunta = perguntas[indice]
  const respondida = respostas[indice]
  const terminou = indice >= PERGUNTAS_POR_SESSAO

  const responder = (resposta: RespostaTreino) => {
    if (respondida || terminou) return
    const certa = acertou(pergunta, resposta)
    const xp = certa ? ganharXp([eventoDoAcerto(sessao.id, indice, dificuldade)]) : 0
    setSessao((atual) => ({ ...atual, respostas: [...atual.respostas, { resposta, certa, xp }] }))
  }

  const avancar = () => {
    if (!respondida) return
    const ultima = indice === PERGUNTAS_POR_SESSAO - 1
    const perfeita = ultima && respostas.every((dada) => dada.certa)
    const bonus = perfeita ? ganharXp([eventoDaSessaoPerfeita(sessao.id)]) : 0
    setSessao((atual) => ({ ...atual, indice: atual.indice + 1, bonus }))
  }

  return {
    pergunta,
    respondida,
    respostas,
    indice,
    terminou,
    bonus: sessao.bonus,
    acertos: respostas.filter((dada) => dada.certa).length,
    xpTotal: respostas.reduce((soma, dada) => soma + dada.xp, 0) + sessao.bonus,
    responder,
    avancar,
    recomecar: () => setSessao(novaSessao(modo, dificuldade)),
  }
}
