import { useEffect, useState, type ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import QualidadeSorteio from '@/compartilhado/interface/componentes/sorteio/QualidadeSorteio'
import { compararSorteios, type Comparacao } from '@/compartilhado/sorteio/estatistica'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useAgora } from '@/compartilhado/interface/hooks/useAgora'
import RelogioLcd from '../componentes/RelogioLcd'
import { ModalConfirmacao } from '@/dominios/centerpiece/interface/componentes/ModaisPartida'
import { useAviso } from '@/dominios/centerpiece/interface/hooks/useAviso'
import { usePartidasDoTorneio } from '@/dominios/torneio/interface/hooks/usePartidasDoTorneio'
import { CADEIRAS, CHAVE_VENTO, KANJI_VENTO, ORDEM_VENTOS, type Partida } from '@/dominios/centerpiece/logica/partida'
import { penalidadesDaPartida, valorDoChombo } from '@/dominios/centerpiece/logica/penalidades'
import MultasDoAssento from '@/dominios/centerpiece/interface/componentes/MultasDoAssento'
import ModalPenalidades from '@/dominios/centerpiece/interface/componentes/ModalPenalidades'
import { useTextoPenalidades } from '@/dominios/centerpiece/interface/hooks/useTextoPenalidades'
import { anotacaoDe, anotar, penalidadeDaAnotacao } from '../../logica/anotacoes'
import { estatisticaDoTorneio } from '../../logica/estatisticaGrade'
import { deveLembrarBackup, type ModoExportacao } from '../../logica/exportacao'
import { ACRESCIMO_SEGUNDOS } from '../../logica/configuracao'
import { proximaRodada, rodadaFechada } from '../../logica/formatos'
import { ehMesaFinal } from '../../logica/formatos/eliminatorio'
import {
  maoAtual,
  podeSortearRodada,
  relogioDaMesa,
  relogioDaRodada,
  reiniciarSorteio,
  sortearDeNovo,
  statusNaTela,
  textoDaRodada,
  trocarMesa,
  trocarRodada,
} from '../../logica/mesas'
import {
  acabou,
  acrescentar,
  estaRodando,
  formatarRelogio,
  iniciar,
  pausar,
  segundosRestantes,
} from '../../logica/relogio'
import { abortarTorneio, podeEncerrar, sorteiaVentos, partidaDaMesa, progressoDaRodada, rodadaAtual, totalDeRodadas } from '../../logica/torneio'
import type { MesaTorneio, Relogio, RodadaTorneio, Torneio } from '../../logica/tipos'
import FolhaExportar from '../componentes/FolhaExportar'
import FolhaCompartilhar from '../componentes/FolhaCompartilhar'
import { nomeDeArquivo } from '@/compartilhado/relatorio/relatorio'
import { movimentoReduzido } from '@/compartilhado/preferencias/movimentoReduzido'
import BotaoFecharAviso from '@/compartilhado/interface/componentes/BotaoFecharAviso'
import { agendarFimDoAviso } from '@/compartilhado/preferencias/tempoDosAvisos'
import { relatorioDaRodada } from '../../logica/relatorios'
import { useTorneios } from '../hooks/useTorneios'
import '@/dominios/centerpiece/interface/clube.css'
import '../torneio.css'
import { useNomeNoTorneio } from '../hooks/useNomeNoTorneio'
import { historicoDaTemporada } from '../../logica/temporada'
import { regrasWoDe } from '../../logica/wo'
import FolhaAusencia from '../componentes/FolhaAusencia'
import { useEnviarRelatorio } from '../hooks/useEnviarRelatorio'
import { useCompartilharResultado } from '../hooks/useCompartilharResultado'

export interface AcoesMesa {
  /** Registrar partida finalizada com a mesa travada; `corrigir` traz a partida a substituir. */
  aoLancarResultado: (rodada: RodadaTorneio, mesa: MesaTorneio, corrigir?: Partida) => void
}

const DURACAO_COMPARACAO_MS = 5000

/** Identifica o sorteio atual: cada rodada sorteada ganha o próprio `geradaEm`. */
const assinaturaDoSorteio = (rodadas: readonly RodadaTorneio[]) =>
  rodadas.map((rodada) => `${rodada.numero}:${rodada.geradaEm}`).join()

/**
 * Mesas sorteadas do torneio: abas por rodada, timer geral, um card por mesa com
 * os quatro ventos, o status ao vivo e o registro do resultado.
 */
