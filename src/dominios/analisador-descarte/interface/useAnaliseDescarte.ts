import { useDeferredValue, useMemo, useState } from 'react'
import type { ConfiguracaoCalculo } from '@/compartilhado/mahjong/pontuacao'
import { calcularEsperasPossiveis } from '@/dominios/calculadora-mao/logica/esperas'
import type { Mao } from '@/dominios/calculadora-mao/logica/tipos'
import { proximaDoraIndicada } from '@/dominios/calculadora-mao/interface/constantes'
import {
  analisarDescartes,
  aplicarDefesa,
  lerOpcao,
  ordenarPorFormaBoa,
  visiveisDaEntrada,
  indicePedra,
  pedrasIsoladas,
  valorDaPedra,
  type Seguranca, calcularSeguranca, type Jogador, type ModoDefesa } from '../logica'
import { conselhoRiichi, type ConselhoRiichi } from './conselhoRiichi'
import { desempatarPorYaku } from './desempateYaku'
import type { AlvoYaku, EntradaAnalise, OpcaoDescarte, Pedra, Prioridade, ResultadoAnalise } from '../logica/tipos'

/** 'mesa': descartes vistos sem saber de quem (rio geral). Contam como visíveis, mas não dão segurança. */
export type Oponente = Jogador | 'mesa'
export type DescartesOponentes = Record<Oponente, Pedra[]>

const SEM_DESCARTES: DescartesOponentes = { shimocha: [], toimen: [], kamicha: [], mesa: [] }
/** Quantas opções do topo ganham a conferência de yaku (usa a calculadora, mais lenta). */
const OPCOES_CONFERIDAS = 5
/** Até onde o analisador aparece (pedido do usuário). */
const SHANTEN_MAXIMO = 2

/** Mão de 3-shanten ou mais: só o aviso e as pedras isoladas. */
export interface MaoLonge {
  shanten: number
  /** Quantos tipos de pedra da mão pioram o shanten se descartados. */
  piora: number
  isoladas: PedraIsolada[]
  /** Todos os descartes, para a tabela de detalhes (sem recomendar). */
  opcoes: OpcaoDescarte[]
}

export interface PedraIsolada {
  pedra: Pedra
  /** A pior segurança contra quem está em riichi (ou contra todos com descarte marcado). */
  perigo?: Seguranca
}

/**
 * Isoladas da mão na ordem de descarte. Sem ninguém em riichi: pelo valor
 * (honras, 1 e 9, 2 e 8, 3 a 7) e, no empate, a mais perigosa primeiro, para
 * soltá-la cedo. Com alguém em riichi: a mais segura primeiro.
 */
function isoladasComPerigo(opcoes: OpcaoDescarte[], mao: Pedra[], emRiichi: Jogador[]): PedraIsolada[] {
  const isoladas = pedrasIsoladas(mao).map((pedra) => {
    const opcao = opcoes.find((candidata) => indicePedra(candidata.pedra) === indicePedra(pedra))
    const contra = Object.entries(opcao?.seguranca ?? {})
      .filter(([quem]) => emRiichi.length === 0 || emRiichi.includes(quem as Jogador))
      .map(([, seguranca]) => seguranca)
    const perigo = contra.reduce<Seguranca | undefined>((pior, atual) => (!pior || atual.nivel < pior.nivel ? atual : pior), undefined)
    return { pedra, perigo }
  })
  const nivel = (isolada: PedraIsolada) => isolada.perigo?.nivel ?? 0
  const valor = (isolada: PedraIsolada) => valorDaPedra(indicePedra(isolada.pedra))
  return isoladas.sort((a, b) =>
    emRiichi.length > 0 ? nivel(b) - nivel(a) || valor(a) - valor(b) : valor(a) - valor(b) || nivel(a) - nivel(b),
  )
}

/**
 * Lê a mão da calculadora sem mudar nada nela. Os descartes dos outros
 * jogadores, o alvo e a prioridade são estado só do analisador.
 */
