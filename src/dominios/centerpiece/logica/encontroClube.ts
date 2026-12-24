/**
 * Encontro do clube: cada sorteio vira um encontro com data e hora, e as mesas que
 * saem dele ficam agrupadas em "Em andamento", como um torneio rápido de uma rodada.
 * Novo sorteio no mesmo dia é uma nova rodada do mesmo grupo.
 */
import type { InteiroAleatorio } from '@/compartilhado/sorteio/aleatorio'
import type { RodadaDoSorteio } from '@/compartilhado/sorteio/contagens'
import { estatisticaDaGrade, type EstatisticaDaGrade } from '@/compartilhado/sorteio/estatistica'
import { sortearRodada } from '@/compartilhado/sorteio/rodada'
import { embaralhar, inteiroAleatorioSeguro } from '@/compartilhado/sorteio/aleatorio'
import { normalizarTexto } from '@/dominios/jogadores/logica/jogadores'
import type { AnotacaoJogador, Relogio } from '@/dominios/torneio/logica/tipos'
import { chaveDaEntrada, type EntradaLista } from './listaClube'
import { ORDEM_VENTOS, type Partida } from './partida'
import { contarVezes, escolherEmRodizio, planoDeMesas } from './ficaDeFora'
import { sortearMesas, type MesaSorteada } from './sorteioClube'

export interface EncontroClube {
  id: string
  criadoEm: string
  /** A lista usada no sorteio: "Novo sorteio" repete com ela. */
  jogadores: EntradaLista[]
  /** As mesas do sorteio, por `chaveDaEntrada`, na ordem dos ventos. Encontros antigos não têm. */
  mesas?: { assentos: string[] }[]
  /** "Começar do zero": não conta mais nos próximos sorteios do dia. */
  foraDoDia?: boolean
  /** Quem ficou de fora nesta rodada, por `chaveDaEntrada`. Encontros antigos não têm (ninguém). */
  ficaramDeFora?: string[]
  /** Alguém chegou depois do sorteio: sortear de novo escolhe de novo quem fica de fora. */
  chegouGente?: true
  /** Sorteado com "Sortear ventos" desligado: a mesa decide os ventos. */
  semVentos?: true
}

export interface MesaDoSorteio extends MesaSorteada<EntradaLista> {
  /** Partida registrada a partir desta mesa. */
  partidaId?: string
}

/** Último sorteio, guardado até ser refeito ou a lista ser limpa. */
export interface SorteioClube {
  encontro: EncontroClube
  mesas: MesaDoSorteio[]
  /** Cronômetro da rodada, contando para cima. Ausente = parado em zero. */
  relogio?: Relogio
  /** WO e penalidades antes do resultado, por `chaveDaEntrada`. */
  anotacoes?: Readonly<Record<string, AnotacaoJogador>>
}

export const RELOGIO_ZERADO: Relogio = { totalSegundos: 0, acrescimoSegundos: 0, corridoSegundos: 0, iniciadoEm: null }

type GrupoAbertas =
  | { tipo: 'encontro'; encontroId: string; partidas: Partida[] }
  | { tipo: 'avulsa'; partida: Partida }

/**
 * Mesas abertas na ordem em que foram criadas, com as de um mesmo encontro juntas
 * (na posição da primeira) e ordenadas pelo número da mesa no sorteio.
 */
export function agruparAbertas(abertas: readonly Partida[]): GrupoAbertas[] {
  const grupos: GrupoAbertas[] = []
  const porEncontro = new Map<string, Partida[]>()
  for (const partida of abertas) {
    const encontroId = partida.encontro?.id
    if (!encontroId) {
      grupos.push({ tipo: 'avulsa', partida })
      continue
    }
    const lista = porEncontro.get(encontroId)
    if (lista) {
      lista.push(partida)
      continue
    }
    const nova = [partida]
    porEncontro.set(encontroId, nova)
    grupos.push({ tipo: 'encontro', encontroId, partidas: nova })
  }
  for (const lista of porEncontro.values()) {
    lista.sort((uma, outra) => (uma.encontro?.mesa ?? 0) - (outra.encontro?.mesa ?? 0))
  }
  return grupos
}

/** Com uma mesa só não há o que sortear nem o que avaliar. */
const MINIMO_PARA_AVALIAR = 8

/** Partida ou placar com o vínculo do encontro de onde saiu. */
type JogadaDoClube = { encontro?: { id: string } }

/** Mesa de Sanma: 3 lugares, sem o Norte. */
export function ehMesaSanma(mesa: { assentos: readonly unknown[] }): boolean {
  return mesa.assentos.length === 3
}

