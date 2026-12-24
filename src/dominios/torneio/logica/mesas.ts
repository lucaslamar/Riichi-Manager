/**
 * Mesas e rodadas em jogo: relógios, partida de cada mesa, sortear de novo e o
 * texto para compartilhar. Sem tela.
 */
import { KANJI_VENTO, ORDEM_VENTOS, type Partida, type Vento } from '@/dominios/centerpiece/logica/partida'
import { proximaRodada, rodadasIniciais } from './formatos'
import { comRegrasDoFormato, relogioParado, statusDaMesa, type StatusMesa } from './torneio'
import type { MesaTorneio, Relogio, RodadaTorneio, Torneio } from './tipos'
import type { RodadaDoSorteio } from '@/compartilhado/sorteio/contagens'
import { linhaComVento, textoDosGrupos } from '@/compartilhado/sorteio/textoMesas'

export function relogioDaRodada(torneio: Torneio, rodada: RodadaTorneio): Relogio {
  return rodada.relogio ?? relogioParado(torneio.timers.rodadaSegundos)
}

/** O relógio já foi ligado alguma vez (correndo ou pausado depois de começar). */
export function relogioComecou(relogio: Relogio | null): boolean {
  return !!relogio && (relogio.iniciadoEm !== null || relogio.corridoSegundos > 0)
}

/**
 * Status que a mesa mostra. Sem o Centerpiece nas mesas, a partida só existe ao
 * registrar o resultado: até lá, a mesa fica "Em andamento" assim que o timer da
 * rodada (ou o da própria mesa) começa.
 */
export function statusNaTela(
  torneio: Torneio,
  rodada: RodadaTorneio,
  mesa: MesaTorneio,
  partida: Partida | undefined,
): StatusMesa {
  const status = statusDaMesa(partida)
  if (status !== 'nao_iniciada') return status
  const comecou = relogioComecou(relogioDaRodada(torneio, rodada)) || relogioComecou(relogioDaMesa(torneio, mesa))
  return comecou ? 'em_andamento' : status
}

/** Timer por mesa: mesmo tempo da rodada, contado a partir do início da mesa. */
export function relogioDaMesa(torneio: Torneio, mesa: MesaTorneio): Relogio | null {
  if (!torneio.timers.porMesa) return null
  return mesa.relogio ?? relogioParado(torneio.timers.rodadaSegundos)
}

export function trocarRodada(
  torneio: Torneio,
  numero: number,
  transformar: (rodada: RodadaTorneio) => RodadaTorneio,
): Torneio {
  return {
    ...torneio,
    rodadas: torneio.rodadas.map((rodada) => (rodada.numero === numero ? transformar(rodada) : rodada)),
  }
}

export function trocarMesa(
  torneio: Torneio,
  numeroRodada: number,
  numeroMesa: number,
  transformar: (mesa: MesaTorneio) => MesaTorneio,
): Torneio {
  return trocarRodada(torneio, numeroRodada, (rodada) => ({
    ...rodada,
    mesas: rodada.mesas.map((mesa) => (mesa.numero === numeroMesa ? transformar(mesa) : mesa)),
  }))
}

/**
 * A rodada ainda pode ser sorteada de novo: nenhuma mesa dela foi aberta ou registrada.
 * Depois da primeira partida só Pontos corridos rápido e Brasileirão têm o que sortear: a grade do
 * Rodízio sai inteira, e no Suíço e nos cortes as mesas vêm da classificação.
 */
export function podeSortearDeNovo(torneio: Torneio, partidas: readonly Partida[]): boolean {
  const ultima = torneio.rodadas[torneio.rodadas.length - 1]
  if (!ultima || torneio.status !== 'em_andamento') return false
  const doTorneio = partidas.filter((partida) => partida.vinculoTorneio?.torneioId === torneio.id)
  if (doTorneio.length === 0) return true
  if (!sorteiaCadaRodada(torneio)) return false
  return !doTorneio.some((partida) => partida.vinculoTorneio?.rodada === ultima.numero - 1)
}

