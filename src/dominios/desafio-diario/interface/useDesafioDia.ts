import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ganharXp } from '@/dominios/perfil/persistencia/xpLocal'
import { corrigir, eventoDaResposta, eventosDoFim, PONTOS } from '../logica/desafio'
import { perguntaDoDesafio } from '../logica/pergunta'
import type { Desafio, RegistroDia, RespostaDesafio, Resultado } from '../logica/tipos'
import {
  assinarHistoricoDesafio,
  carregarDia,
  lerHistoricoDesafio,
  salvarDia,
  type DiaDeDesafios,
} from '../persistencia/desafioLocal'

export interface CorrecaoDada {
  resposta: RespostaDesafio
  resultado: Resultado
  /** XP que entrou com esta resposta (0 no treino, no erro ou já contado). */
  xp: number
  /** XP dos bônus do fim (10 de 10, rapidez, sequência), na última resposta. */
  bonus: number
}

type Carga = { estado: 'carregando' } | { estado: 'erro' } | ({ estado: 'pronto' } & DiaDeDesafios)

const NOVO: RegistroDia = { acertos: 0, tempoMs: 0, respostas: [], concluido: false }

/** O histórico salvo, atualizado a cada gravação. */
export function useHistoricoDesafio() {
  return useSyncExternalStore(assinarHistoricoDesafio, lerHistoricoDesafio)
}

/**
 * Um dia do Desafio: a tentativa oficial (salva a cada resposta, com XP) ou,
 * depois de concluída, o treino com o mesmo dia (sem XP e sem salvar). Fechar no
 * meio guarda onde parou e o tempo, e reabrir continua dali. O relógio só anda
 * com a tela aberta.
 */
export function useDesafioDia(data: string) {
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' })
  const [tentativa, setTentativa] = useState(0)
  const historico = useHistoricoDesafio()
  const oficial = historico[data] ?? NOVO
  const [treino, setTreino] = useState<RegistroDia | null>(null)
  const [correcao, setCorrecao] = useState<CorrecaoDada | null>(null)
  const [verResultado, setVerResultado] = useState(oficial.concluido)
  const registro = treino ?? oficial
  const emTreino = treino !== null

  useEffect(() => {
    let ativo = true
    setCarga({ estado: 'carregando' })
    carregarDia(data)
      .then((dia) => ativo && setCarga({ estado: 'pronto', ...dia }))
      .catch(() => ativo && setCarga({ estado: 'erro' }))
    return () => {
      ativo = false
    }
  }, [data, tentativa])

  // Relógio: o tempo salvo mais o desta abertura, enquanto o dia não acaba.
  const abertoEm = useRef(Date.now())
  const tempoBase = useRef(registro.tempoMs)
  const [agora, setAgora] = useState(Date.now())
  const correndo = carga.estado === 'pronto' && !registro.concluido
  useEffect(() => {
    if (!correndo) return
    abertoEm.current = Date.now()
    tempoBase.current = registro.tempoMs
    const relogio = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(relogio)
    // O relógio recomeça só ao abrir, ao entrar no treino ou ao terminar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [correndo, emTreino])
  const tempoMs = correndo
    ? tempoBase.current + Math.max(0, agora - abertoEm.current)
    : registro.tempoMs

  // Saiu no meio da tentativa oficial: guarda o tempo até aqui.
  const pendente = useRef({ correndo, emTreino, tempo: () => tempoMs })
  pendente.current = {
    correndo,
    emTreino,
    tempo: () => tempoBase.current + Math.max(0, Date.now() - abertoEm.current),
  }
  useEffect(
    () => () => {
      const { correndo: aindaCorrendo, emTreino: noTreino, tempo } = pendente.current
      const salvo = lerHistoricoDesafio()[data]
      if (!aindaCorrendo || noTreino || !salvo || salvo.concluido) return
      salvarDia(data, { ...salvo, tempoMs: tempo() })
    },
    [data],
  )

  const desafios: Desafio[] = carga.estado === 'pronto' ? carga.desafios : []
  const indice = Math.min(
    registro.respostas.length - (correcao ? 1 : 0),
    Math.max(0, desafios.length - 1),
  )
  const atual = desafios[indice] as Desafio | undefined

  const responder = (resposta: RespostaDesafio) => {
    if (!atual || correcao || registro.concluido) return
    const resultado = corrigir(perguntaDoDesafio(atual), resposta)
    const respostas = [...registro.respostas, { id: atual.id, resposta, resultado }]
    const concluido = respostas.length >= desafios.length
    const novo: RegistroDia = {
      acertos: registro.acertos + PONTOS[resultado],
      tempoMs: tempoBase.current + Math.max(0, Date.now() - abertoEm.current),
      respostas,
      concluido,
      total: desafios.length,
    }
    let xp = 0
    let bonus = 0
    if (emTreino) setTreino(novo)
    else {
      salvarDia(data, novo)
      const evento = eventoDaResposta(data, atual, resultado)
      if (evento) xp = ganharXp([evento])
      if (concluido)
        bonus = ganharXp(eventosDoFim(data, novo, desafios.length, lerHistoricoDesafio()))
    }
    setCorrecao({ resposta, resultado, xp, bonus })
  }

  const avancar = () => {
    setCorrecao(null)
    if (registro.concluido) setVerResultado(true)
  }

  const jogarDeNovo = () => {
    setTreino({ ...NOVO })
    setCorrecao(null)
    setVerResultado(false)
  }

  return {
    carga,
    tentarDeNovo: () => setTentativa((vez) => vez + 1),
    desafios,
    indice,
    atual,
    registro,
    emTreino,
    tempoMs,
    correcao,
    verResultado: verResultado && registro.concluido && !correcao,
    responder,
    avancar,
    jogarDeNovo,
  }
}