/** Por chave, sempre com 4 lugares: no Sanma a cadeira do Norte fica vazia (''). */
export function mesasParaGuardar(mesas: readonly MesaSorteada<EntradaLista>[]): { assentos: string[] }[] {
  return mesas.map((mesa) => {
    const assentos = mesa.assentos.map(({ jogador }) => chaveDaEntrada(jogador))
    return { assentos: assentos.length === 3 ? [...assentos, ''] : assentos }
  })
}

function mesmoDia(iso: string, dia: Date): boolean {
  return new Date(iso).toDateString() === dia.toDateString()
}

/** Uma rodada do dia, com as chaves de hoje: as mesas, quem ficou de fora e quem jogou Sanma. */
interface RodadaDoDia extends RodadaDoSorteio {
  mesas: { assentos: string[] }[]
  fora: string[]
  sanma: string[]
}

/**
 * As rodadas já jogadas no dia (data local), com as pessoas de `lista`. Só contam
 * sorteios com mesa iniciada ou registrada. Quem já foi embora vira lugar vazio, e o
 * convidado que se cadastrou no meio do dia é achado pelo nome. Com quem ficou de fora
 * e quem jogou Sanma, para o rodízio.
 */
export function historicoDoDia(
  encontros: readonly EncontroClube[],
  jogadas: readonly JogadaDoClube[],
  dia: Date,
  lista: readonly EntradaLista[],
): RodadaDoDia[] {
  const comMesaJogada = new Set(jogadas.map((jogada) => jogada.encontro?.id))
  const naLista = new Set(lista.map(chaveDaEntrada))
  const peloNome = new Map(lista.map((entrada) => [normalizarTexto(entrada.nome), chaveDaEntrada(entrada)]))

  return encontros.flatMap(({ id, criadoEm, jogadores, mesas, foraDoDia, ficaramDeFora = [] }) => {
    if (!mesas || foraDoDia || !comMesaJogada.has(id) || !mesmoDia(criadoEm, dia)) return []
    const entradas = new Map(jogadores.map((entrada) => [chaveDaEntrada(entrada), entrada]))
    const chaveDeHoje = (chave: string) => {
      if (chave === '' || naLista.has(chave)) return chave
      const entrada = entradas.get(chave)
      return (entrada && peloNome.get(normalizarTexto(entrada.nome))) ?? ''
    }
    const deHoje = mesas.map((mesa) => ({ assentos: mesa.assentos.map(chaveDeHoje) }))
    const sanma = mesas.flatMap((mesa, indice) =>
      mesa.assentos[3] === '' ? deHoje[indice].assentos.filter((chave) => chave !== '') : [],
    )
    const fora = ficaramDeFora.map(chaveDeHoje).filter((chave) => chave !== '')
    return [{ mesas: deHoje, fora, sanma }]
  })
}

export function rodadasDoDia(
  encontros: readonly EncontroClube[],
  jogadas: readonly JogadaDoClube[],
  dia: Date,
  lista: readonly EntradaLista[],
): RodadaDoSorteio[] {
  return historicoDoDia(encontros, jogadas, dia, lista).map(({ mesas }) => ({ mesas }))
}

export interface OpcoesDoSorteioClube {
  aleatorio?: InteiroAleatorio
  evitar?: RodadaDoSorteio['mesas']
  /** Falso: a mesa decide os ventos, e eles não pesam no sorteio. */
  comVentos?: boolean
  /** Sobrar exatamente 3 vira uma mesa de Sanma (só no Riichi). */
  sanma?: boolean
  /** Sortear de novo: os mesmos continuam de fora, se ainda estão na lista. */
  manterFora?: readonly string[]
}

export type ResultadoSorteioClube =
  | { ok: true; mesas: MesaSorteada<EntradaLista>[]; ficamDeFora: EntradaLista[] }
  | { ok: false; erro: 'poucos' }

/**
 * Sorteio do clube. Primeiro sai quem fica de fora e quem vai para a mesa de Sanma,
 * em rodízio no dia (`anteriores`): quem ficou de fora na rodada anterior não fica de
 * novo, e quem ficou menos vezes sai antes. Os outros vão para o sorteio de sempre:
 * no 1º sorteio do dia aleatório puro, do 2º em diante o sorteio mitigado do Torneio.
 */
