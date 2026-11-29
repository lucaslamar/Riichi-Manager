/**
 * @fileoverview Algoritmo de sorteio de grade balanceada (Riichi Fast Tournament).
 *
 * Objetivo: distribuir os jogadores em mesas de 4, para N rodadas,
 * minimizando repetições de pares e garantindo que cada jogador
 * jogue exatamente uma vez como Leste.
 *
 * Com 8, 12, 16 ou 24 jogadores usa a grade pronta (`gradesProntas.ts`), com os
 * jogadores sorteados. Nos outros tamanhos, até achar uma grade perfeita ou acabar o prazo:
 * 1. Embaralha a lista e divide em 4 grupos de vento: na rodada r o grupo g senta em
 *    VENTOS[(r + g) % 4], então cada um é Leste uma vez.
 * 2. Com mesas em número sem fator 2 nem 3 (20, 28, 44…), monta a grade sem nenhum
 *    encontro repetido por construção (quadrados latinos ortogonais).
 * 3. Senão, alterna a busca local na grade inteira (`buscarRodadas`) e a montagem
 *    gulosa rodada a rodada.
 * 4. Guarda a melhor grade encontrada (critérios de qualidade em ordem).
 */

import { MAX_TENTATIVAS_SORTEIO, RODADAS_PADRAO, VENTOS } from './constantes'
import { avaliarGrade, chavePar } from './qualidade'
import { embaralhar } from './aleatorio'
import { buscarRodadas, gradeSemRepeticao } from '@/compartilhado/sorteio/buscaLocal'
import { gradePronta } from './gradesProntas'
import type { CandidatoGrade, Mesa, Rodada, Assento, Vento } from './tipos'

type ChavePar = string

/** Tempo máximo do sorteio da grade: num celular médio, o All Leste não pode travar a tela. */
const PRAZO_MS = 150
/** Trocas avaliadas por busca local, antes de recomeçar de outro sorteio. */
const ORCAMENTO_DA_BUSCA = 2_000

/** Grade no formato do Rodízio a partir das vagas da busca (mesa a mesa, na ordem do vento). */
function gradeDasVagas(lugares: readonly Int32Array[], ordem: readonly string[]): Rodada[] {
  return lugares.map((lugar, indiceRodada) => ({
    id: indiceRodada + 1,
    mesas: Array.from({ length: lugar.length / VENTOS.length }, (_, mesa) => ({
      id: mesa + 1,
      assentos: VENTOS.map((vento, indice) => ({ vento, jogador: ordem[lugar[mesa * VENTOS.length + indice]] })),
    })),
  }))
}

/** Penalidade de par: quanto maior a repetição, mais cara fica a combinação. */
function penalPar(jogadores: string[], contagem: Map<ChavePar, number>): number {
  let penalidade = 0
  for (let i = 0; i < jogadores.length; i++) {
    for (let j = i + 1; j < jogadores.length; j++) {
      const encontros = contagem.get(chavePar(jogadores[i], jogadores[j])) ?? 0
      penalidade += encontros * encontros
    }
  }
  return penalidade
}

function ehMelhor(um: readonly number[], outro: readonly number[]): boolean {
  const diferente = um.findIndex((valor, indice) => valor !== outro[indice])
  return diferente >= 0 && um[diferente] < outro[diferente]
}

/** Registra todos os pares de uma mesa no mapa de contagem. */
function registrarParesMesa(jogadores: string[], contagem: Map<ChavePar, number>): void {
  for (let i = 0; i < jogadores.length; i++) {
    for (let j = i + 1; j < jogadores.length; j++) {
      const chave = chavePar(jogadores[i], jogadores[j])
      contagem.set(chave, (contagem.get(chave) ?? 0) + 1)
    }
  }
}

/**
 * Constrói uma rodada do torneio.
 * Cada mesa recebe exatamente um jogador de cada vento, escolhido
 * para minimizar repetições de pares.
 */
function construirRodada(
  indiceRodada: number,
  jogadores: string[],
  offsetVentoPorJogador: Map<string, number>,
  contagemPares: Map<ChavePar, number>,
): Rodada {
  // Agrupa jogadores pelo vento que lhes cabe nesta rodada.
  const jogadoresPorVento = new Map<Vento, string[]>(VENTOS.map((vento) => [vento, []]))

  for (const jogador of jogadores) {
    const vento = VENTOS[(indiceRodada + (offsetVentoPorJogador.get(jogador) ?? 0)) % VENTOS.length]
    jogadoresPorVento.get(vento)!.push(jogador)
  }

  // Embaralha dentro de cada vento para variar a distribuição entre mesas.
  const embaralhados = new Map<Vento, string[]>(
    VENTOS.map((vento) => [vento, embaralhar(jogadoresPorVento.get(vento)!)]),
  )

  const totalMesas = jogadores.length / VENTOS.length
  const mesas: Mesa[] = []

  for (let indiceMesa = 0; indiceMesa < totalMesas; indiceMesa++) {
    const assentos: Assento[] = []

    // Escolhe um jogador de cada vento para esta mesa, priorizando o de menor penalidade.
    for (const vento of embaralhar([...VENTOS])) {
      const candidatos = embaralhados.get(vento)!
      const jaEscolhidos = assentos.map((assento) => assento.jogador)

      let melhorIndice = 0
      let melhorPenalidade = Infinity

      for (let indiceCandidato = 0; indiceCandidato < candidatos.length; indiceCandidato++) {
        const penalidade = penalPar([...jaEscolhidos, candidatos[indiceCandidato]], contagemPares)
        if (penalidade < melhorPenalidade) {
          melhorPenalidade = penalidade
          melhorIndice = indiceCandidato
        }
      }

      // Remove o jogador escolhido da lista de disponíveis para este vento.
      const [escolhido] = candidatos.splice(melhorIndice, 1)
      assentos.push({ vento, jogador: escolhido })
    }

    mesas.push({ id: indiceMesa + 1, assentos })
    registrarParesMesa(
      assentos.map((assento) => assento.jogador),
      contagemPares,
    )
  }

  return { id: indiceRodada + 1, mesas }
}