/** O Sortear de novo aparece nesta rodada: antes da primeira partida, em qualquer aba. Depois, só na última. */
export function podeSortearRodada(torneio: Torneio, partidas: readonly Partida[], numero: number): boolean {
  if (torneio.transferidoEm || !podeSortearDeNovo(torneio, partidas)) return false
  if (numero === torneio.rodadas[torneio.rodadas.length - 1]?.numero) return true
  return !partidas.some((partida) => partida.vinculoTorneio?.torneioId === torneio.id)
}

function sorteiaCadaRodada({ formato }: Torneio): boolean {
  return formato.tipo === 'corridos' || formato.tipo === 'temporada'
}

/**
 * Sorteia de novo a rodada atual. Sem nenhuma partida no torneio, refaz o sorteio
 * inicial (no Rodízio, a grade inteira). Senão, refaz só a última rodada.
 */
export function sortearDeNovo(
  torneio: Torneio,
  partidas: readonly Partida[],
  agora: string,
  temporada: readonly RodadaDoSorteio[] = [],
): Torneio {
  const novo = novoSorteio(torneio, partidas, agora, temporada)
  // Atraso e penalidade são da pessoa: seguem com ela para a mesa nova.
  return {
    ...novo,
    rodadas: novo.rodadas.map((rodada) => {
      const anotacoes = torneio.rodadas.find((item) => item.numero === rodada.numero)?.anotacoes
      return anotacoes ? { ...rodada, anotacoes } : rodada
    }),
  }
}

function novoSorteio(
  torneio: Torneio,
  partidas: readonly Partida[],
  agora: string,
  temporada: readonly RodadaDoSorteio[],
): Torneio {
  const temPartida = partidas.some((partida) => partida.vinculoTorneio?.torneioId === torneio.id)
  if (!temPartida) {
    const doZero = comRegrasDoFormato(torneio)
    return { ...doZero, rodadas: rodadasIniciais(doZero, doZero.jogadorIds, agora, temporada) }
  }
  const semUltima = { ...torneio, rodadas: torneio.rodadas.slice(0, -1) }
  const evitar = torneio.rodadas[torneio.rodadas.length - 1]?.mesas
  const nova = proximaRodada(semUltima, partidas, agora, evitar, temporada)
  return nova ? { ...semUltima, rodadas: [...semUltima.rodadas, nova] } : torneio
}

/**
 * Reinicia o sorteio do zero com os mesmos jogadores: as rodadas iniciais saem de
 * novo (no Rodízio, a grade inteira). Os resultados do torneio saem junto, por fora.
 */
export function reiniciarSorteio(torneio: Torneio, agora: string, temporada: readonly RodadaDoSorteio[] = []): Torneio {
  const doZero = comRegrasDoFormato(torneio)
  return { ...doZero, rodadas: rodadasIniciais(doZero, doZero.jogadorIds, agora, temporada), atualizadoEm: agora }
}

/** "南2": rodada do vento e número da mão em jogo. */
export function maoAtual(partida: Partida): string {
  return `${KANJI_VENTO[partida.placar.rodadaVento]}${partida.placar.rodadaNumero}`
}

/** Texto para o WhatsApp: título, mesas e um nome por linha, com ou sem o vento. */
export function textoDaRodada(
  rodada: RodadaTorneio,
  rotulos: {
    titulo: string
    mesa: (numero: number) => string
    vento: (vento: Vento) => string
    nome: (jogadorId: string) => string
    /** false: só os nomes. */
    ventos?: boolean
  },
): string {
  const grupos = rodada.mesas.map((mesa) => ({
    rotulo: `*${rotulos.mesa(mesa.numero)}*`,
    linhas: mesa.assentos.map((jogadorId, indice) => {
      // Sanma: a cadeira vazia (北) não entra.
      if (jogadorId === '') return ''
      const nome = rotulos.nome(jogadorId)
      const vento = ORDEM_VENTOS[indice]
      return rotulos.ventos === false ? nome : linhaComVento(rotulos.vento(vento), KANJI_VENTO[vento], nome)
    }),
  }))
  return textoDosGrupos(rotulos.titulo, grupos)
}