export function useAnaliseDescarte(mao: Mao, configuracao: ConfiguracaoCalculo, ativo: boolean) {
  const [alvo, setAlvo] = useState<AlvoYaku>('eficiencia')
  const [prioridade, setPrioridade] = useState<Prioridade>('velocidade')
  const [descartesOponentes, setDescartesOponentes] = useState<DescartesOponentes>(SEM_DESCARTES)
  const [aberta, setAberta] = useState(false)
  const [emRiichi, setEmRiichi] = useState<Jogador[]>([])
  const maoAdiada = useDeferredValue(mao)

  const calculo = useMemo<{ analise: ResultadoAnalise; riichi: ConselhoRiichi | null; defesa: ModoDefesa | null } | null>(() => {
    if (!ativo || maoAdiada.agariMeld) return null
    if (maoAdiada.pedras.length !== 14 - 3 * maoAdiada.melds.length) return null
    const sanma = !!maoAdiada.sanma
    const doras = maoAdiada.dora.map((indicador) => proximaDoraIndicada(indicador, sanma))
    const entrada: EntradaAnalise = {
      mao: maoAdiada.pedras,
      melds: maoAdiada.melds.map((meld) => ({ pedras: meld.pedras, sequencia: meld.tipo === 'chii' })),
      indicadoresDora: maoAdiada.dora,
      doras,
      descartesProprios: maoAdiada.descartes,
      descartesOutros: Object.values(descartesOponentes).flat(),
      descartesPorJogador: [descartesOponentes.shimocha, descartesOponentes.toimen, descartesOponentes.kamicha],
      pedrasValor: ['5z', '6z', '7z', `${maoAdiada.ventoRodada}z`, `${maoAdiada.ventoAssento}z`],
      alvo,
      prioridade,
      sanma,
    }
    const analise = analisarDescartes(entrada)
    // Só na Calculadora: em 1-shanten a compra que leva a espera ruim vale meia pedra.
    const formaBoa = ordenarPorFormaBoa(entrada, analise.opcoes)
    analise.opcoes = formaBoa.opcoes
    if (formaBoa.mudou) analise.motivo = 'forma-boa'
    const antes = analise.opcoes[0]
    analise.opcoes = desempatarPorYaku(analise.opcoes, maoAdiada, configuracao)
    if (analise.opcoes[0] !== antes) analise.motivo = 'yaku'
    const { mesa, ...porJogador } = descartesOponentes
    calcularSeguranca(analise.opcoes, {
      mao: maoAdiada.pedras,
      foraDaMao: [...maoAdiada.melds.flatMap((meld) => meld.pedras), ...maoAdiada.dora, ...maoAdiada.descartes, ...mesa, ...Object.values(porJogador).flat()],
      descartes: porJogador,
      emRiichi,
    })
    const defesa = aplicarDefesa(analise.opcoes, emRiichi)
    if (defesa.opcoes[0] !== analise.opcoes[0]) analise.motivo = undefined
    analise.opcoes = defesa.opcoes
    const aberta = maoAdiada.melds.some((meld) => meld.tipo !== 'kanFechado')
    if (aberta) {
      for (const opcao of analise.opcoes.slice(0, OPCOES_CONFERIDAS)) {
        if (!opcao.espera) continue
        const indice = maoAdiada.pedras.indexOf(opcao.pedra)
        const pedras = maoAdiada.pedras.filter((_, i) => i !== indice)
        const esperas = calcularEsperasPossiveis({ ...maoAdiada, pedras, indiceAgari: -1, agariMeld: null }, configuracao, 13)
        if (esperas.length > 0 && esperas.every((espera) => espera.semYaku)) opcao.avisos.push('sem-yaku')
      }
    }
    if (analise.shantenAtual <= SHANTEN_MAXIMO) {
      const visiveis = visiveisDaEntrada(entrada)
      for (const opcao of analise.opcoes.slice(0, OPCOES_CONFERIDAS)) opcao.leitura ??= lerOpcao(entrada, opcao, visiveis)
    }
    const riichi = defesa.modo === 'desistir' ? null : conselhoRiichi(maoAdiada, analise.opcoes[0], configuracao, doras)
    return { analise, riichi, defesa: defesa.modo }
  }, [ativo, maoAdiada, configuracao, descartesOponentes, alvo, prioridade, emRiichi])

  const calculada = calculo?.analise ?? null
  // De tenpai a 2-shanten, análise completa. Mais longe, só o aviso do shanten e de quantas pedras pioram a mão.
  const resultado =
    calculada && calculada.shantenAtual >= 0 && calculada.shantenAtual <= SHANTEN_MAXIMO ? calculada : null
  const longe: MaoLonge | null =
    calculada && calculada.shantenAtual > SHANTEN_MAXIMO
      ? {
          shanten: calculada.shantenAtual,
          piora: calculada.opcoes.filter((opcao) => opcao.shanten > calculada.shantenAtual).length,
          isoladas: isoladasComPerigo(calculada.opcoes, mao.pedras, emRiichi),
          opcoes: calculada.opcoes,
        }
      : null
  const melhor = resultado?.opcoes[0]
  const indiceRecomendado = melhor ? mao.pedras.indexOf(melhor.pedra) : -1

  return {
    resultado,
    longe,
    indiceRecomendado,
    conselhoRiichi: resultado ? (calculo?.riichi ?? null) : null,
    defesa: calculo?.defesa ?? null,
    emRiichi,
    setEmRiichi,
    alvo,
    setAlvo,
    prioridade,
    setPrioridade,
    descartesOponentes,
    setDescartesOponentes,
    aberta,
    setAberta,
  }
}

export type EstadoAnaliseDescarte = ReturnType<typeof useAnaliseDescarte>