export function sortearDoDia(
  jogadores: readonly EntradaLista[],
  anteriores: readonly (RodadaDoSorteio & { fora?: readonly string[]; sanma?: readonly string[] })[],
  opcoes: OpcoesDoSorteioClube = {},
): ResultadoSorteioClube {
  const { aleatorio = inteiroAleatorioSeguro, sanma = false, comVentos = true, evitar, manterFora } = opcoes
  const plano = planoDeMesas(jogadores.length, sanma)
  if (!plano.podeSortear) return { ok: false, erro: 'poucos' }

  const porChave = new Map(jogadores.map((entrada) => [chaveDaEntrada(entrada), entrada]))
  // Duas pessoas com a mesma chave (lista de backup antigo): sem rodízio nem mitigação.
  const chavesUnicas = porChave.size === jogadores.length
  const chaves = chavesUnicas ? [...porChave.keys()] : []

  let fora: EntradaLista[]
  let mesaDeTres: EntradaLista[] = []
  let restantes: EntradaLista[]
  if (chavesUnicas) {
    const mantidos = manterFora?.filter((chave) => porChave.has(chave)) ?? []
    const ultima = anteriores[anteriores.length - 1]
    const foraChaves =
      mantidos.length === plano.ficamDeFora && manterFora?.length === plano.ficamDeFora
        ? mantidos
        : escolherEmRodizio(
            chaves,
            plano.ficamDeFora,
            contarVezes(anteriores.map((rodada) => rodada.fora ?? [])),
            new Set(ultima?.fora ?? []),
            aleatorio,
          )
    const semFora = chaves.filter((chave) => !foraChaves.includes(chave))
    const sanmaChaves = plano.sanma
      ? escolherEmRodizio(semFora, 3, contarVezes(anteriores.map((rodada) => rodada.sanma ?? [])), new Set(), aleatorio)
      : []
    fora = foraChaves.map((chave) => porChave.get(chave)!)
    mesaDeTres = embaralhar(sanmaChaves, aleatorio).map((chave) => porChave.get(chave)!)
    restantes = semFora.filter((chave) => !sanmaChaves.includes(chave)).map((chave) => porChave.get(chave)!)
  } else {
    const ordem = embaralhar(jogadores, aleatorio)
    fora = ordem.slice(0, plano.ficamDeFora)
    mesaDeTres = plano.sanma ? ordem.slice(plano.ficamDeFora, plano.ficamDeFora + 3) : []
    restantes = ordem.slice(plano.ficamDeFora + mesaDeTres.length)
  }

  const mesas = mesasDeQuatro(restantes, anteriores, { aleatorio, comVentos, evitar, mitigar: chavesUnicas })
  if (mesaDeTres.length === 3) {
    mesas.push({
      numero: mesas.length + 1,
      assentos: mesaDeTres.map((jogador, indice) => ({ vento: ORDEM_VENTOS[indice], jogador })),
    })
  }
  return { ok: true, mesas, ficamDeFora: fora }
}

/** As mesas de 4 com quem sobrou depois de tirar quem fica de fora e a mesa de Sanma. */
function mesasDeQuatro(
  jogadores: readonly EntradaLista[],
  anteriores: readonly RodadaDoSorteio[],
  opcoes: { aleatorio: InteiroAleatorio; comVentos: boolean; evitar?: RodadaDoSorteio['mesas']; mitigar: boolean },
): MesaSorteada<EntradaLista>[] {
  if (jogadores.length === 0) return []
  const simples = sortearMesas(jogadores, opcoes.aleatorio)
  const mesasSimples = simples.ok ? simples.mesas : []
  if (anteriores.length === 0 || !opcoes.mitigar) return mesasSimples
  const porChave = new Map(jogadores.map((entrada) => [chaveDaEntrada(entrada), entrada]))
  // Quem não joga esta rodada (de fora ou no Sanma) vira lugar vazio nas anteriores.
  const soQuemJoga = anteriores.map(({ mesas }) => ({
    mesas: mesas.map((mesa) => ({ assentos: mesa.assentos.map((chave) => (porChave.has(chave) ? chave : '')) })),
  }))
  const { aleatorio, comVentos, evitar } = opcoes
  return sortearRodada([...porChave.keys()], soQuemJoga, { aleatorio, comVentos, evitar }).map(({ numero, assentos }) => ({
    numero,
    assentos: assentos.map((chave, indice) => ({ vento: ORDEM_VENTOS[indice], jogador: porChave.get(chave)! })),
  }))
}

export interface SituacaoDoDia {
  /** Que rodada do dia é este sorteio. */
  numero: number
  /** Que rodada será o Novo sorteio. */
  proxima: number
  /** Do 2º sorteio do dia em diante, com 8 pessoas ou mais. */
  estatistica: EstatisticaDaGrade | null
}

