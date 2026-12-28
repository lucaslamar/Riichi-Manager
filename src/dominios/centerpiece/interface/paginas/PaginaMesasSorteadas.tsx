import '@/dominios/torneio/interface/torneio.css'
import { useState } from 'react'
import { compartilharTexto } from '@/compartilhado/adaptadores/compartilhar'
import { salvarArquivo } from '@/compartilhado/adaptadores/arquivo'
import { nomeApp } from '@/compartilhado/marca/nome-app'
import { usePreferencias } from '@/compartilhado/preferencias/PreferenciasProvider'
import { imagemDaTabela } from '@/compartilhado/relatorio/imagemRelatorio'
import { nomeDeArquivo } from '@/compartilhado/relatorio/relatorio'
import { tabelaEmTexto, type GrupoDaTabela } from '@/compartilhado/sorteio/tabelaMesas'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import QualidadeSorteio from '@/compartilhado/interface/componentes/sorteio/QualidadeSorteio'
import FolhaFormatoMesas from '@/compartilhado/interface/componentes/sorteio/FolhaFormatoMesas'
import type { FormatoTextoMesas } from '@/compartilhado/interface/componentes/sorteio/formatoTextoMesas'
import { ehMesaSanma, RELOGIO_ZERADO, situacaoDoDia, type MesaDoSorteio } from '../../logica/encontroClube'
import { useAgora } from '@/compartilhado/interface/hooks/useAgora'
import RelogioLcd from '@/dominios/torneio/interface/componentes/RelogioLcd'
import { estaRodando } from '@/dominios/torneio/logica/relogio'
import {
  acrescentarNomes,
  chaveDaEntrada,
  entradasDaLista,
  gruposDaTabela,
  textoDasMesas,
  tirarDaLista,
  type EntradaLista,
} from '../../logica/listaClube'
import { configDoPreset } from '../../logica/configMesa'
import { valorDoChombo } from '../../logica/penalidades'
import { anotacaoDe, penalidadeDaAnotacao } from '@/dominios/torneio/logica/anotacoes'
import ModalPenalidades from '../componentes/ModalPenalidades'
import MultasDoAssento from '../componentes/MultasDoAssento'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import { CHAVE_VENTO, KANJI_VENTO, type Vento } from '../../logica/partida'
import { ModalConfirmacao } from '../componentes/ModaisPartida'
import { useAviso } from '../hooks/useAviso'
import { useConfigClube, useRegrasDoSorteio } from '../hooks/useConfigClube'
import FolhaCadastrados from '../componentes/FolhaCadastrados'
import NomeDoAssento from '../componentes/NomeDoAssento'
import PainelFicamDeFora from '../componentes/PainelFicamDeFora'
import { useClube } from '../hooks/useClube'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { usePlacaresMcr } from '@/dominios/placar-mcr/interface/usePlacaresMcr'
import BotaoFecharAviso from '@/compartilhado/interface/componentes/BotaoFecharAviso'
import { usePartidas } from '../hooks/usePartidas'

/** O registro da mesa do clube começa nas regras do Clube. */
const VALOR_CHOMBO = valorDoChombo(configDoPreset('padrao'))

/**
 * Resultado do sorteio: um card por mesa, com os ventos já definidos. As partidas
 * são jogadas na mesa física; aqui o organizador só registra o resultado de cada uma.
 */