export default function PaginaMesasTorneio({
  torneio,
  aoVoltar,
  aoLancarResultado,
  rodape,
  aoAbrirRanking,
  aoAbrirEstatisticas,
}: {
  torneio: Torneio
  aoVoltar: () => void
  rodape?: ReactNode
  aoAbrirRanking: () => void
  aoAbrirEstatisticas: () => void
} & AcoesMesa) {
  const { t, idioma, numero } = useI18n()
  const textoPenalidades = useTextoPenalidades()
  const { salvar, definirLista, finalizar, marcarTransferido, torneios } = useTorneios()
  const { partidas, descartarDoTorneio, adicionar, descartar } = usePartidasDoTorneio()
  /** Número da mesa com a folha de ausência aberta. */
  const [mesaAusencia, setMesaAusencia] = useState<number | null>(null)
  /** Id de quem está com as penalidades abertas. */
  const [penalizando, setPenalizando] = useState<string | null>(null)
  const nomeDoTorneio = useNomeNoTorneio()
  const { aviso, mostrar, fechar: fecharAviso } = useAviso()
  const emJogo = rodadaAtual(torneio, partidas)
  const [abaRodada, setAbaRodada] = useState(emJogo?.numero ?? 1)
  const rodada = torneio.rodadas.find((item) => item.numero === abaRodada) ?? emJogo
  const [refazendo, setRefazendo] = useState(false)
  /** Só em memória: o sorteio de antes do Sortear de novo. */
  const [anterior, setAnterior] = useState<{ rodadas: RodadaTorneio[]; substituidoPor: string } | null>(null)
  const [comparacao, setComparacao] = useState<Comparacao | null>(null)
  const [abortando, setAbortando] = useState(false)
  const [exportando, setExportando] = useState<ModoExportacao | null>(null)
  const [menu, setMenu] = useState(false)
  const [compartilhando, setCompartilhando] = useState(false)
  const [compartilhandoResultado, setCompartilhandoResultado] = useState(false)
  const { classificacao } = useCompartilharResultado(torneio)
  const [reiniciando, setReiniciando] = useState(false)
  const [encerrando, setEncerrando] = useState(false)
  /** Rodada cujo lembrete de backup já foi dispensado. */
  const [lembreteDispensado, setLembreteDispensado] = useState<number>()

  const algumRodando =
    !!rodada &&
    (estaRodando(relogioDaRodada(torneio, rodada)) ||
      rodada.mesas.some((mesa) => {
        const relogio = relogioDaMesa(torneio, mesa)
        return !!relogio && estaRodando(relogio)
      }))
  const agora = useAgora(algumRodando)

  useEffect(() => {
    if (!comparacao) return
    const espera = agendarFimDoAviso(() => setComparacao(null), DURACAO_COMPARACAO_MS)
    return () => window.clearTimeout(espera)
  }, [comparacao])

  // Rodada nova gerada: a aba acompanha.
  useEffect(() => {
    if (emJogo) setAbaRodada(emJogo.numero)
  }, [emJogo?.numero]) // eslint-disable-line react-hooks/exhaustive-deps

  // Rodada atual fechada: rola até Gerar a rodada (ou Encerrar), que em notebook
  // ficava abaixo da dobra.
  const ultimaFechada =
    !!rodada && rodada.numero === torneio.rodadas.length && rodadaFechada(torneio, partidas)
  useEffect(() => {
    if (!ultimaFechada) return
    const semAnimacao = movimentoReduzido()
    document
      .querySelector('.trn-proxima')
      ?.scrollIntoView({ block: 'nearest', behavior: semAnimacao ? 'auto' : 'smooth' })
  }, [ultimaFechada])

  // Os mesmos Texto e Imagem do ícone Compartilhar, chamados direto do menu.
  const envio = useEnviarRelatorio({
    relatorio: () => relatorio(),
    nomeArquivo: rodada
      ? nomeDeArquivo(torneio.nome, t('tournament.tables.round', { round: rodada.numero }))
      : '',
    aoAvisar: mostrar,
    aoFechar: () => setMenu(false),
  })

  if (!rodada) return null

  const nomeDe = (id: string) => nomeDoTorneio(torneio, id)
  const total = totalDeRodadas(torneio.formato)
  const titulo = total
    ? t('tournament.tables.roundOf', { round: rodada.numero, total })
    : t('tournament.tables.round', { round: rodada.numero })
  const dataHora = new Intl.DateTimeFormat(idioma, { dateStyle: 'short', timeStyle: 'short' }).format(
    new Date(rodada.geradaEm),
  )
  const somenteLeitura = !!torneio.transferidoEm || torneio.status === 'finalizado'

  const salvarRelogioRodada = (relogio: Relogio) =>
    salvar(trocarRodada(torneio, rodada.numero, (atual) => ({ ...atual, relogio })))
  const salvarRelogioMesa = (mesa: MesaTorneio, relogio: Relogio) =>
    salvar(trocarMesa(torneio, rodada.numero, mesa.numero, (atual) => ({ ...atual, relogio })))

  const relogioGeral = relogioDaRodada(torneio, rodada)
  /** Ventos na mesa: o card mostra só os quatro nomes. */
  const comVentos = sorteiaVentos(torneio)

  /** Mesas e resultados desta rodada, para o Compartilhar. */
  const relatorio = () =>
    relatorioDaRodada(torneio, rodada, partidas, {
      titulo: torneio.nome,
      subtitulo: `${titulo} · ${t(`tournament.formatsShort.${torneio.formato.tipo}`)}`,
      pontosDaMesa: (valor) => numero(valor),
      mesa: (numeroMesa) => t('match.table.number', { number: numeroMesa }),
      mesaFinal: t('tournament.tables.finalTable'),
      status: (status) => t(`tournament.tables.status.${status}`),
      wo: t('tournament.wo.tag'),
      saiu: t('match.leftGame.tag'),
      multa: (valor) => t('match.result.penalty', { points: numero(valor) }),
      atraso: (minutos) => t('tournament.wo.minutesShort', { minutes: minutos }),
      vento: (vento) => t(CHAVE_VENTO[vento]),
      nome: nomeDe,
      ventos: comVentos,
      colocacao: (colocacao) => t('tournament.tables.place', { place: colocacao }),
      pontos: (final) =>
        `${final > 0 ? '+' : ''}${new Intl.NumberFormat(idioma, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(final)}`,
    })

  const fechada = rodadaFechada(torneio, partidas) && rodada.numero === torneio.rodadas.length
  // Brasileirão: os encontros anteriores desempatam o sorteio a favor de quem se enfrentou menos.
  const temporada = () => historicoDaTemporada(torneio, torneios, partidas)
  const proxima =
    fechada && !somenteLeitura ? proximaRodada(torneio, partidas, new Date().toISOString(), undefined, temporada()) : null

  const regrasWo = regrasWoDe(torneio)
  const valorChombo = valorDoChombo(torneio.config)
  // No Chinês as penalidades não existem.
  const podeAnotar = !somenteLeitura && torneio.jogo !== 'mcr'
  const ausentesMarcados = (mesa: MesaTorneio) =>
    regrasWo ? CADEIRAS.filter((cadeira) => anotacaoDe(rodada, mesa.assentos[cadeira]).wo === 'faltou') : []
  const mesaDaAusencia = rodada.mesas.find((mesa) => mesa.numero === mesaAusencia)
  const estatistica = estatisticaDoTorneio(torneio, rodada.numero)
  const podeRefazer = podeSortearRodada(torneio, partidas, rodada.numero)
  const podeVoltarSorteio =
    !!anterior && podeRefazer && anterior.substituidoPor === assinaturaDoSorteio(torneio.rodadas)
  const voltarSorteio = () => {
    if (!anterior) return
    salvar({ ...torneio, rodadas: anterior.rodadas })
    setAnterior(null)
    setComparacao(null)
  }

  return (
    <section className="ptd-inicio clb-resultado trn-mesas">
      <TituloTela
        titulo={titulo}
        aoVoltar={aoVoltar}
        acoes={
          <span className="clb-acoes-titulo trn-acoes-rodada">
            {podeEncerrar(torneio) && (
              <button
                type="button"
                className="cm-btn-icone trn-acao-no-menu"
                aria-label={t('tournament.ranking.finish')}
                title={t('tournament.ranking.finish')}
                aria-haspopup="dialog"
                onClick={() => setEncerrando(true)}
              >
                <i className="fas fa-flag-checkered" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              className="cm-btn-icone"
              aria-label={t('tournament.ranking.title')}
              title={t('tournament.ranking.title')}
              onClick={aoAbrirRanking}
            >
              <i className="fas fa-ranking-star" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cm-btn-icone trn-acao-no-menu"
              aria-label={t('tournament.share.title')}
              title={t('tournament.share.title')}
              aria-haspopup="dialog"
              onClick={() => setCompartilhando(true)}
            >
              <i className="fas fa-share-nodes" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cm-btn-icone"
              aria-label={t('tournament.tables.more')}
              title={t('tournament.tables.more')}
              onClick={() => setMenu(true)}
            >
              <i className="fas fa-ellipsis-vertical" aria-hidden="true" />
            </button>
          </span>
        }
      />

      {/* Faixa de título, como o cabeçalho de uma tabela: separa o nome do relógio. */}
      <p className="ptd-faixa-titulo">
        <i className="fas fa-trophy" aria-hidden="true" />
        <span>
          {torneio.nome} · <time dateTime={rodada.geradaEm}>{dataHora}</time>
        </span>
        <small>{t(`tournament.formatsShort.${torneio.formato.tipo}`)}</small>
        <small>{torneio.status === 'finalizado' ? t('match.club.meetingDone') : t('match.types.inProgressTag')}</small>
      </p>

      {/* Transferido: o aviso em cima e, embaixo, um botão de verdade para desfazer. */}
      {torneio.transferidoEm && (
        <div className="cfg-aviso trn-aviso-transferido" role="status">
          <p>
            <i className="fas fa-lock" aria-hidden="true" />{' '}
            {t('tournament.tables.transferred', {
              date: new Intl.DateTimeFormat(idioma, { dateStyle: 'short', timeStyle: 'short' }).format(
                new Date(torneio.transferidoEm),
              ),
            })}
          </p>
          <button
            type="button"
            className="btn-contorno"
            aria-label={t('tournament.tables.undoTransfer')}
            onClick={() => marcarTransferido(torneio.id, null)}
          >
            <i className="fas fa-rotate-left" aria-hidden="true" /> {t('tournament.tables.undoShort')}
          </button>
        </div>
      )}

      {torneio.rodadas.length > 1 && (
        <div className="trn-abas-rodadas" role="tablist" aria-label={t('tournament.tables.rounds')}>
          {torneio.rodadas.map((item) => {
            const { finalizadas, total: mesas } = progressoDaRodada(partidas, torneio, item)
            return (
              <button
                key={item.numero}
                type="button"
                role="tab"
                aria-selected={item.numero === rodada.numero}
                className={item.numero === rodada.numero ? 'ativo' : ''}
                onClick={() => setAbaRodada(item.numero)}
              >
                {t('tournament.tables.roundTab', { round: item.numero, done: finalizadas, total: mesas })}
              </button>
            )
          })}
        </div>
      )}

      {torneio.status !== 'finalizado' && (
        <div className="trn-timer-geral">
          <RelogioLcd
            key={rodada.numero}
            rodada={rodada.numero}
            relogio={relogioGeral}
            agora={agora}
            somenteLeitura={somenteLeitura}
            aoSalvar={salvarRelogioRodada}
          />
        </div>
      )}

      {estatistica && (
        <QualidadeSorteio
          key={`${rodada.numero}-${rodada.geradaEm}`}
          estatistica={estatistica}
          nomeDe={nomeDe}
          antesDeJogar={
            !somenteLeitura &&
            rodada.mesas.every((mesa) => !partidaDaMesa(partidas, torneio.id, rodada.numero, mesa.numero))
          }
          sortear={
            podeRefazer
              ? {
                  rotulo: t('tournament.gridStats.redrawLabel', { round: rodada.numero }),
                  aoTocar: () => setRefazendo(true),
                }
              : undefined
          }
          voltar={
            podeVoltarSorteio ? { rotulo: t('tournament.gridStats.undoLabel'), aoTocar: voltarSorteio } : undefined
          }
        />
      )}
      {/* A temporada, antes das mesas. */}
      {rodape}

      <ul className="clb-mesas">
        {rodada.mesas.map((mesa) => {
          const partida = partidaDaMesa(partidas, torneio.id, rodada.numero, mesa.numero)
          const status = statusNaTela(torneio, rodada, mesa, partida)
          const rotulo = t('match.table.number', { number: mesa.numero })
          const relogio = relogioDaMesa(torneio, mesa)
          const final = ehMesaFinal(torneio, rodada)
          // Com alguém marcado como ausente, a mesa não joga: o botão dela confirma o WO.
          const confirmaWo = !partida && ausentesMarcados(mesa).length > 0
          const rotuloBotao = t(
            status === 'finalizada'
              ? 'tournament.tables.fix'
              : confirmaWo
                ? 'tournament.wo.confirm'
                : 'match.club.registerResult',
          )
          const resultadoDe = (cadeira: number) => partida?.resultado?.find((linha) => linha.cadeira === cadeira)
          return (
            <li
              key={mesa.numero}
              className={`clb-mesa trn-mesa trn-mesa--${status}${final ? ' trn-mesa--final' : ''}`}
            >
              <div className="trn-mesa-topo">
                <h3 className="clb-mesa-titulo">
                  {final && <i className="fas fa-crown" aria-hidden="true" />} {final ? t('tournament.tables.finalTable') : rotulo}
                </h3>
                <span className={`trn-status trn-status--${partida?.wo ? 'wo' : status}`}>
                  {partida?.wo
                    ? t('tournament.wo.tag')
                    : status === 'em_andamento' && partida
                      ? `${t('tournament.tables.status.em_andamento')} · ${maoAtual(partida)}`
                      : partida?.saidas?.length
                        ? t('match.leftGame.withTag')
                        : t(`tournament.tables.status.${status}`)}
                </span>
              </div>

              <ul className="clb-mesa-assentos" aria-label={rotulo}>
                {mesa.assentos.map((jogadorId, indice) => {
                  // Sanma: a cadeira vazia (北) não aparece.
                  if (jogadorId === '') return null
                  const vento = ORDEM_VENTOS[indice]
                  const linha = resultadoDe(indice)
                  const anotacao = partida ? {} : anotacaoDe(rodada, jogadorId)
                  const comWo = !!anotacao.wo || !!linha?.saiu || !!partida?.wo?.ausentes.includes(indice as 0 | 1 | 2 | 3)
                  return (
                    <li key={vento} className={`clb-assento${comVentos ? '' : ' trn-sem-vento'}${comWo ? ' trn-assento--wo' : ''}`}>
                      {comVentos && (
                        <>
                          <span className={`clb-assento-kanji trn-kanji trn-kanji--${vento}`} aria-hidden="true">
                            {KANJI_VENTO[vento]}
                          </span>
                          <span className="clb-assento-vento">{t(CHAVE_VENTO[vento])}</span>
                          <span className="sr-only">: </span>
                        </>
                      )}
                      <strong className="clb-assento-nome">{nomeDe(jogadorId)}</strong>
                      {podeAnotar && !partida && (
                        <MultasDoAssento
                          nome={nomeDe(jogadorId)}
                          anotacao={anotacao}
                          valorChombo={valorChombo}
                          porMinuto={regrasWo?.porMinuto}
                          comWo={!!regrasWo}
                          aoTocar={() => setPenalizando(jogadorId)}
                        />
                      )}
                      {status === 'em_andamento' && partida && (
                        <span className="trn-assento-pontos">{numero(partida.placar.pontos[indice as 0 | 1 | 2 | 3])}</span>
                      )}
                      {linha && (
                        <span className="trn-assento-pontos trn-assento-bruto">
                          {partida?.wo ? (
                            t(partida.wo.ausentes.includes(linha.cadeira) ? 'tournament.wo.missed' : 'tournament.wo.attended')
                          ) : (
                            <>
                              <span className="sr-only">{t('tournament.points.points')}: </span>
                              {linha.saiu && `${t('match.leftGame.tag')} `}
                              {numero(linha.pontosBrutos)}
                            </>
                          )}
                        </span>
                      )}
                      {linha && (
                        <span className={`trn-assento-pontos ${linha.final >= 0 ? 'trn-positivo' : 'trn-negativo'}`}>
                          {!partida?.wo && (
                            <>
                              <span className="trn-colocacao">{t('tournament.tables.place', { place: linha.colocacao })}</span>{' '}
                            </>
                          )}
                          {linha.final > 0 ? '+' : ''}
                          {new Intl.NumberFormat(idioma, { maximumFractionDigits: 1 }).format(linha.final)}
                          {linha.multa > 0 && (
                            <small className="trn-atraso">
                              {[
                                t('match.result.penalty', { points: numero(linha.multa) }),
                                textoPenalidades(partida && penalidadesDaPartida(partida), linha.cadeira),
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </small>
                          )}
                          {!!linha.atraso && (
                            <small className="trn-atraso">{t('tournament.wo.lateBy', { minutes: linha.atraso })}</small>
                          )}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>

              {relogio && status !== 'finalizada' && (
                <div className="trn-timer-mesa">
                  <i className="fas fa-clock" aria-hidden="true" />
                  <span role="timer" className={acabou(relogio, agora) ? 'trn-erro' : undefined}>
                    {formatarRelogio(segundosRestantes(relogio, agora))}
                  </span>
                  <button
                    type="button"
                    className="cm-btn-icone"
                    disabled={somenteLeitura}
                    aria-label={t(estaRodando(relogio) ? 'tournament.tables.pauseTable' : 'tournament.tables.startTable', { table: mesa.numero })}
                    onClick={() =>
                      salvarRelogioMesa(mesa, estaRodando(relogio) ? pausar(relogio, Date.now()) : iniciar(relogio, Date.now()))
                    }
                  >
                    <i className={`fas ${estaRodando(relogio) ? 'fa-pause' : 'fa-play'}`} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn-contorno trn-mais-5"
                    disabled={somenteLeitura}
                    aria-label={t('tournament.tables.addTimeTable', { table: mesa.numero })}
                    onClick={() => salvarRelogioMesa(mesa, acrescentar(relogio, ACRESCIMO_SEGUNDOS))}
                  >
                    +5 min
                  </button>
                </div>
              )}

              {!somenteLeitura && (
                <div className="trn-mesa-acoes">
                <button
                  type="button"
                  className="btn-contorno clb-mesa-botao"
                  aria-label={`${rotuloBotao}, ${rotulo}`}
                  aria-haspopup={confirmaWo ? 'dialog' : undefined}
                  // O adm lança o resultado final. Mesa já registrada: a correção substitui a partida.
                  onClick={() => (partida?.wo || confirmaWo ? setMesaAusencia(mesa.numero) : aoLancarResultado(rodada, mesa, partida))}
                >
                  <i
                    className={`fas ${status === 'finalizada' ? 'fa-pen' : confirmaWo ? 'fa-user-slash' : 'fa-clipboard-check'}`}
                    aria-hidden="true"
                  />{' '}
                  {rotuloBotao}
                </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {proxima && (
        <button
          type="button"
          className="btn-primario ptd-btn-largo trn-proxima"
          onClick={() => salvar({ ...torneio, rodadas: [...torneio.rodadas, proxima] })}
        >
          <i className="fas fa-forward" aria-hidden="true" />{' '}
          {proxima.fase && proxima.fase !== rodada.fase
            ? t('tournament.tables.nextPhase', { round: proxima.numero })
            : t('tournament.tables.nextRound', { round: proxima.numero })}
        </button>
      )}

      {fechada && !proxima && torneio.status === 'em_andamento' && !somenteLeitura && (
        <button type="button" className="btn-primario ptd-btn-largo trn-proxima" onClick={aoAbrirRanking}>
          <i className="fas fa-flag-checkered" aria-hidden="true" /> {t('tournament.tables.toFinish')}
        </button>
      )}

      {/* Lembrete de backup ao fechar a rodada: um botão logo abaixo de Gerar rodada. */}
      {deveLembrarBackup(torneio, fechada, lembreteDispensado) && (
        <button
          type="button"
          className="btn-contorno ptd-btn-largo trn-backup"
          aria-description={t('tournament.tables.backupReminder')}
          onClick={() => {
            setLembreteDispensado(torneio.rodadas.length)
            setExportando('copia')
          }}
        >
          <i className="fas fa-floppy-disk" aria-hidden="true" /> {t('tournament.tables.backupAction')}
        </button>
      )}

      {comparacao && podeVoltarSorteio && (
        <p className="ptd-aviso qds-comparacao" role="status">
          {t(`tournament.gridStats.${comparacao}`)}
          <button type="button" aria-label={t('tournament.gridStats.undoLabel')} onClick={voltarSorteio}>
            {t('tournament.gridStats.undo')}
          </button>
          <BotaoFecharAviso aoFechar={() => setComparacao(null)} />
        </p>
      )}

      {aviso && (
        <p className="ptd-aviso" role="status">
          {aviso}
          <BotaoFecharAviso aoFechar={fecharAviso} />
        </p>
      )}

      {menu && (
        <Modal titulo={torneio.nome} aoFechar={() => setMenu(false)} rotuloFechar={t('actions.close')} tamanho="pequena">
          <h3 id="trn-menu-metricas" className="trn-menu-titulo">
            {t('tournament.tables.menuMetrics')}
          </h3>
          <ul className="trn-menu trn-menu-grupo" aria-labelledby="trn-menu-metricas">
          <li>
            <button
              type="button"
              onClick={() => {
                setMenu(false)
                aoAbrirEstatisticas()
              }}
            >
              <i className="fas fa-chart-simple" aria-hidden="true" />
              <span>{t('stats.tournamentTitle')}</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setMenu(false)
                setCompartilhandoResultado(true)
              }}
            >
              <i className="fas fa-share-nodes" aria-hidden="true" />
              <span>{t('tournament.share.result')}</span>
            </button>
          </li>
          </ul>
          <h3 id="trn-menu-enviar" className="trn-menu-titulo">
            {t('tournament.tables.menuShare')}
          </h3>
          <ul className="trn-menu trn-menu-grupo" aria-labelledby="trn-menu-enviar">
            <li>
              <button type="button" disabled={envio.gerando} onClick={envio.texto}>
                <i className="fas fa-align-left" aria-hidden="true" />
                <span>{t('tournament.tables.menuText')}</span>
              </button>
            </li>
            <li>
              <button type="button" disabled={envio.gerando} onClick={envio.imagem}>
                <i className="fas fa-image" aria-hidden="true" />
                <span>{t('tournament.tables.menuImage')}</span>
              </button>
            </li>
          </ul>
          {/* As mesmas duas opções da folha de exportar, que já abre na escolhida. */}
          <h3 id="trn-menu-exportar" className="trn-menu-titulo">
            {t('tournament.export.button')}
          </h3>
          <ul className="trn-menu trn-menu-grupo" aria-labelledby="trn-menu-exportar">
            {([
              ['copia', 'fa-copy', 'tournament.export.menuCopy'],
              ['transferencia', 'fa-right-left', 'tournament.export.menuTransfer'],
            ] as const).map(([modo, icone, rotulo]) => (
              <li key={modo}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => {
                    setMenu(false)
                    setExportando(modo)
                  }}
                >
                  <i className={`fas ${icone}`} aria-hidden="true" />
                  <span>{t(rotulo)}</span>
                </button>
              </li>
            ))}
          </ul>
          {(podeEncerrar(torneio) || podeRefazer || (torneio.status === 'em_andamento' && !somenteLeitura)) && (
          <>
          <h3 id="trn-menu-acoes" className="trn-menu-titulo">
            {t('tournament.tables.menuActions')}
          </h3>
          <ul className="trn-menu trn-menu-grupo" aria-labelledby="trn-menu-acoes">
          {podeEncerrar(torneio) && (
            <li>
              <button type="button" onClick={() => {
                setMenu(false)
                setEncerrando(true)
              }}>
                <i className="fas fa-flag-checkered" aria-hidden="true" />
                <span>{t('tournament.ranking.finish')}</span>
              </button>
            </li>
          )}
          {podeRefazer && (
            <li>
              <button
                type="button"
                onClick={() => {
                  setMenu(false)
                  setRefazendo(true)
                }}
              >
                <i className="fas fa-rotate" aria-hidden="true" />
                <span>{t('tournament.tables.redraw')}</span>
              </button>
            </li>
          )}
          {torneio.status === 'em_andamento' && !somenteLeitura && (
            <li>
              <button
                type="button"
                onClick={() => {
                  setMenu(false)
                  setReiniciando(true)
                }}
              >
                <i className="fas fa-shuffle" aria-hidden="true" />
                <span>{t('tournament.tables.restart')}</span>
              </button>
            </li>
          )}
          {torneio.status === 'em_andamento' && !somenteLeitura && (
            <li>
              <button
                type="button"
                className="trn-menu--perigo"
                onClick={() => {
                  setMenu(false)
                  setAbortando(true)
                }}
              >
                <i className="fas fa-ban" aria-hidden="true" />
                <span>{t('tournament.tables.abort')}</span>
              </button>
            </li>
          )}
          </ul>
          </>
          )}
        </Modal>
      )}

      {penalizando && (
        <ModalPenalidades
          titulo={`${t(regrasWo ? 'match.penalties.withWo' : 'match.penalties.title')} · ${nomeDe(penalizando)}`}
          inicial={penalidadeDaAnotacao(anotacaoDe(rodada, penalizando))}
          wo={regrasWo ? (anotacaoDe(rodada, penalizando).wo ?? 'nao') : undefined}
          podeFaltar
          valorChombo={valorChombo}
          atraso={
            regrasWo
              ? {
                  minutos: anotacaoDe(rodada, penalizando).atraso ?? 0,
                  limite: regrasWo.toleranciaMinutos,
                  porMinuto: regrasWo.porMinuto,
                }
              : undefined
          }
          aoSalvar={(digitada, wo, minutos) => {
            const marcaWo = wo === 'nao' ? undefined : wo
            salvar(
              trocarRodada(torneio, rodada.numero, (atual) =>
                anotar(atual, penalizando, { ...digitada, atraso: minutos, wo: marcaWo }),
              ),
            )
            setPenalizando(null)
          }}
          aoFechar={() => setPenalizando(null)}
        />
      )}

      {regrasWo && mesaDaAusencia && (
        <FolhaAusencia
          key={mesaDaAusencia.numero}
          torneio={torneio}
          rodada={rodada}
          mesa={mesaDaAusencia}
          partida={partidaDaMesa(partidas, torneio.id, rodada.numero, mesaDaAusencia.numero)}
          partidas={partidas}
          marcados={ausentesMarcados(mesaDaAusencia)}
          regras={regrasWo}
          nome={nomeDe}
          aoAplicar={({ remover, adicionar: novas, torneio: remontado }) => {
            remover.forEach(descartar)
            novas.forEach(adicionar)
            if (remontado) {
              salvar(remontado)
              mostrar(t('tournament.wo.rebuilt'))
            }
          }}
          aoFechar={() => setMesaAusencia(null)}
        />
      )}

      {encerrando && (
        <ModalConfirmacao
          titulo={t('tournament.ranking.finishTitle')}
          texto={t('tournament.ranking.finishHelp')}
          rotuloConfirmar={t('tournament.ranking.finish')}
          aoFechar={() => setEncerrando(false)}
          aoConfirmar={() => {
            finalizar(torneio.id)
            setEncerrando(false)
            // Encerrado, vai para a classificação final em vez da lista vazia.
            aoAbrirRanking()
          }}
        />
      )}

      {reiniciando && (
        <ModalConfirmacao
          titulo={t('tournament.tables.restartTitle')}
          texto={t('tournament.tables.restartHelp')}
          rotuloConfirmar={t('tournament.tables.restart')}
          aoFechar={() => setReiniciando(false)}
          aoConfirmar={() => {
            descartarDoTorneio(torneio.id)
            salvar(reiniciarSorteio(torneio, new Date().toISOString(), temporada()))
            setAbaRodada(1)
            setReiniciando(false)
          }}
        />
      )}

      {/* Compartilhar: a rodada em texto ou imagem, e Exportar ou transferir o torneio. */}
      {compartilhando && (
        <FolhaCompartilhar
          relatorio={relatorio}
          nomeArquivo={nomeDeArquivo(torneio.nome, t('tournament.tables.round', { round: rodada.numero }))}
          aoAvisar={mostrar}
          aoFechar={() => setCompartilhando(false)}
          mesasSoNomes={{
            titulo: torneio.nome,
            completo: !comVentos,
            texto: () =>
              textoDaRodada(rodada, {
                titulo: `*${torneio.nome}*\n_${titulo}_`,
                mesa: (numeroMesa) =>
                  ehMesaFinal(torneio, rodada)
                    ? t('tournament.tables.finalTable')
                    : t('match.table.number', { number: numeroMesa }),
                vento: (vento) => t(CHAVE_VENTO[vento]),
                nome: nomeDe,
                ventos: false,
              }),
          }}
          extras={[
            {
              icone: 'fa-file-export',
              rotulo: t('tournament.export.button'),
              ajuda: t('tournament.share.transferHelp'),
              aoTocar: () => {
                setCompartilhando(false)
                setExportando('copia')
              },
            },
          ]}
        />
      )}

      {compartilhandoResultado && (
        <FolhaCompartilhar
          relatorio={() => classificacao()}
          nomeArquivo={nomeDeArquivo(torneio.nome, t('tournament.ranking.title'))}
          aoAvisar={mostrar}
          aoFechar={() => setCompartilhandoResultado(false)}
        />
      )}

      {exportando && (
        <FolhaExportar torneio={torneio} modoInicial={exportando} aoFechar={() => setExportando(null)} />
      )}

      {abortando && (
        <ModalConfirmacao
          titulo={t('tournament.tables.abortTitle')}
          texto={t('tournament.tables.abortHelp')}
          rotuloConfirmar={t('tournament.tables.abort')}
          aoFechar={() => setAbortando(false)}
          aoConfirmar={() => {
            // A lista volta com os mesmos jogadores, prontos para editar e sortear de novo.
            definirLista(torneio.jogadorIds.map(nomeDe).join('\n'))
            descartarDoTorneio(torneio.id)
            salvar(abortarTorneio(torneio, new Date().toISOString()))
            setAbortando(false)
          }}
        />
      )}

      {refazendo && (
        <ModalConfirmacao
          titulo={t('tournament.tables.redrawTitle')}
          texto={t('tournament.tables.redrawHelp')}
          rotuloConfirmar={t('tournament.tables.redraw')}
          aoFechar={() => setRefazendo(false)}
          aoConfirmar={() => {
            const refeito = sortearDeNovo(torneio, partidas, new Date().toISOString(), temporada())
            const nova = estatisticaDoTorneio(refeito, rodada.numero)
            setAnterior({ rodadas: torneio.rodadas, substituidoPor: assinaturaDoSorteio(refeito.rodadas) })
            if (nova && estatistica) setComparacao(compararSorteios(nova, estatistica))
            salvar(refeito)
            setRefazendo(false)
          }}
        />
      )}
    </section>
  )
}