/**
 * Gera a grade completa do torneio fast, tentando várias vezes e guardando
 * a melhor versão encontrada.
 *
 * @param jogadores - Array embaralhado de jogadores.
 * @param totalRodadas - Quantas rodadas gerar.
 * @param equilibrarVentos - Desligado, os ventos de cada mesa são sorteados no fim.
 * @returns O melhor candidato de grade encontrado.
 */
export function gerarGrade(
  jogadores: string[],
  totalRodadas: number = RODADAS_PADRAO,
  equilibrarVentos = true,
): CandidatoGrade {
  const pronta = gradePronta(jogadores, totalRodadas)
  if (pronta) {
    const rodadas = pronta.map((mesas, indice) => ({
      id: indice + 1,
      mesas: mesas.map((mesa, numero) => ({
        id: numero + 1,
        assentos: mesa.map((jogador, vento) => ({ vento: VENTOS[vento], jogador })),
      })),
    }))
    const candidato = { rodadas, qualidade: avaliarGrade(rodadas, jogadores.length) }
    return equilibrarVentos ? candidato : sortearVentos(candidato, jogadores.length)
  }

  let melhorCandidato: CandidatoGrade | null = null
  const prazo = performance.now() + PRAZO_MS
  const guardar = (rodadas: Rodada[]) => {
    const qualidade = avaliarGrade(rodadas, jogadores.length)
    if (melhorCandidato === null || ehMelhor(qualidade.criterios, melhorCandidato.qualidade.criterios)) {
      melhorCandidato = { rodadas, qualidade }
    }
    return qualidade.criterios.every((valor) => valor === 0)
  }

  for (let tentativa = 0; tentativa < MAX_TENTATIVAS_SORTEIO; tentativa++) {
    if (tentativa > 0 && performance.now() > prazo) break
    // A montagem gulosa acerta 8, 12 e 16 rápido: a busca entra a cada 4 tentativas.
    if (jogadores.length % VENTOS.length === 0 && tentativa % 4 === 0) {
      const ordem = embaralhar(jogadores)
      const grupoDe = ordem.map((_, indice) => indice % VENTOS.length)
      const posicaoNoGrupo = ordem.map((_, indice) => Math.floor(indice / VENTOS.length))
      const lugares =
        gradeSemRepeticao(grupoDe, posicaoNoGrupo, totalRodadas) ??
        buscarRodadas({
          jogadores: ordem.length,
          rodadas: totalRodadas,
          porMesa: VENTOS.length,
          classe: (rodada, jogador) => (rodada + grupoDe[jogador]) % VENTOS.length,
          orcamento: ORCAMENTO_DA_BUSCA,
          prazo,
        }).rodadas
      if (guardar(gradeDasVagas(lugares, ordem))) break
      continue
    }

    // Cada jogador recebe um "offset" que determina em qual vento ele começa.
    // Dividir igualmente garante que exatamente 1/4 começa em cada vento.
    const ordemEmbaralhada = embaralhar(jogadores)
    const offsetPorJogador = new Map<string, number>(
      ordemEmbaralhada.map((jogador, i) => [jogador, i % VENTOS.length]),
    )

    const contagemPares = new Map<ChavePar, number>()
    const rodadas: Rodada[] = []

    for (let indiceRodada = 0; indiceRodada < totalRodadas; indiceRodada++) {
      rodadas.push(construirRodada(indiceRodada, jogadores, offsetPorJogador, contagemPares))
    }

    if (guardar(rodadas)) break
  }

  return equilibrarVentos ? melhorCandidato! : sortearVentos(melhorCandidato!, jogadores.length)
}

/** Mantém quem joga com quem e sorteia o vento de cada um dentro da mesa. */
function sortearVentos(candidato: CandidatoGrade, totalJogadores: number): CandidatoGrade {
  const rodadas = candidato.rodadas.map((rodada) => ({
    ...rodada,
    mesas: rodada.mesas.map((mesa) => {
      const ventos = embaralhar([...VENTOS])
      return {
        ...mesa,
        assentos: mesa.assentos.map((assento, indice) => ({ ...assento, vento: ventos[indice] })),
      }
    }),
  }))
  return { rodadas, qualidade: avaliarGrade(rodadas, totalJogadores) }
}
