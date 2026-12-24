import { useSyncExternalStore } from 'react'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { gerarId } from '@/compartilhado/adaptadores/identificador'
import { armazenamentoLocal } from '@/compartilhado/persistencia/armazenamento'
import {
  adicionarNaEspera,
  comecarDiaDoZero,
  formarMesaDaEspera,
  historicoDoDia,
  marcarMesaRegistrada,
  mesasParaGuardar,
  sortearDoDia,
  tirarDaEspera,
  type EncontroClube,
  type MesaDoSorteio,
  type SorteioClube,
} from '../../logica/encontroClube'
import { chaveDaEntrada, PREFIXO_CONVIDADO, type EntradaLista } from '../../logica/listaClube'
import { lerPlacaresMcr } from '@/dominios/placar-mcr/interface/usePlacaresMcr'
import { lerPartidas } from './usePartidas'
import { carregarClube, salvarClube, type EstadoClube } from '../../persistencia/repositorioClube'
import { anotar } from '@/dominios/torneio/logica/anotacoes'
import type { AnotacaoJogador, Relogio } from '@/dominios/torneio/logica/tipos'

/** Regras do sorteio vindas das configurações do clube. */
export interface RegrasDoSorteio {
  comVentos: boolean
  sanma: boolean
}

/** Ids e nomes dos 4 assentos; quem não tem cadastro ganha um id de convidado. */
export function assentosDaMesa(mesa: MesaDoSorteio) {
  const ids = mesa.assentos.map(
    ({ jogador }) => jogador.jogadorId ?? `${PREFIXO_CONVIDADO}${gerarId()}`,
  ) as unknown as readonly [string, string, string, string]
  return { ids, nomes: mesa.assentos.map(({ jogador }) => jogador.nome) }
}
/**
 * Lista do clube, último sorteio e encontros: um estado só, salvo a cada mudança.
 * Cada modo de jogo tem o seu (o do MCR em chaves com '-mcr'), com as jogadas
 * dele: partidas no Riichi, placares no MCR.
 */
