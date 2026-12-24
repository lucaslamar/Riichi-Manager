import { useMemo, useState } from 'react'
import { gerarId } from '@/compartilhado/adaptadores/identificador'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useConfigSanma } from '@/compartilhado/configuracoes/useConfigSanma'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useMediaQuery } from '@/compartilhado/interface/hooks/useMediaQuery'
import { armazenamentoLocal } from '@/compartilhado/persistencia/armazenamento'
import SeletorJogador from '@/dominios/jogadores/interface/componentes/SeletorJogador'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import { nomeExibido } from '@/dominios/jogadores/logica/jogadores'
import CalcularMaoRegistro from '@/dominios/placar-mcr/interface/CalcularMaoRegistro'
import { acoesPlacaresMcr, usePlacaresMcr } from '@/dominios/placar-mcr/interface/usePlacaresMcr'
import { useRegistroMcr } from '@/dominios/placar-mcr/interface/useRegistroMcr'
import { partidasDoRankingMcr } from '@/dominios/placar-mcr/logica/rankingMcr'
import {
  digitarTotal,
  placarDoRegistro,
  somarMao,
  trocarLugares,
  type RascunhoRegistro,
} from '@/dominios/placar-mcr/logica/registroFinalizado'
import { alterarConfig, type ConfigMesa } from '../../logica/configMesa'
import { ehMesaSanma, type MesaDoSorteio, type SorteioClube } from '../../logica/encontroClube'
import { chaveDaEntrada } from '../../logica/listaClube'
import { penalidadeDaAnotacao } from '@/dominios/torneio/logica/anotacoes'
import {
  CADEIRAS,
  CADEIRAS_SANMA,
  KANJI_VENTO,
  ORDEM_VENTOS,
  type Cadeira,
  type Partida,
} from '../../logica/partida'
import { criarPartidaManual } from '../../logica/partidaManual'
import {
  configBaseDoConjunto,
  regrasDoPreset,
  type ConjuntoRegistro,
  type RegrasPontuacao,
} from '../../logica/regrasPontuacao'
import { mudancaNoRanking } from '../../logica/ranking'
import { umaValida } from '../../logica/uma'
import {
  carregarRegrasRegistro,
  salvarRegrasRegistro,
} from '../../persistencia/repositorioRegrasRegistro'
import { completarQuarto, lerPontos } from '../../logica/entradaPontos'
import CalculadoraPontosSheet from '../componentes/CalculadoraPontosSheet'
import {
  digitarPenalidades,
  PENALIDADE_VAZIA,
  penalidadesDaMesa,
  valorDoChombo,
  type Penalidade,
  type PenalidadesDigitadas,
} from '../../logica/penalidades'
import { ModalConfirmacao } from '../componentes/ModaisPartida'
import RodapeRegistro from '../componentes/RodapeRegistro'
import CardAssento from '../componentes/CardAssento'
import { ContextoLinhaModal } from '@/compartilhado/interface/componentes/modal/navegacaoModal'
import TempoRodada, { AlarmeRodada } from '@/dominios/torneio/interface/componentes/TempoRodada'
import ConfirmarRegistro from '../componentes/ConfirmarRegistro'
import { nomesNoRanking } from '../componentes/nomesNoRanking'
import {
  fechamentoDoRegistro,
  REGRA_SAIDA_PADRAO,
  type RegraSaida,
} from '../../logica/saidaDaPartida'
import type { MudancaRanking } from '../../logica/ranking'
import RegrasPontuacaoRegistro, { useResumo } from '../componentes/RegrasPontuacaoRegistro'
import { assentosDaMesa } from '../hooks/useClube'
import { usePartidas } from '../hooks/usePartidas'
import { usePartidasPausadas } from '../hooks/usePartidasPausadas'
import { useTextoAndamento } from '../hooks/useTextoAndamento'
import FolhaAndamento from '../componentes/FolhaAndamento'
import {
  ANDAMENTO_INICIAL,
  criarPartidaPausada,
  type Andamento,
  type PartidaPausada,
} from '../../logica/partidaPausada'
import {
  apostasLigadas,
  apostasPadrao,
  formatarDinheiro,
  type ConfigApostas,
} from '@/dominios/apostas/logica/apostas'
import '../config-mesa.css'

/** Campo completo: "-" sozinho (ainda digitando) não conta. Negativos entram na soma. */
const pontosValidos = (texto: string) => lerPontos(texto) !== null

/**
 * Partida jogada fora do app: regras, jogadores, pontos, uma e oka. Com `clube`,
 * vem de uma mesa sorteada: os quatro já preenchidos na ordem dos ventos (convidados
 * pelo nome), as regras de clube e a partida ligada ao encontro. A mesa de Sanma do
 * clube tem três lugares e as regras de Sanma dos Ajustes. Com `torneio`, os
 * quatro e as regras vêm travados da mesa do torneio (e os pontos, ao corrigir).
 * No modo Chinês é a mesma tela com a regra MCR (soma zero, sem uma nem oka), e o
 * rascunho fica salvo, para ir somando durante a partida.
 */