export function situacaoDoDia(
  sorteio: SorteioClube,
  encontros: readonly EncontroClube[],
  jogadas: readonly JogadaDoClube[],
  agora: Date,
): SituacaoDoDia {
  const { id, criadoEm, jogadores } = sorteio.encontro
  const posicao = encontros.findIndex((encontro) => encontro.id === id)
  const atual = encontros[posicao]
  const proxima = rodadasDoDia(encontros, jogadas, agora, jogadores).length + 1
  if (!atual || atual.foraDoDia) return { numero: 1, proxima, estatistica: null }

  const anteriores = rodadasDoDia(encontros.slice(0, posicao), jogadas, new Date(criadoEm), jogadores)
  const avalia = anteriores.length > 0 && jogadores.length >= MINIMO_PARA_AVALIAR
  return {
    numero: anteriores.length + 1,
    proxima,
    estatistica: avalia
      ? estatisticaDaGrade(
          [...anteriores, { mesas: mesasParaGuardar(sorteio.mesas) }],
          jogadores.map(chaveDaEntrada),
          4,
          !sorteio.encontro.semVentos,
        )
      : null,
  }
}

/**
 * Quem chegou depois do sorteio entra no encontro e espera com quem ficou de fora.
 * Quem já está no encontro não entra de novo.
 */
export function adicionarNaEspera(sorteio: SorteioClube, chegaram: readonly EntradaLista[]): SorteioClube {
  const { encontro } = sorteio
  const vistos = new Set(encontro.jogadores.map(chaveDaEntrada))
  const novos = chegaram.filter((entrada) => {
    const chave = chaveDaEntrada(entrada)
    if (vistos.has(chave)) return false
    vistos.add(chave)
    return true
  })
  if (novos.length === 0) return sorteio
  return {
    ...sorteio,
    encontro: {
      ...encontro,
      jogadores: [...encontro.jogadores, ...novos],
      ficaramDeFora: [...(encontro.ficaramDeFora ?? []), ...novos.map(chaveDaEntrada)],
      chegouGente: true,
    },
  }
}

/** Quem foi embora sem jogar sai do encontro. Quem está numa mesa não sai por aqui. */
export function tirarDaEspera(sorteio: SorteioClube, chave: string): SorteioClube {
  const { encontro } = sorteio
  const espera = encontro.ficaramDeFora ?? []
  if (!espera.includes(chave)) return sorteio
  return {
    ...sorteio,
    encontro: {
      ...encontro,
      jogadores: encontro.jogadores.filter((entrada) => chaveDaEntrada(entrada) !== chave),
      ficaramDeFora: espera.filter((item) => item !== chave),
    },
  }
}

/** Mesa nova com os 4 primeiros da espera, com os ventos sorteados. As outras mesas não mudam. */
export function formarMesaDaEspera(
  sorteio: SorteioClube,
  aleatorio: InteiroAleatorio = inteiroAleatorioSeguro,
): SorteioClube {
  const { encontro, mesas } = sorteio
  const espera = encontro.ficaramDeFora ?? []
  const porChave = new Map(encontro.jogadores.map((entrada) => [chaveDaEntrada(entrada), entrada]))
  const primeiros = espera.slice(0, 4).flatMap((chave) => porChave.get(chave) ?? [])
  const nova = sortearMesas(primeiros, aleatorio)
  if (!nova.ok) return sorteio
  const numero = Math.max(0, ...mesas.map((mesa) => mesa.numero)) + 1
  return {
    ...sorteio,
    encontro: { ...encontro, ficaramDeFora: espera.slice(4) },
    mesas: [...mesas, { ...nova.mesas[0], numero }],
  }
}

/** "Começar do zero": os sorteios de hoje deixam de contar, sem sair do histórico. */
export function comecarDiaDoZero(encontros: readonly EncontroClube[], agora: Date): EncontroClube[] {
  return encontros.map((encontro) => (mesmoDia(encontro.criadoEm, agora) ? { ...encontro, foraDoDia: true } : encontro))
}

/** Marca a mesa do sorteio como registrada, sem perder as outras. */
export function marcarMesaRegistrada(sorteio: SorteioClube, numero: number, partidaId: string): SorteioClube {
  return {
    ...sorteio,
    mesas: sorteio.mesas.map((mesa) => (mesa.numero === numero ? { ...mesa, partidaId } : mesa)),
  }
}

/** Quantas mesas do sorteio já têm resultado (a partida existe no histórico). */
export function mesasRegistradas(sorteio: SorteioClube, partidas: readonly Pick<Partida, 'id'>[]): number {
  const ids = new Set(partidas.map((partida) => partida.id))
  return sorteio.mesas.filter((mesa) => mesa.partidaId && ids.has(mesa.partidaId)).length
}