export default function PaginaMesasSorteadas({
  aoVoltar,
  aoRegistrarMesa,
}: {
  aoVoltar: () => void
  /** Abre o registro de partida finalizada com quem está nesta mesa. */
  aoRegistrarMesa: (mesa: MesaDoSorteio) => void
}) {
  const { t, idioma } = useI18n()
  const {
    lista,
    sorteio,
    encontros,
    sortearDeNovo,
    abortarEncontro,
    comecarDoZero,
    salvarRelogio,
    adicionarNaEspera,
    formarMesaDaEspera,
    tirarDaEspera,
    anotar,
  } = useClube()
  const { jogadores } = useJogadores()
  const { qrNasImagens } = usePreferencias()
  const relogio = sorteio?.relogio ?? RELOGIO_ZERADO
  const { config } = useConfigClube()
  const agora = useAgora(config.cronometro && estaRodando(relogio))
  const [adicionando, setAdicionando] = useState(false)
  const [menu, setMenu] = useState(false)
  const [escolhendoFormato, setEscolhendoFormato] = useState(false)
  const [zerando, setZerando] = useState(false)
  const [abortandoEncontro, setAbortandoEncontro] = useState(false)
  const { partidas: partidasRiichi } = usePartidas()
  // MCR: as mesas são placares, registradas quando a partida termina.
  const chines = useModoJogoAtual() === 'mcr'
  const placaresMcr = usePlacaresMcr()
  const partidas = chines
    ? placaresMcr.filter((placar) => placar.finalizadoEm !== null)
    : partidasRiichi
  const { aviso, mostrar, fechar: fecharAviso } = useAviso()
  const [refazendo, setRefazendo] = useState(false)
  /** Quem está saindo da espera, até confirmar. */
  const [saindo, setSaindo] = useState<EntradaLista | null>(null)
  const [penalizando, setPenalizando] = useState<{ entrada: EntradaLista; sanma: boolean } | null>(null)
  const regras = useRegrasDoSorteio()

  if (!sorteio) {
    return (
      <section className="ptd-inicio">
        <TituloTela titulo={t('match.club.resultTitle')} aoVoltar={aoVoltar} />
        <p className="ptd-vazio">{t('match.club.noDraw')}</p>
      </section>
    )
  }

  const dataHora = new Intl.DateTimeFormat(idioma, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(sorteio.encontro.criadoEm))
  const data = new Intl.DateTimeFormat(idioma, { dateStyle: 'short' }).format(
    new Date(sorteio.encontro.criadoEm),
  )

  const semVentos = !!sorteio.encontro.semVentos
  const rotuloDaMesa = (mesa: MesaDoSorteio) => {
    const rotulo = t('match.table.number', { number: mesa.numero })
    return ehMesaSanma(mesa) ? t('match.club.sanmaTable', { table: rotulo }) : rotulo
  }
  const entradaPorChave = new Map(sorteio.encontro.jogadores.map((entrada) => [chaveDaEntrada(entrada), entrada]))
  const deFora = (sorteio.encontro.ficaramDeFora ?? []).flatMap((chave) => {
    const entrada = entradaPorChave.get(chave)
    return entrada ? [entrada] : []
  })
  const nomesDeFora = deFora.map((entrada) => entrada.nome)

  /** A mesa conta como registrada enquanto a partida dela existir no histórico. */
  const registrada = (mesa: MesaDoSorteio) =>
    !!mesa.partidaId && partidas.some((partida) => partida.id === mesa.partidaId)

  const jogadas: readonly { encontro?: { id: string } }[] = chines ? placaresMcr : partidasRiichi
  const dia = situacaoDoDia(sorteio, encontros, jogadas, new Date())
  const nomes = new Map(sorteio.encontro.jogadores.map((entrada) => [chaveDaEntrada(entrada), entrada.nome]))
  const pessoas = sorteio.encontro.jogadores.length
  const dica = dia.proxima > 1 ? t('match.clubDay.newDrawHint', { n: dia.proxima }) : undefined

  /** Quem chegou entra na espera e na lista de presença. Nome que já está no encontro só avisa. */
  const chegaram = (nomesNovos: string[]) => {
    setAdicionando(false)
    const entradas = entradasDaLista(nomesNovos.join('\n'), jogadores).filter(
      (entrada) => !entradaPorChave.has(chaveDaEntrada(entrada)),
    )
    if (entradas.length === 0) {
      mostrar(t('match.club.alreadyInList'))
      return
    }
    const novos = entradas.map((entrada) => entrada.nome)
    adicionarNaEspera(entradas, acrescentarNomes(lista, novos, jogadores).texto)
  }

  const compartilharImagem = async (grupos: GrupoDaTabela[]) => {
    const nomeDoApp = nomeApp(chines ? 'mcr' : 'riichi')
    try {
      const blob = await imagemDaTabela(
        {
          titulo: t('match.club.resultTitle'),
          subtitulo: `${t('match.club.meeting')} · ${data}`,
          chamada: t('match.club.shareFormat.imageCta', { app: nomeDoApp }),
          grupos,
        },
        { nomeDoApp, comQr: qrNasImagens },
      )
      const resultado = await salvarArquivo(`${nomeDeArquivo(t('match.club.resultTitle'), data)}.png`, blob, 'image/png')
      if (resultado === 'baixado') mostrar(t('tournament.share.imageSaved'))
      if (resultado === 'falhou') mostrar(t('tournament.share.imageError'))
    } catch {
      mostrar(t('tournament.share.imageError'))
    }
  }

  const compartilhar = async (formato: FormatoTextoMesas) => {
    setEscolhendoFormato(false)
    const rotulos = new Map(sorteio.mesas.map((sorteada) => [sorteada.numero, rotuloDaMesa(sorteada)]))
    const titulo = t('match.club.shareTitle', { date: data })
    const comVentos = formato !== 'nomes' && !semVentos
    const partes = {
      mesa: (numero: number) => rotulos.get(numero)!,
      vento: comVentos ? (vento: Vento) => t(CHAVE_VENTO[vento]) : undefined,
      foraDaRodada: { rotulo: t('match.club.sitOutTitle', { count: deFora.length }), linhas: nomesDeFora },
    }
    if (formato === 'imagem') {
      await compartilharImagem(gruposDaTabela(sorteio.mesas, partes))
      return
    }
    const texto =
      formato === 'tabela'
        ? tabelaEmTexto(titulo, gruposDaTabela(sorteio.mesas, partes))
        : textoDasMesas(sorteio.mesas, { titulo, ...partes })
    const resultado = await compartilharTexto(texto, t('match.club.resultTitle'))
    if (resultado === 'copiado') mostrar(t('match.club.copied'))
    if (resultado === 'falhou') mostrar(t('match.club.shareFailed'))
  }

  return (
    <section className="ptd-inicio clb-resultado">
      <TituloTela
        titulo={t('match.club.resultTitle')}
        aoVoltar={aoVoltar}
        acoes={
          <span className="clb-acoes-titulo trn-acoes-rodada">
            <button
              type="button"
              className="cm-btn-icone"
              aria-label={t('match.club.redraw')}
              title={dica ?? t('match.club.redraw')}
              aria-description={dica}
              onClick={() => setRefazendo(true)}
            >
              <i className="fas fa-rotate" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cm-btn-icone"
              aria-label={t('match.club.share')}
              title={t('match.club.share')}
              aria-haspopup="dialog"
              onClick={() => setEscolhendoFormato(true)}
            >
              <i className="fas fa-share-nodes" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cm-btn-icone"
              aria-label={t('match.clubDay.more')}
              title={t('match.clubDay.more')}
              aria-haspopup="dialog"
              onClick={() => setMenu(true)}
            >
              <i className="fas fa-ellipsis-vertical" aria-hidden="true" />
            </button>
          </span>
        }
      />

      {/* Selo como o do torneio em jogo: o encontro, a data e se ainda falta registrar mesa. */}
      <p className="ptd-faixa-titulo">
        <i className="fas fa-people-group" aria-hidden="true" />
        <span>
          {t('match.club.meeting')} · <time dateTime={sorteio.encontro.criadoEm}>{dataHora}</time>
        </span>
        <small>
          {sorteio.mesas.every(registrada)
            ? t('match.club.meetingDone')
            : t('match.types.inProgressTag')}
        </small>
      </p>

      {/* Cronômetro da rodada (opção do clube): o visor do torneio, contando quanto as mesas já duram. */}
      {config.cronometro && (
        <div className="trn-timer-geral">
          <RelogioLcd
            rodada={dia.numero}
            relogio={relogio}
            agora={agora}
            somenteLeitura={false}
            aoSalvar={salvarRelogio}
            crescente
          />
        </div>
      )}

      {/* Quem fica de fora vem antes das mesas: é a primeira coisa que o grupo pergunta. */}
      <PainelFicamDeFora
        key={`fora-${sorteio.encontro.id}`}
        entradas={deFora}
        podeFormarMesa={deFora.length >= 4}
        aoAdicionar={() => setAdicionando(true)}
        aoTirar={setSaindo}
        aoFormarMesa={() => {
          formarMesaDaEspera()
          mostrar(t('match.club.tableFormed', { number: Math.max(...sorteio.mesas.map((mesa) => mesa.numero)) + 1 }))
        }}
      />

      {dia.estatistica && (
        <QualidadeSorteio
          key={sorteio.encontro.id}
          estatistica={dia.estatistica}
          nomeDe={(chave) => nomes.get(chave) ?? '?'}
          antesDeJogar={jogadas.every((jogada) => jogada.encontro?.id !== sorteio.encontro.id)}
          rotulo={t('match.clubDay.roundOfDay', { n: dia.numero })}
          dica={pessoas === 8 || pessoas === 12 ? t(`tournament.idealRounds.short${pessoas}`) : undefined}
        />
      )}

      <ul className="clb-mesas">
        {sorteio.mesas.map((mesa) => {
          const rotulo = rotuloDaMesa(mesa)
          const feita = registrada(mesa)
          const saidas = feita ? partidasRiichi.find((partida) => partida.id === mesa.partidaId)?.saidas : undefined
          return (
            <li key={mesa.numero} className="clb-mesa">
              <h3 className="clb-mesa-titulo">{rotulo}</h3>
              <ul className="clb-mesa-assentos" aria-label={rotulo}>
                {mesa.assentos.map(({ vento, jogador }, indice) => {
                  const anotacao = feita || chines ? {} : anotacaoDe(sorteio, chaveDaEntrada(jogador))
                  const comWo = !!anotacao.wo || !!saidas?.some((cadeira) => cadeira === indice)
                  return (
                  <li
                    key={vento}
                    className={`clb-assento${semVentos ? ' clb-assento--sem-vento' : ''}${comWo ? ' trn-assento--wo' : ''}`}
                  >
                    {!semVentos && (
                      <>
                        <span className="clb-assento-kanji" aria-hidden="true">
                          {KANJI_VENTO[vento]}
                        </span>
                        <span className="clb-assento-vento">{t(CHAVE_VENTO[vento])}</span>
                        <span className="sr-only">: </span>
                      </>
                    )}
                    <NomeDoAssento entrada={jogador} />
                    {!feita && !chines && (
                      <MultasDoAssento
                        nome={jogador.nome}
                        anotacao={anotacao}
                        valorChombo={VALOR_CHOMBO}
                        comWo={!ehMesaSanma(mesa)}
                        aoTocar={() => setPenalizando({ entrada: jogador, sanma: ehMesaSanma(mesa) })}
                      />
                    )}
                  </li>
                  )
                })}
              </ul>
              {feita ? (
                <p className="clb-mesa-feita" role="status">
                  <i className="fas fa-circle-check" aria-hidden="true" />{' '}
                  {t('match.club.tableRegistered')}
                </p>
              ) : (
                <button
                  type="button"
                  className="btn-contorno clb-mesa-botao"
                  aria-label={`${t('match.club.registerResult')}, ${rotulo}`}
                  onClick={() => aoRegistrarMesa(mesa)}
                >
                  <i className="fas fa-clipboard-check" aria-hidden="true" />{' '}
                  {t('match.club.registerResult')}
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {aviso && (
        <p className="ptd-aviso" role="status">
          {aviso}
          <BotaoFecharAviso aoFechar={fecharAviso} />
        </p>
      )}

      {penalizando && (
        <ModalPenalidades
          titulo={`${t(penalizando.sanma ? 'match.penalties.title' : 'match.penalties.withWo')} · ${penalizando.entrada.nome}`}
          inicial={penalidadeDaAnotacao(anotacaoDe(sorteio, chaveDaEntrada(penalizando.entrada)))}
          wo={penalizando.sanma ? undefined : (anotacaoDe(sorteio, chaveDaEntrada(penalizando.entrada)).wo ?? 'nao')}
          valorChombo={VALOR_CHOMBO}
          aoSalvar={(digitada, wo) => {
            anotar(chaveDaEntrada(penalizando.entrada), { ...digitada, wo: wo === 'nao' ? undefined : wo })
            setPenalizando(null)
          }}
          aoFechar={() => setPenalizando(null)}
        />
      )}

      {saindo && (
        <ModalConfirmacao
          titulo={t('match.club.sitOutRemoveTitle', { name: saindo.nome })}
          texto={t('match.club.sitOutRemoveHelp')}
          rotuloConfirmar={t('match.club.sitOutRemoveConfirm')}
          perigo
          aoFechar={() => setSaindo(null)}
          aoConfirmar={() => {
            const chave = chaveDaEntrada(saindo)
            tirarDaEspera(chave, tirarDaLista(lista, chave, jogadores))
            setSaindo(null)
          }}
        />
      )}

      {adicionando && (
        <FolhaCadastrados
          idsNaLista={new Set(sorteio.encontro.jogadores.flatMap(({ jogadorId }) => jogadorId ?? []))}
          aoFechar={() => setAdicionando(false)}
          aoAdicionar={chegaram}
        />
      )}

      {escolhendoFormato && (
        <FolhaFormatoMesas
          formatos={semVentos ? ['nomes', 'imagem', 'tabela'] : ['ventos', 'nomes', 'imagem', 'tabela']}
          aoEscolher={compartilhar}
          aoFechar={() => setEscolhendoFormato(false)}
        />
      )}

      {menu && (
        <Modal
          titulo={t('match.club.meeting')}
          aoFechar={() => setMenu(false)}
          rotuloFechar={t('actions.close')}
          tamanho="pequena"
        >
          <ul className="trn-menu">
            <li>
              <button
                type="button"
                onClick={() => {
                  setMenu(false)
                  setZerando(true)
                }}
              >
                <i className="fas fa-arrow-rotate-left" aria-hidden="true" />
                <span>{t('match.clubDay.resetDay')}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="trn-menu--perigo"
                onClick={() => {
                  setMenu(false)
                  setAbortandoEncontro(true)
                }}
              >
                <i className="fas fa-ban" aria-hidden="true" />
                <span>{t('match.club.abortMeeting')}</span>
              </button>
            </li>
          </ul>
        </Modal>
      )}

      {zerando && (
        <ModalConfirmacao
          titulo={t('match.clubDay.resetDayTitle')}
          texto={t('match.clubDay.resetDayHelp')}
          rotuloConfirmar={t('match.clubDay.resetDay')}
          aoFechar={() => setZerando(false)}
          aoConfirmar={() => {
            comecarDoZero()
            setZerando(false)
            mostrar(t('match.clubDay.resetDone'))
          }}
        />
      )}

      {abortandoEncontro && (
        <ModalConfirmacao
          titulo={t('match.club.abortMeetingTitle')}
          texto={t('match.club.abortMeetingHelp')}
          rotuloConfirmar={t('match.club.abortMeeting')}
          perigo
          aoFechar={() => setAbortandoEncontro(false)}
          aoConfirmar={() => {
            setAbortandoEncontro(false)
            abortarEncontro()
            aoVoltar()
          }}
        />
      )}

      {refazendo && (
        <ModalConfirmacao
          titulo={t('match.club.redrawTitle')}
          texto={[t('match.club.redrawHelp'), ...(dica ? [`${dica}.`] : [])].join(' ')}
          rotuloConfirmar={t('match.club.redraw')}
          aoFechar={() => setRefazendo(false)}
          aoConfirmar={() => {
            sortearDeNovo(sorteio.encontro.id, regras)
            setRefazendo(false)
          }}
        />
      )}
    </section>
  )
}