export default function RegistrarFinalizada({
  aoVoltar,
  aoRegistrar,
  aoVerSalvas,
  retomar,
  clube,
  torneio,
  mesaMcr,
}: {
  aoVoltar: () => void
  aoRegistrar: (id: string) => void
  /** A lista Partidas em andamento. Sem ela, a tela não salva para continuar. */
  aoVerSalvas?: () => void
  /** Abre com tudo o que foi salvo. */
  retomar?: PartidaPausada
  /** `anotacoes`: WO e penalidades marcados na mesa, por `chaveDaEntrada`. */
  clube?: { mesa: MesaDoSorteio; encontroId: string; anotacoes?: SorteioClube['anotacoes'] }
  /** Mesa sorteada do modo Chinês (torneio ou clube), registrada pelos totais. */
  mesaMcr?: {
    /** Chave do rascunho desta mesa. */
    chave: string
    titulo: string
    inicial: RascunhoRegistro
    /** Nomes de quem joga sem cadastro, por id. */
    nomes: Readonly<Record<string, string>>
    /** Torneio: a soma tem que fechar, e a prévia e o ranking são os dele. */
    torneio?: {
      /** De qual rodada é o tempo mostrado. */
      vinculo: { torneioId: string; rodada: number; mesa: number }
      previa: (registro: RascunhoRegistro) => Partida
      mudancas: (previa: Partida) => MudancaRanking[]
    }
    registrar: (registro: RascunhoRegistro) => string
  }
  torneio?: {
    titulo: string
    config: ConfigMesa
    /** O torneio sorteou os ventos. Falso: os lugares não têm vento. */
    comVentos?: boolean
    jogadorIds: readonly [string, string, string, string]
    /** Nomes dos assentos: convidados do torneio não estão no cadastro. */
    nomes?: readonly string[]
    vinculo: NonNullable<Partida['vinculoTorneio']>
    /** Corrigir: os pontos do resultado que já existe. */
    pontosIniciais?: readonly number[]
    /** Corrigir: quem saiu no meio (W.O.). */
    saidasIniciais?: readonly Cadeira[]
    /** Corrigir: chombo e penalidade do juiz, e quem estava em cada lugar. */
    penalidadesIniciais?: { lista: readonly Penalidade[]; jogadorIds: readonly string[] }
    /** Anotadas na mesa antes do resultado. */
    penalidadesAnotadas?: PenalidadesDigitadas
    atraso?: {
      limite: number
      porMinuto: number
      /** Por jogador, para trocar de lugar sem perder. */
      iniciais: Readonly<Record<string, number>>
      aplicar: (previa: Partida, minutos: Readonly<Record<string, number>>) => Partida
    }
    /** Como o ranking do torneio fica com este resultado. */
    mudancas: (previa: Partida) => MudancaRanking[]
  }
}) {
  const { t, numero, idioma } = useI18n()
  const { jogadores } = useJogadores()
  const { partidas, adicionar } = usePartidas()
  // Aposta começa desligada, como na Nova partida.
  const [apostas, setApostas] = useState<ConfigApostas>(() => apostasPadrao())
  const chines = useModoJogoAtual() === 'mcr'
  const { regrasSanma } = useConfigSanma()
  const sanma = !!clube && !chines && ehMesaSanma(clube.mesa)
  const lugares = sanma ? CADEIRAS_SANMA : CADEIRAS
  const jogadoresNaMesa = lugares.length
  /** Os outros lugares a partir de um, na ordem da mesa (dá a volta). */
  const outrosLugares = (lugar: number, passo: 1 | -1 = 1) =>
    lugares.slice(1).map((volta) => (lugar + passo * volta + jogadoresNaMesa) % jogadoresNaMesa)
  const placaresMcr = usePlacaresMcr()
  const [registro, mudarRegistro, descartarRegistro] = useRegistroMcr(mesaMcr)
  /** Calcular mão do MCR: de quem é a vitória. */
  const [vencedorMao, setVencedorMao] = useState<Cadeira | null>(null)
  const [calculadoraAberta, setCalculadoraAberta] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [regrasAbertas, setRegrasAbertas] = useState(false)
  const resumoRegras = useResumo()
  const textoAndamento = useTextoAndamento()
  const { pausadas, salvar: salvarPausada, descartar: descartarPausada } = usePartidasPausadas()
  // A mesa do clube aberta pelo sorteio também volta como foi salva.
  const [retomada] = useState(
    () =>
      retomar ??
      (clube
        ? pausadas.find(
            ({ encontro }) =>
              encontro?.id === clube.encontroId && encontro.mesa === clube.mesa.numero,
          )
        : undefined),
  )
  const encontro = clube ? { id: clube.encontroId, mesa: clube.mesa.numero } : retomada?.encontro
  const podeSalvar = !!aoVerSalvas && !torneio && !chines && !sanma
  const [andamento, setAndamento] = useState<Andamento>(() => {
    if (!retomada) return ANDAMENTO_INICIAL
    const { rodada, honba, cadeiraDealer, palitos } = retomada
    return { rodada, honba, cadeiraDealer, palitos }
  })
  /** 'salvar' guarda e sai para a lista, 'editar' só corrige a retomada. */
  const [folhaAndamento, setFolhaAndamento] = useState<'salvar' | 'editar' | null>(null)
  /** As regras como foram salvas, até alguém editar. */
  const [configSalva, setConfigSalva] = useState(retomada?.config)
  // Conjunto de regras: o último usado aqui (mesa do clube sempre começa no Clube).
  const [salvas] = useState(() => carregarRegrasRegistro(armazenamentoLocal))
  const [conjunto, setConjunto] = useState<ConjuntoRegistro>(
    retomada?.conjunto ?? (clube ? 'padrao' : salvas.conjunto),
  )
  const [personalizado, setPersonalizado] = useState(salvas.personalizado)
  const configFixa = torneio?.config ?? configSalva
  const regras = configFixa
    ? {
        pontosPartida: configFixa.pontosPartida,
        pontosRetorno: configFixa.pontosRetorno,
        uma: configFixa.uma,
        tobi: configFixa.tobi,
      }
    : conjunto === 'personalizado' && personalizado
      ? personalizado
      : regrasDoPreset(conjunto === 'personalizado' ? 'padrao' : conjunto)
  const { uma, tobi } = regras
  const pontosPartida = sanma ? regrasSanma.pontosIniciais : regras.pontosPartida
  const pontosRetorno = sanma ? regrasSanma.pontosRetorno : regras.pontosRetorno
  const [limpando, setLimpando] = useState(false)
  const baseConjunto = configBaseDoConjunto(conjunto)
  // Tipo de partida: o último usado aqui, senão o do conjunto. No torneio vem da mesa.
  const [tipoPartida, setTipoPartida] = useState<ConfigMesa['tipoPartida']>(
    // Padrão: hanchan.
    retomada?.config.tipoPartida ?? salvas.tipoPartida ?? 'hanchan',
  )
  // Torneio e retomada valem com a regra deles, não com a última usada no registro.
  const [regraSaida, setRegraSaida] = useState<RegraSaida>(
    (configFixa ? configFixa.saida : salvas.saida) ?? REGRA_SAIDA_PADRAO,
  )
  const base = configFixa ?? alterarConfig(baseConjunto, { tipoPartida, tobi })
  const guardar = (
    novo: ConjuntoRegistro,
    valores: RegrasPontuacao | null,
    tipo: ConfigMesa['tipoPartida'],
    saida: RegraSaida,
  ) => {
    setConfigSalva(undefined)
    setRegraSaida(saida)
    setConjunto(novo)
    setPersonalizado(valores)
    setTipoPartida(tipo)
    salvarRegrasRegistro(armazenamentoLocal, {
      conjunto: novo,
      personalizado: valores,
      tipoPartida: tipo,
      saida,
    })
  }
  // Convidados do clube: id gerado na hora e o nome escrito na lista.
  const [mesaClube] = useState(() => (clube ? assentosDaMesa(clube.mesa) : null))
  const convidados = new Map(
    retomada
      ? retomada.assentos.map(({ jogadorId, nome }) => [jogadorId ?? '', nome] as const)
      : mesaClube
      ? mesaClube.ids.map((id, indice) => [id, mesaClube.nomes[indice]] as const)
      : torneio?.nomes
        ? torneio.jogadorIds.map((id, indice) => [id, torneio.nomes?.[indice] ?? ''] as const)
        : Object.entries(mesaMcr?.nomes ?? {}),
  )
  // Clube e torneio já vêm do sorteio com os ventos. Avulsa: a pessoa diz se a lista segue a ordem.
  // Padrão: a lista segue Leste, Sul, Oeste, Norte.
  const [ordemEscolhida, setOrdemEscolhida] = useState(retomada?.ordemDosVentos ?? true)
  const ordemDosVentos = torneio ? torneio.comVentos !== false : !!encontro || ordemEscolhida
  const [assentosRiichi, setAssentosRiichi] = useState<(string | null)[]>(() =>
    retomada
      ? retomada.assentos.map((assento) => assento.jogadorId)
      : torneio
        ? [...torneio.jogadorIds]
        : mesaClube
          ? [...mesaClube.ids]
          : lugares.map(() => null),
  )
  const [pontosRiichi, setPontos] = useState(() =>
    retomada
      ? retomada.assentos.map((assento) => assento.pontos?.toString() ?? '')
      : torneio?.pontosIniciais
        ? torneio.pontosIniciais.map(String)
        : lugares.map(() => ''),
  )
  const assentos = chines ? registro.assentos : assentosRiichi
  const setAssentos = (proximos: (string | null)[]) =>
    chines ? mudarRegistro({ ...registro, assentos: proximos }) : setAssentosRiichi(proximos)
  const pontos = chines
    ? registro.pontos.map((valor) => (valor === null ? '' : String(valor)))
    : pontosRiichi
  /** Clube: o que foi anotado na mesa de quem está no lugar. */
  const anotadoNoClube = (lugar: number) => {
    const assento = clube?.mesa.assentos[lugar]
    return (assento && clube?.anotacoes?.[chaveDaEntrada(assento.jogador)]) ?? {}
  }
  const [saidas, setSaidas] = useState<readonly boolean[]>(() =>
    lugares.map(
      (lugar) =>
        retomada?.assentos[lugar].saiu ??
        (!!torneio?.saidasIniciais?.includes(lugar) || (!sanma && anotadoNoClube(lugar).wo === 'saiu')),
    ),
  )
  const [atrasos, setAtrasos] = useState<Readonly<Record<string, number>>>(() => torneio?.atraso?.iniciais ?? {})
  /** Por jogador, para trocar de lugar sem perder. */
  const [penalidades, setPenalidades] = useState<PenalidadesDigitadas>(() => {
    const iniciais = retomada?.penalidades
      ? { lista: retomada.penalidades, jogadorIds: retomada.assentos.map(({ jogadorId }) => jogadorId) }
      : torneio?.penalidadesIniciais
    if (!iniciais && mesaClube && !retomada)
      return Object.fromEntries(mesaClube.ids.map((id, lugar) => [id, penalidadeDaAnotacao(anotadoNoClube(lugar))]))
    if (!iniciais) return torneio?.penalidadesAnotadas ?? {}
    return digitarPenalidades(iniciais.lista, iniciais.jogadorIds, numero)
  })
  const valorChombo = valorDoChombo(base)
  const listaPenalidades = useMemo(
    () => penalidadesDaMesa(penalidades, assentosRiichi, valorChombo),
    [penalidades, assentosRiichi, valorChombo],
  )
  /** Quanto sai do resultado de quem está no lugar. */
  const multaDe = (lugar: number) =>
    listaPenalidades.reduce((soma, { cadeira, valor }) => soma + (cadeira === lugar ? valor : 0), 0)
  /** Minutos de atraso de quem está no lugar (torneio). */
  const atrasoDe = (lugar: number) => (torneio?.atraso && atrasos[assentos[lugar] ?? '']) || 0
  const [escolhendo, setEscolhendo] = useState<number | null>(null)
  /** Torneio: jogador com a calculadora de pontos aberta. */
  const [calculando, setCalculando] = useState<Cadeira | null>(null)

  const nomeDe = (id: string | null) => {
    const jogador = jogadores.find((item) => item.id === id)
    if (jogador) return nomeExibido(jogador)
    return (id && convidados.get(id)) || null
  }

  // No MCR o que um ganha sai dos outros: a mesa soma zero.
  const totalMesa = chines ? 0 : pontosPartida * jogadoresNaMesa
  const efetivos = pontos
  const pontosCompletos = efetivos.every(pontosValidos)
  const pontosNumeros = pontosCompletos ? efetivos.map((texto) => lerPontos(texto) ?? 0) : undefined
  // A soma fica vermelha enquanto não fecha. No torneio ela tem que fechar, contando os depósitos de riichi que ficaram na mesa.
  const soma = pontos.reduce((total, texto) => total + (lerPontos(texto) ?? 0), 0)
  const fechar = (valor: number, comSaida: boolean) =>
    fechamentoDoRegistro(valor, totalMesa, {
      palitosRestantes: torneio?.config.palitosRestantes ?? 'primeiro',
      comSaida,
      palitosNaMesa: andamento.palitos,
    })
  const cadeirasQueSairam = lugares.filter((lugar) => saidas[lugar])
  const fechamento = fechar(soma, cadeirasQueSairam.length > 0)
  const completo =
    assentos.every(Boolean) &&
    pontosCompletos &&
    (chines || umaValida(uma)) &&
    ((!torneio && !mesaMcr?.torneio) || fechamento.fecha)

  const semAtraso = useMemo(
    () =>
      completo && pontosNumeros && !chines
        ? criarPartidaManual(
            'previa',
            { ...base, saida: regraSaida },
            {
              jogadorIds: assentos as unknown as readonly [string, string, string, string?],
              nomes: assentos.map((id) => nomeDe(id) ?? ''),
              pontos: pontosNumeros as unknown as readonly [number, number, number, number?],
              sanma: sanma ? { regras: regrasSanma } : undefined,
              pontosPartida,
              pontosRetorno,
              uma,
              ordemDosVentos,
              saidas: cadeirasQueSairam,
              penalidades: listaPenalidades,
              // Os sticks salvos só contam se ainda faltam na soma.
              palitos:
                andamento.palitos > 0 && fechamento.depositosNaMesa === andamento.palitos
                  ? andamento.palitos
                  : 0,
            },
            new Date().toISOString(),
          )
        : null,
    // A prévia só depende do que foi digitado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [completo, assentos, efetivos.join(), pontosPartida, pontosRetorno, uma, base, ordemDosVentos, saidas, listaPenalidades, regraSaida, andamento.palitos, regrasSanma],
  )

  const previaMcr =
    chines && completo
      ? (mesaMcr?.torneio?.previa(registro) ??
        partidasDoRankingMcr([placarDoRegistro(registro, 'previa', new Date().toISOString())])[0])
      : null
  const previa = chines
    ? previaMcr
    : semAtraso && torneio?.atraso
      ? torneio.atraso.aplicar(semAtraso, atrasos)
      : semAtraso

  /**
   * Torneio: põe o jogador no lugar e fecha a folha. Se ele já estava na mesa,
   * troca de lugar com quem sai, levando os pontos junto.
   */
  const trocarNoTorneio = (lugar: number, jogadorId: string) => {
    const origem = assentos.indexOf(jogadorId)
    if (chines) {
      mudarRegistro(
        origem >= 0
          ? trocarLugares(registro, lugar as Cadeira, origem as Cadeira)
          : { ...registro, assentos: assentos.map((id, i) => (i === lugar ? jogadorId : id)) },
      )
      setEscolhendo(null)
      return
    }
    const proximos = [...assentos]
    proximos[lugar] = jogadorId
    if (origem >= 0 && origem !== lugar) {
      proximos[origem] = assentos[lugar]
      const pontosTrocados = [...pontos]
      pontosTrocados[lugar] = pontos[origem]
      pontosTrocados[origem] = pontos[lugar]
      setPontos(pontosTrocados)
      // O W.O. anda com a pessoa.
      setSaidas(lugares.map((i) => saidas[i === lugar ? origem : i === origem ? lugar : i]))
    } else if (origem < 0) {
      setSaidas(saidas.map((saiu, i) => i !== lugar && saiu))
    }
    setAssentos(proximos)
    setEscolhendo(null)
  }

  /** A soma da mesa com o que está sendo digitado na folha do lugar. */
  const textoDaSoma = (lugar: number, valor: number | null, saiu: boolean) => {
    const somaAgora = soma - (lerPontos(pontos[lugar]) ?? 0) + (valor ?? 0)
    const { fecha } = fechar(somaAgora, saiu || cadeirasQueSairam.some((outro) => outro !== lugar))
    return (
      <span className={fecha ? undefined : 'cpt-soma--erro'}>
        {t('tournament.points.sum', { sum: numero(somaAgora), total: numero(totalMesa) })}
      </span>
    )
  }
  const resumoSaida = [
    t(regraSaida.ficaEmUltimo ? 'match.leftGame.summaryLast' : 'match.leftGame.summaryPoints'),
    regraSaida.penalidade > 0 ? `−${numero(regraSaida.penalidade)}` : null,
  ]
    .filter(Boolean)
    .join(' · ')
  const nomeDaPrevia = (cadeira: number) => nomeDe(assentos[cadeira]) ?? '—'
  const mudarSaida = (lugar: number, saiu: boolean) =>
    setSaidas((atuais) => atuais.map((atual, indice) => (indice === lugar ? saiu : atual)))
  const mudarPontos = (lugar: number, valor: string) =>
    chines
      ? mudarRegistro(digitarTotal(registro, lugar as Cadeira, lerPontos(valor)))
      : setPontos(pontos.map((atual, indice) => (indice === lugar ? valor : atual)))
  /** Confirmou um lugar: com só um vazio, ele recebe o que falta (sem W.O. na mesa). */
  const confirmarPontos = (lugar: number, valor: string) => {
    if (chines || saidas.some(Boolean)) return mudarPontos(lugar, valor)
    const novos = pontos.map((atual, indice) => (indice === lugar ? valor : atual))
    setPontos(completarQuarto(novos, totalMesa) ?? novos)
  }

  const pausar = (novo: Andamento) => {
    setAndamento(novo)
    salvarPausada(
      criarPartidaPausada({
        ...novo,
        id: retomada?.id ?? gerarId(),
        salvaEm: new Date().toISOString(),
        ordemDosVentos,
        conjunto,
        config: { ...base, pontosPartida, pontosRetorno, uma, saida: regraSaida },
        assentos: lugares.map((lugar) => ({
          jogadorId: assentos[lugar],
          nome: nomeDe(assentos[lugar]) ?? '',
          pontos: lerPontos(pontos[lugar]),
          saiu: saidas[lugar],
        })),
        ...(encontro ? { encontro } : {}),
        ...(listaPenalidades.length ? { penalidades: listaPenalidades } : {}),
      }),
    )
    setFolhaAndamento(null)
    aoVerSalvas?.()
  }

  /** Torneio e mesa sorteada: quem senta vem do sorteio e fica. */
  const lugaresDoSorteio = !!(torneio || encontro || mesaMcr)
  const comMouse = useMediaQuery('(hover: hover) and (pointer: fine)')
  const temAlgo =
    pontos.some(Boolean) ||
    cadeirasQueSairam.length > 0 ||
    Object.values(atrasos).some(Boolean) ||
    Object.values(penalidades).some(({ chombos, juiz }) => chombos > 0 || juiz !== '') ||
    (!lugaresDoSorteio && assentos.some(Boolean))
  const limparMesa = () => {
    const vazios = lugares.map(() => null)
    if (chines) {
      mudarRegistro({
        ...registro,
        assentos: lugaresDoSorteio ? registro.assentos : vazios,
        pontos: vazios,
      })
    } else {
      if (!lugaresDoSorteio) setAssentosRiichi(vazios)
      setPontos(lugares.map(() => ''))
      setSaidas(lugares.map(() => false))
      setAtrasos({})
      setPenalidades({})
      setAndamento(ANDAMENTO_INICIAL)
    }
    setLimpando(false)
  }
  const resumoTobi = t(tobi ? 'tableConfig.negative.summaryEnds' : 'tableConfig.negative.summaryGoesOn')
  const negativado = pontos.some((texto) => (lerPontos(texto) ?? 0) < 0)

  const tirarDoLugar = (jogadorId: string) => {
    setAssentos(assentos.map((id) => (id === jogadorId ? null : id)))
    setSaidas(saidas.map((saiu, lugar) => saiu && assentos[lugar] !== jogadorId))
  }

  const vinculoRodada = torneio?.vinculo ?? mesaMcr?.torneio?.vinculo
  // O tempo da rodada divide a linha com o título: na tela estreita, "R1 · M1" não corta a mesa.
  const telaEstreita = useMediaQuery('(max-width: 379px)')
  const tempoRodada = vinculoRodada && <TempoRodada vinculo={vinculoRodada} />

  return (
    <ContextoLinhaModal.Provider value={tempoRodada}>
      {/* Com a calculadora de mão aberta, a tela some e o título é o dela. */}
      <section
        className="ptd-inicio fin-tela"
        style={calculadoraAberta ? { display: 'none' } : undefined}
      >
        {!calculadoraAberta && (
          <TituloTela
            titulo={
              vinculoRodada && telaEstreita
                ? t('tournament.tables.badgeShort', { round: vinculoRodada.rodada + 1, table: vinculoRodada.mesa + 1 })
                : mesaMcr
                ? mesaMcr.titulo
                : torneio
                ? torneio.titulo
                : encontro
                  ? t('match.table.number', { number: encontro.mesa })
                  : t('match.manual.title')
            }
            aoVoltar={aoVoltar}
            acoes={
              // No topo: a barra de baixo só comporta 3 ícones em 320px.
              podeSalvar && !encontro && !retomada && pausadas.length > 0 ? (
                <button
                  type="button"
                  className="cm-btn-icone fin-topo-salvas"
                  aria-label={t('match.paused.listCount', { count: pausadas.length })}
                  title={t('match.paused.listCount', { count: pausadas.length })}
                  onClick={aoVerSalvas}
                >
                  <i className="fas fa-hourglass-half" aria-hidden="true" />
                  <span className="rkf-contagem" aria-hidden="true">
                    {numero(pausadas.length)}
                  </span>
                </button>
              ) : (
                tempoRodada
              )
            }
          />
        )}
        {vinculoRodada && <AlarmeRodada vinculo={vinculoRodada} />}

        {podeSalvar && retomada && (
          <button
            type="button"
            className="ptd-resumo-regras"
            aria-haspopup="dialog"
            onClick={() => setFolhaAndamento('editar')}
          >
            <span>
              <strong>{textoAndamento(andamento)}</strong>
              <span className="ptd-apoio">
                {t('match.paused.dealerIs', { name: nomeDaPrevia(andamento.cadeiraDealer) })}
              </span>
            </span>
            <i className="fas fa-pen" aria-hidden="true" />
            <span className="sr-only">{t('match.paused.edit')}</span>
          </button>
        )}
        <>
          {/* Dica no topo. Na retomada a rodada ocupa o lugar dela. */}
          {!retomada && (
            <p className="fin-dica">
              <i className="fas fa-hand-pointer" aria-hidden="true" />
              <span>{t(lugaresDoSorteio ? (comMouse ? 'tournament.points.swapHintMouse' : 'tournament.points.swapHint') : 'match.manual.tapHint')}</span>
            </p>
          )}
          <div className={`ptd-assentos trn-mesa-assentos${sanma ? ' ptd-assentos--sanma' : ''}`}>
            {lugares.map((lugar) => {
              const id = assentos[lugar]
              // Avulsa: lugar ainda sem jogador. Tocar escolhe quem senta.
              if (!id) {
                return (
                  <CardAssento
                    key={lugar}
                    cadeira={lugar}
                    marca={ordemDosVentos ? undefined : lugar + 1}
                    principal={t('match.setup.assign')}
                    ocupado={false}
                    rotulo={t('match.manual.choosePlayer', { number: lugar + 1 })}
                    aoTocar={() => setEscolhendo(lugar)}
                  />
                )
              }
              const cadastrado = jogadores.find((item) => item.id === id)
              const nomes = cadastrado
                ? nomesNoRanking(cadastrado)
                : { principal: nomeDe(id) ?? '—', apoio: undefined }
              const valor = lerPontos(pontos[lugar])
              const vento = ordemDosVentos
                ? t(`winds.${['east', 'south', 'west', 'north'][lugar]}`)
                : String(lugar + 1)
              const nomeFalado = nomes.apoio ?? nomes.principal
              const multa = multaDe(lugar)
              const minutos = atrasoDe(lugar)
              const textoMulta = [
                multa > 0 && t('match.result.penalty', { points: numero(multa) }),
                minutos > 0 && t('tournament.wo.lateBy', { minutes: minutos }),
              ]
                .filter(Boolean)
                .join(' · ')
              return (
                <CardAssento
                  key={lugar}
                  cadeira={lugar}
                  marca={ordemDosVentos ? undefined : lugar + 1}
                  principal={nomes.principal}
                  apoio={nomes.apoio}
                  ocupado={valor !== null}
                  rotulo={[
                    valor === null
                      ? t('tournament.points.seatEmpty', { wind: vento, name: nomeFalado })
                      : t(saidas[lugar] ? 'match.leftGame.seat' : 'tournament.points.seatFilled', {
                          wind: vento,
                          name: nomeFalado,
                          points: numero(valor),
                        }),
                    textoMulta,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  destaque={
                    <>
                      {saidas[lugar] ? (
                        <span className="ptd-assento-pontos ptd-assento-pontos--wo">
                          {t('match.leftGame.tag')}
                        </span>
                      ) : (
                        <span
                          className={`ptd-assento-pontos${valor === null ? ' ptd-assento-pontos--vazio' : valor < 0 ? ' fin-negativo' : ''}`}
                        >
                          {valor === null ? t('tournament.points.points') : numero(valor)}
                        </span>
                      )}
                      {/* WO marcado na mesa: ainda faltam os pontos da saída. */}
                      {saidas[lugar] && (
                        <span className="ptd-assento-apoio">
                          {valor === null ? t('match.leftGame.needPoints') : numero(valor)}
                        </span>
                      )}
                      {textoMulta && <span className="ptd-assento-apoio fin-negativo">{textoMulta}</span>}
                    </>
                  }
                  aoTocar={() => setCalculando(lugar)}
                  // Trocar alguém da mesa: toque longo.
                  aoTocarLongo={() => setEscolhendo(lugar)}
                />
              )
            })}
          </div>
        </>

        {/* Só mostra o preset, rente à barra. Quem muda é o ícone de configs dela. */}
        {chines ? (
          <div className="fin-preset">
            <span>
              <strong>{t('placar.mcr.regrasMcr')}</strong>
              <span className="ptd-apoio">{t('placar.mcr.resumoRegras')}</span>
            </span>
          </div>
        ) : sanma ? (
          <div className="fin-preset">
            <span>
              <strong>{t('sanma.sanma')}</strong>
              <span className="ptd-apoio">
                {t('match.setup.rulesSummary', {
                  start: numero(pontosPartida),
                  target: numero(pontosRetorno),
                  uma: regrasSanma.uma.join('/'),
                })}
              </span>
              <span className="ptd-apoio">{t('match.manual.sanmaRules')}</span>
            </span>
          </div>
        ) : torneio ? (
          <div className="fin-preset">
            <span>
              <strong>
                {`${t(base.tipoPartida === 'leste' ? 'tableConfig.gameEast' : 'tableConfig.gameHanchan')} · ${t('match.manual.rulesTitle')}`}
              </strong>
              <span className="ptd-apoio">{resumoRegras(regras)}</span>
              <span className="ptd-apoio">{resumoTobi}</span>
              {cadeirasQueSairam.length > 0 && <span className="ptd-apoio">{resumoSaida}</span>}
            </span>
            <span className="sr-only">{t('tournament.tables.rulesLocked')}</span>
          </div>
        ) : (
          <button
            type="button"
            className="fin-preset fin-preset--botao"
            aria-haspopup="dialog"
            onClick={() => setRegrasAbertas(true)}
          >
            <span>
              <strong>
                {`${t(tipoPartida === 'leste' ? 'tableConfig.gameEast' : 'tableConfig.gameHanchan')} · ${t(`match.manual.rulesets.${conjunto}`)}`}
              </strong>
              <span className="ptd-apoio">{resumoRegras(regras)}</span>
              <span className="ptd-apoio">{resumoTobi}</span>
              {cadeirasQueSairam.length > 0 && <span className="ptd-apoio">{resumoSaida}</span>}
              {!encontro && (
                <span className="ptd-apoio">
                  {`${t('match.manual.windOrder')}: ${t(ordemEscolhida ? 'match.manual.windOrderYes' : 'match.manual.windOrderNo')}`}
                </span>
              )}
              {apostasLigadas(apostas) && (
                <span className="ptd-apoio">
                  {`${t('bets.title')} · ${t('bets.summary', { value: formatarDinheiro(apostas.valorPorUnidade, idioma), points: numero(apostas.pontosPorUnidade) })}`}
                </span>
              )}
            </span>
          </button>
        )}

        {limpando && (
          <ModalConfirmacao
            titulo={t('match.manual.clearTitle')}
            texto={t(lugaresDoSorteio ? 'match.manual.clearHelpSeated' : 'match.manual.clearHelp')}
            rotuloConfirmar={t('match.manual.clear')}
            perigo
            aoFechar={() => setLimpando(false)}
            aoConfirmar={limparMesa}
          />
        )}
        {!torneio && !chines && !sanma && (
          <RegrasPontuacaoRegistro
            conjunto={conjunto}
            regras={regras}
            pontosAtuais={pontosNumeros}
            editando={regrasAbertas}
            setEditando={setRegrasAbertas}
            opcoes={{
              tipoPartida,
              ordemVentos: encontro ? undefined : ordemEscolhida,
              saida: regraSaida,
              apostas,
            }}
            aoSalvar={(novo, editadas, opcoes) => {
              if (opcoes.apostas) setApostas(opcoes.apostas)
              guardar(
                novo,
                novo === 'personalizado' ? editadas : personalizado,
                opcoes.tipoPartida,
                opcoes.saida,
              )
              if (opcoes.ordemVentos !== undefined) setOrdemEscolhida(opcoes.ordemVentos)
            }}
          />
        )}

        {folhaAndamento && (
          <FolhaAndamento
            titulo={t(folhaAndamento === 'salvar' ? 'match.paused.save' : 'match.paused.edit')}
            inicial={andamento}
            nomes={lugares.map(
              (lugar) =>
                nomeDe(assentos[lugar]) ?? t('match.manual.choosePlayer', { number: lugar + 1 }),
            )}
            ordemDosVentos={ordemDosVentos}
            aviso={tobi && negativado ? t('tableConfig.negative.saveWarning') : undefined}
            aoSalvar={(novo) => {
              if (folhaAndamento === 'salvar') return pausar(novo)
              setAndamento(novo)
              setFolhaAndamento(null)
            }}
            aoFechar={() => setFolhaAndamento(null)}
          />
        )}

        {/* O resultado aparece na confirmação, antes de gravar. */}
        <RodapeRegistro
          soma={soma}
          total={totalMesa}
          fechamento={fechamento}
          podeRegistrar={!!previa}
          aoRegistrar={() => setConfirmando(true)}
          salvar={
            podeSalvar
              ? { pode: assentos.some(Boolean), aoTocar: () => setFolhaAndamento('salvar') }
              : undefined
          }
          limpar={{ pode: temAlgo, aoTocar: () => setLimpando(true) }}
          configurar={torneio || chines || sanma ? undefined : () => setRegrasAbertas(true)}
        />

        {confirmando && previa?.resultado && (
          <ConfirmarRegistro
            resultado={previa.resultado}
            penalidades={previa.penalidades}
            nomeDe={nomeDaPrevia}
            semUma={chines}
            comPontos={!!mesaMcr?.torneio}
            aviso={sanma ? t('match.manual.sanmaNoRanking') : undefined}
            apostas={!torneio && !chines && apostasLigadas(apostas) ? apostas : undefined}
            // Torneio: a mesa vale para o ranking do torneio, não para o geral.
            tituloRanking={
              torneio || mesaMcr?.torneio ? 'tournament.positionChange.confirmTitle' : undefined
            }
            mudancas={
              mesaMcr?.torneio
                ? mesaMcr.torneio.mudancas(previa)
                : torneio
                ? torneio.mudancas(previa)
                : mudancaNoRanking(
                    chines ? partidasDoRankingMcr(placaresMcr) : partidas,
                    previa,
                    new Date(),
                    (id) =>
                    jogadores.some((jogador) => jogador.id === id),
                  )
            }
            aoFechar={() => setConfirmando(false)}
            aoConfirmar={() => {
              const id = gerarId()
              if (chines) {
                const registrado = mesaMcr?.registrar(registro) ?? id
                if (!mesaMcr)
                  acoesPlacaresMcr.criar(placarDoRegistro(registro, id, new Date().toISOString()))
                descartarRegistro()
                aoRegistrar(registrado)
                return
              }
              adicionar({
                ...previa,
                id,
                ...(encontro ? { encontro } : {}),
                ...(torneio ? { vinculoTorneio: torneio.vinculo } : {}),
                ...(!torneio && apostasLigadas(apostas) ? { apostas } : {}),
              })
              if (retomada) descartarPausada(retomada.id)
              aoRegistrar(id)
            }}
          />
        )}

        {calculando !== null && (
          <CalculadoraPontosSheet
            cadeira={calculando}
            marca={ordemDosVentos ? undefined : calculando + 1}
            nome={(() => {
              const cadastrado = jogadores.find((item) => item.id === assentos[calculando])
              return cadastrado
                ? nomesNoRanking(cadastrado).principal
                : (nomeDe(assentos[calculando]) ?? '')
            })()}
            // Sem pontos o 0 é só placeholder: o primeiro dígito entra direto.
            inicial={lerPontos(pontos[calculando])}
            baseDaConta={torneio ? pontosPartida : undefined}
            pontosIniciais={chines ? undefined : pontosPartida}
            textoSoma={(valor, saiu) => textoDaSoma(calculando, valor, saiu)}
            // O W.O. do MCR ainda não tem valores definidos.
            // No Sanma o resultado não olha quem saiu.
            saiu={chines || sanma ? undefined : saidas[calculando]}
            sanma={sanma}
            penalidade={
              chines
                ? undefined
                : {
                    digitada: penalidades[assentos[calculando] ?? ''] ?? PENALIDADE_VAZIA,
                    valorChombo,
                    multa: multaDe(calculando),
                    atraso: torneio?.atraso && {
                      minutos: atrasoDe(calculando),
                      limite: torneio.atraso.limite,
                      porMinuto: torneio.atraso.porMinuto,
                    },
                    aoSalvar: (digitada, minutos) => {
                      const id = assentos[calculando]
                      if (!id) return
                      setPenalidades({ ...penalidades, [id]: digitada })
                      if (torneio?.atraso) setAtrasos({ ...atrasos, [id]: minutos })
                    },
                  }
            }
            aoCalcularMao={
              chines
                ? (valor) => {
                    if (valor !== undefined)
                      mudarPontos(calculando, valor === null ? '' : String(valor))
                    setVencedorMao(calculando)
                    setCalculando(null)
                  }
                : undefined
            }
            aoMostrarCalculadora={setCalculadoraAberta}
            aoFechar={() => setCalculando(null)}
            aoNavegar={(passo, valor, saiu) => {
              mudarSaida(calculando, saiu)
              if (valor !== undefined) mudarPontos(calculando, valor === null ? '' : String(valor))
              // Próximo lugar com jogador, na ordem dos ventos (dá a volta na mesa).
              const vizinho = outrosLugares(calculando, passo).find((lugar) => assentos[lugar])
              if (vizinho !== undefined) setCalculando(vizinho as Cadeira)
            }}
            aoConfirmar={(valor, saiu, peloEnter) => {
              mudarSaida(calculando, saiu)
              if (saiu) mudarPontos(calculando, valor === null ? '' : String(valor))
              else confirmarPontos(calculando, valor === null ? '' : String(valor))
              // Enter no teclado físico já abre o próximo lugar ainda sem pontos.
              const proximo = peloEnter
                ? outrosLugares(calculando).find((lugar) => assentos[lugar] && !pontos[lugar])
                : undefined
              setCalculando(proximo === undefined ? null : (proximo as Cadeira))
            }}
          />
        )}

        {vencedorMao !== null && (
          <CalcularMaoRegistro
            vencedor={vencedorMao}
            nomes={lugares.map((lugar) => nomeDe(assentos[lugar]) ?? '—')}
            pontos={registro.pontos.map((valor) => valor ?? 0)}
            aoMostrarCalculadora={setCalculadoraAberta}
            aoSomar={(mao) => {
              mudarRegistro(somarMao(registro, mao))
              // Volta para a calculadora dele, já com o total novo.
              setCalculando(vencedorMao)
              setVencedorMao(null)
            }}
            aoFechar={() => {
              setCalculando(vencedorMao)
              setVencedorMao(null)
            }}
          />
        )}

        {escolhendo !== null && (
          <SeletorJogador
            titulo={
              ordemDosVentos
                ? KANJI_VENTO[ORDEM_VENTOS[escolhendo]]
                : t('match.manual.choosePlayer', { number: escolhendo + 1 })
            }
            idsEscolhidos={assentos.filter((id): id is string => !!id)}
            // Em Escolhidos, cada um mostra o vento onde está (sem ordem dos ventos, só "Já escolhido").
            rotuloEscolhido={(jogadorId) => {
              const lugar = assentos.indexOf(jogadorId)
              return ordemDosVentos
                ? t(`winds.${['east', 'south', 'west', 'north'][lugar]}`)
                : t('players.alreadyChosen')
            }}
            // Tocar em quem já foi escolhido tira a pessoa do lugar, como na Nova partida.
            // No torneio a mesa nunca fica com lugar vazio: os dois trocam de lugar.
            aoDesmarcar={(jogadorId) =>
              torneio || mesaMcr
                ? trocarNoTorneio(escolhendo, jogadorId)
                : tirarDoLugar(jogadorId)
            }
            aoEscolher={(jogador) => {
              if (torneio || mesaMcr) {
                trocarNoTorneio(escolhendo, jogador.id)
                return
              }
              const proximos = assentos.map((atual, i) => (i === escolhendo ? jogador.id : atual))
              setAssentos(proximos)
              mudarSaida(escolhendo, false)
              // Como na Nova partida: a folha segue aberta no próximo jogador vazio
              // e só fecha quando todos estão escolhidos.
              const seguinte = outrosLugares(escolhendo).find((lugar) => proximos[lugar] === null)
              setEscolhendo(seguinte ?? null)
              // Mesa completa: já abre a calculadora no primeiro lugar (o Leste), se
              // ninguém lançou pontos ali ainda.
              if (seguinte === undefined && lerPontos(pontos[0]) === null) setCalculando(0)
            }}
            aoFechar={() => setEscolhendo(null)}
          />
        )}
      </section>
    </ContextoLinhaModal.Provider>
  )
}
