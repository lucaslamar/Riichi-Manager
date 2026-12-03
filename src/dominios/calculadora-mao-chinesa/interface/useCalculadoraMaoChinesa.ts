import { useEffect, useState } from 'react'
import { marcarMaoEmAndamento } from '@/compartilhado/modo-jogo/maoEmAndamento'
import { calcularFanMcr } from '../logica/fan-mcr'
import {
  adicionarChamada,
  adicionarFlor,
  adicionarPedra,
  CONDICOES_PADRAO,
  escolherBatida,
  MAO_CHINESA_VAZIA,
  maoCompleta,
  maoVazia,
  paraMotor,
  podeAdicionarPedra,
  podeChamar,
  removerChamada,
  removerFlor,
  removerPedra,
  sequenciasDoChi,
  validarMao,
  type CondicoesMcr,
  type Flor,
  type MaoChinesa,
  type TipoChamada,
} from '../logica/montagem'
import { calcularPagamentoMcr } from '../logica/pontuacao-mcr'
import type { ResultadoFanMcr, ResultadoPagamentoMcr } from '../logica/tipos'

export interface ResultadoCalculoMcr {
  fan: ResultadoFanMcr
  pagamento: ResultadoPagamentoMcr | null
}

/** Chi com mais de uma sequência possível: o teclado mostra as opções. */
export interface ChiPendente {
  chamada: number
  meios: number[]
}

/**
 * Estado da Calculadora de Mão Chinesa: montar a mão e, com 14 pedras, finalizar
 * (condições e cálculo). Não compartilha estado nem hooks com a japonesa.
 */
export function useCalculadoraMaoChinesa(condicoesIniciais?: Partial<CondicoesMcr>) {
  const [mao, setMao] = useState<MaoChinesa>(MAO_CHINESA_VAZIA)
  const [acao, setAcao] = useState<TipoChamada | null>(null)
  const [chiPendente, setChiPendente] = useState<ChiPendente | null>(null)
  const [finalizando, setFinalizando] = useState(false)
  /** "Mudar batida" ligado: o próximo toque numa pedra da mão a torna a batida. */
  const [selecionandoBatida, setSelecionandoBatida] = useState(false)
  const [condicoes, setCondicoes] = useState<CondicoesMcr>({
    ...CONDICOES_PADRAO,
    ...condicoesIniciais,
  })
  const [resultado, setResultado] = useState<ResultadoCalculoMcr | null>(null)
  /** "Essa mão é minha", da finalização: volta a desligado ao voltar para a montagem ou limpar. */
  const [maoMinha, setMaoMinha] = useState(false)

  useEffect(() => marcarMaoEmAndamento(!maoVazia(mao)), [mao])
  useEffect(() => () => marcarMaoEmAndamento(false), [])

  // Mudar a mão ou as condições tira o resultado antigo; calcular de novo é pelo botão.
  const mudarMao = (mudanca: (atual: MaoChinesa) => MaoChinesa) => {
    setMao(mudanca)
    setResultado(null)
  }
  const alterarCondicao = <Chave extends keyof CondicoesMcr>(
    chave: Chave,
    valor: CondicoesMcr[Chave],
  ) => {
    setCondicoes((atuais) => ({ ...atuais, [chave]: valor }))
    setResultado(null)
  }

  const tocarPedra = (id: number) => {
    if (!acao) {
      mudarMao((atual) => adicionarPedra(atual, id))
      return
    }
    if (acao === 'chi') {
      const meios = sequenciasDoChi(mao, id)
      if (meios.length > 1) {
        setChiPendente({ chamada: id, meios })
        return
      }
      if (meios.length === 1)
        mudarMao((atual) => adicionarChamada(atual, { tipo: 'chi', meio: meios[0] }))
    } else {
      mudarMao((atual) => adicionarChamada(atual, { tipo: acao, meio: id }))
    }
    setAcao(null)
  }

  const escolherChi = (meio: number) => {
    mudarMao((atual) => adicionarChamada(atual, { tipo: 'chi', meio }))
    setChiPendente(null)
    setAcao(null)
  }

  const erro = validarMao(mao, condicoes)

  const calcular = () => {
    if (erro) return
    const fan = calcularFanMcr(paraMotor(mao, condicoes), mao.flores.length)
    setResultado({
      fan,
      pagamento: fan.valido ? calcularPagamentoMcr(fan.fanTotal, condicoes.forma) : null,
    })
  }

  return {
    mao,
    acao,
    chiPendente,
    finalizando: finalizando && maoCompleta(mao),
    condicoes,
    resultado,
    erro,
    maoMinha,
    alternarMaoMinha: () => setMaoMinha((atual) => !atual),
    alterarCondicao,
    calcular,
    fecharResultado: () => setResultado(null),
    alternarAcao: (tipo: TipoChamada) => {
      setChiPendente(null)
      setAcao((atual) => (atual === tipo ? null : tipo))
    },
    podeTocarPedra: (id: number) =>
      acao ? podeChamar(mao, acao, id) : podeAdicionarPedra(mao, id),
    podeChamarAlguma: (tipo: TipoChamada) =>
      Array.from({ length: 34 }, (_, i) => i + 1).some((id) => podeChamar(mao, tipo, id)),
    tocarPedra,
    escolherChi,
    removerPedra: (indice: number) => mudarMao((atual) => removerPedra(atual, indice)),
    removerChamada: (indice: number) => mudarMao((atual) => removerChamada(atual, indice)),
    escolherBatida: (indice: number) => {
      mudarMao((atual) => escolherBatida(atual, indice))
      setSelecionandoBatida(false)
    },
    selecionandoBatida,
    alternarSelecaoBatida: () => setSelecionandoBatida((atual) => !atual),
    temFlor: (flor: Flor) => mao.flores.includes(flor),
    adicionarFlor: (flor: Flor) => mudarMao((atual) => adicionarFlor(atual, flor)),
    removerFlor: (flor: Flor) => mudarMao((atual) => removerFlor(atual, flor)),
    substituirMao: (nova: MaoChinesa) => mudarMao(() => nova),
    mudarFlores: (variacao: number) =>
      mudarMao((atual) => {
        if (variacao < 0) return { ...atual, flores: atual.flores.slice(0, -1) }
        const livre = ([1, 2, 3, 4, 5, 6, 7, 8] as Flor[]).find(
          (flor) => !atual.flores.includes(flor),
        )
        return livre ? { ...atual, flores: [...atual.flores, livre] } : atual
      }),
    finalizar: () => {
      setSelecionandoBatida(false)
      setAcao(null)
      setChiPendente(null)
      setFinalizando(true)
    },
    voltarParaMontagem: () => {
      setFinalizando(false)
      setResultado(null)
      setMaoMinha(false)
    },
    limpar: () => {
      mudarMao(() => MAO_CHINESA_VAZIA)
      setAcao(null)
      setChiPendente(null)
      setFinalizando(false)
      setMaoMinha(false)
    },
  }
}