function criarClube(sufixo: string, lerJogadas: () => readonly { encontro?: { id: string } }[]) {
  let estado: EstadoClube | null = null
  const ouvintes = new Set<() => void>()

  function lerEstado() {
    estado ??= carregarClube(armazenamentoLocal, sufixo)
    return estado
  }

  function definir(proximo: EstadoClube) {
    estado = proximo
    salvarClube(armazenamentoLocal, proximo, sufixo)
    ouvintes.forEach((avisar) => avisar())
  }

  function assinar(ouvinte: () => void) {
    ouvintes.add(ouvinte)
    return () => {
      ouvintes.delete(ouvinte)
    }
  }

  /** Troca o sorteio atual e a cópia dele na lista de encontros, que conta no rodízio do dia. */
  function trocarSorteio(sorteio: SorteioClube, lista = lerEstado().lista) {
    const atual = lerEstado()
    if (sorteio === atual.sorteio) return
    const mesas = mesasParaGuardar(sorteio.mesas)
    definir({
      ...atual,
      lista,
      sorteio,
      encontros: atual.encontros.map((item) =>
        item.id === sorteio.encontro.id ? { ...item, ...sorteio.encontro, mesas } : item,
      ),
    })
  }

  const acoesClube = {
    definirLista(lista: string) {
      const atual = lerEstado()
      if (atual.lista !== lista) definir({ ...atual, lista })
    },
    /** Novo encontro com a lista dada; devolve false se não fecha nenhuma mesa. */
    sortear(jogadores: EntradaLista[], regras: RegrasDoSorteio, manterFora?: readonly string[]): boolean {
      const atual = lerEstado()
      const jogadas = lerJogadas()
      const anterior = atual.sorteio
      // Encontro que não chegou a começar nenhuma mesa não precisa ficar guardado.
      const naoComecou =
        !!anterior &&
        anterior.mesas.every((mesa) => !mesa.partidaId) &&
        jogadas.every((jogada) => jogada.encontro?.id !== anterior.encontro.id)
      const agora = new Date()
      const anteriores = historicoDoDia(atual.encontros, jogadas, agora, jogadores)
      const evitar = naoComecou && anterior ? mesasParaGuardar(anterior.mesas) : undefined
      const resultado = sortearDoDia(jogadores, anteriores, {
        evitar,
        comVentos: regras.comVentos,
        sanma: regras.sanma,
        manterFora: naoComecou ? manterFora : undefined,
      })
      if (!resultado.ok) return false
      const ficaramDeFora = resultado.ficamDeFora.map(chaveDaEntrada)
      const encontro: EncontroClube = {
        id: gerarId(),
        criadoEm: agora.toISOString(),
        jogadores,
        ...(ficaramDeFora.length > 0 ? { ficaramDeFora } : {}),
        ...(regras.comVentos ? {} : { semVentos: true as const }),
      }
      // Refazer o sorteio antes de jogar: a penalidade segue com a pessoa.
      const anotacoes = naoComecou ? anterior?.anotacoes : undefined
      const sorteio: SorteioClube = { encontro, mesas: resultado.mesas, ...(anotacoes ? { anotacoes } : {}) }
      const encontros = atual.encontros.filter((item) => !(naoComecou && item.id === anterior?.encontro.id))
      definir({
        ...atual,
        sorteio,
        encontros: [...encontros, { ...encontro, mesas: mesasParaGuardar(resultado.mesas) }],
      })
      return true
    },
    /**
     * "Novo sorteio" de um encontro: mesma lista, próxima rodada. Se nenhuma mesa
     * começou, quem estava de fora continua de fora, a não ser que tenha chegado gente.
     */
    sortearDeNovo(encontroId: string, regras: RegrasDoSorteio): boolean {
      const encontro = lerEstado().encontros.find((item) => item.id === encontroId)
      if (!encontro) return false
      const manterFora = encontro.chegouGente ? undefined : (encontro.ficaramDeFora ?? [])
      return acoesClube.sortear(encontro.jogadores, regras, manterFora)
    },
    /** Quem chegou depois do sorteio espera com quem ficou de fora. `lista`: a de presença, já com eles. */
    adicionarNaEspera(chegaram: readonly EntradaLista[], lista: string) {
      const { sorteio } = lerEstado()
      if (sorteio) trocarSorteio(adicionarNaEspera(sorteio, chegaram), lista)
    },
    /** Quem estava de fora foi embora. `lista`: a de presença, já sem a pessoa. */
    tirarDaEspera(chave: string, lista: string) {
      const { sorteio } = lerEstado()
      if (sorteio) trocarSorteio(tirarDaEspera(sorteio, chave), lista)
    },
    /** WO e penalidades de uma pessoa, antes do resultado da mesa. */
    anotar(chave: string, anotacao: AnotacaoJogador) {
      const atual = lerEstado()
      if (atual.sorteio) definir({ ...atual, sorteio: anotar(atual.sorteio, chave, anotacao) })
    },
    /** Mesa nova com os 4 primeiros da espera, sem mexer nas outras. */
    formarMesaDaEspera() {
      const { sorteio } = lerEstado()
      if (sorteio) trocarSorteio(formarMesaDaEspera(sorteio))
    },
    /** O próximo sorteio não considera quem já jogou junto hoje. */
    comecarDoZero() {
      const atual = lerEstado()
      definir({ ...atual, encontros: comecarDiaDoZero(atual.encontros, new Date()) })
    },
    limpar() {
      definir({ ...lerEstado(), lista: '', sorteio: null })
    },
    /**
     * Dados de teste (só em dev): troca os encontros com o `prefixo` no id pelos novos.
     * O sorteio atual vira o de teste, ou some se era de teste e não veio outro.
     */
    substituirTeste(
      prefixo: string,
      novos: { encontros: EncontroClube[]; sorteio: SorteioClube | null; lista?: string },
    ) {
      const atual = lerEstado()
      const sorteioAtualEhTeste = atual.sorteio?.encontro.id.startsWith(prefixo) ?? false
      definir({
        ...atual,
        lista: novos.lista ?? (sorteioAtualEhTeste ? '' : atual.lista),
        sorteio: novos.sorteio ?? (sorteioAtualEhTeste ? null : atual.sorteio),
        encontros: [
          ...atual.encontros.filter((item) => !item.id.startsWith(prefixo)),
          ...novos.encontros,
        ],
      })
    },
    /**
     * Aborta o encontro inteiro: o sorteio some e a lista volta para editar. As
     * partidas já registradas seguem no histórico. Sem nenhuma, o encontro some também.
     */
    abortarEncontro() {
      const atual = lerEstado()
      const sorteio = atual.sorteio
      if (!sorteio) return
      const semResultado = sorteio.mesas.every((mesa) => !mesa.partidaId)
      definir({
        ...atual,
        sorteio: null,
        encontros: semResultado
          ? atual.encontros.filter((item) => item.id !== sorteio.encontro.id)
          : atual.encontros,
      })
    },
    /** Cronômetro da rodada: inicia, pausa e volta a correr do mesmo ponto. */
    salvarRelogio(relogio: Relogio) {
      const atual = lerEstado()
      if (atual.sorteio) definir({ ...atual, sorteio: { ...atual.sorteio, relogio } })
    },
    /** A mesa já teve a partida registrada: o card mostra isso em vez do botão. */
    marcarRegistrada(numero: number, partidaId: string) {
      const atual = lerEstado()
      if (atual.sorteio)
        definir({ ...atual, sorteio: marcarMesaRegistrada(atual.sorteio, numero, partidaId) })
    },
  }

  return { lerEstado, assinar, acoes: acoesClube }
}

const CLUBE_RIICHI = criarClube('', () => lerPartidas())
const CLUBE_MCR = criarClube('-mcr', () => lerPlacaresMcr())

export const acoesClube = CLUBE_RIICHI.acoes
export const acoesClubeMcr = CLUBE_MCR.acoes

export function useClube() {
  const clube = useModoJogoAtual() === 'mcr' ? CLUBE_MCR : CLUBE_RIICHI
  const atual = useSyncExternalStore(clube.assinar, clube.lerEstado)
  return { ...atual, ...clube.acoes }
}
