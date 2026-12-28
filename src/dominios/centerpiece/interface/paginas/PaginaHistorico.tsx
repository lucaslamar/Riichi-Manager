import { useMemo, useState } from 'react'
import { compartilharTexto } from '@/compartilhado/adaptadores/compartilhar'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useTorneios } from '@/dominios/torneio/interface/hooks/useTorneios'
import HistoricoTorneios, {
  FORMATOS_TORNEIO,
} from '@/dominios/torneio/interface/componentes/HistoricoTorneios'
import type { Torneio } from '@/dominios/torneio/logica/tipos'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import type { Cadeira, Partida } from '../../logica/partida'
import { partidasDoHistorico } from '../../logica/ranking'
import { cadeirasDaPartida } from '../../logica/partida'
import { penalidadesDaPartida } from '../../logica/penalidades'
import { filtrarHistorico, type FiltroTipoMesa } from '../../logica/tipoDaMesa'
import EstadoVazio from '../componentes/EstadoVazio'
import FiltroTipo from '../componentes/FiltroTipo'
import BuscaFiltrosLista from '../componentes/BuscaFiltrosLista'
import {
  FILTROS_LISTA_PADRAO,
  filtrarLista,
  type FiltrosLista,
} from '../../logica/filtrosAndamento'
import CardMesa from '../componentes/CardMesa'
import ListaResultado from '../componentes/ListaResultado'
import { AcoesAcerto } from '../componentes/AcertoContas'
import FolhaApostas from '../componentes/FolhaApostas'
import { apostasLigadas, apostasPadrao } from '@/dominios/apostas/logica/apostas'
import BotaoFecharAviso from '@/compartilhado/interface/componentes/BotaoFecharAviso'
import { ListaMaos, ModalConfirmacao } from '../componentes/ModaisPartida'
import { useAviso } from '../hooks/useAviso'
import ModalHistoricoAcoes from '../componentes/ModalHistoricoAcoes'
import { historicoDe } from '../../logica/historicoAcoes'
import { usePartidas } from '../hooks/usePartidas'
import { nomeDoAssento } from '../nomeDoAssento'
import { textoDaPartida } from '../textoPartida'

/**
 * Partidas finalizadas. No tipo Torneios, a lista vira a dos torneios
 * finalizados (e temporadas), com a mesma busca e os mesmos filtros.
 */
export default function PaginaHistorico({
  aoVoltar,
  aoAbrirTorneio,
  aoAbrirTemporada,
  aoRegistrarPartida,
}: {
  aoVoltar: () => void
  aoAbrirTorneio: (torneio: Torneio) => void
  aoAbrirTemporada: (temporadaId: string) => void
  aoRegistrarPartida: () => void
}) {
  const { t, idioma, numero } = useI18n()
  const { partidas, descartar, atualizar } = usePartidas()
  const { jogadores } = useJogadores()
  const { aviso, mostrar, fechar: fecharAviso } = useAviso()
  const [abertaId, setAbertaId] = useState<string | null>(null)
  const [paraExcluir, setParaExcluir] = useState<string | null>(null)
  const [acoesAbertas, setAcoesAbertas] = useState(false)
  const [apostasAbertas, setApostasAbertas] = useState(false)
  const [tipo, setTipo] = useState<FiltroTipoMesa>('todas')
  const [busca, setBusca] = useState('')
  const [filtrosLista, setFiltrosLista] = useState<FiltrosLista>(FILTROS_LISTA_PADRAO)
  const { torneios } = useTorneios()

  // Quem saiu do cadastro aparece com o nome guardado na partida.
  const nomeNa = (partida: Partida) => (cadeira: Cadeira) =>
    nomeDoAssento(jogadores, partida.assentos[cadeira], (nome) =>
      t('players.deletedName', { name: nome }),
    )
  /** Onde a busca procura: os jogadores e, nas de torneio, o nome do torneio. */
  const nomesParaBusca = (partida: Partida) => [
    ...cadeirasDaPartida(partida).map(nomeNa(partida)),
    ...cadeirasDaPartida(partida).flatMap((cadeira) => {
      const jogador = jogadores.find((item) => item.id === partida.assentos[cadeira].jogadorId)
      return jogador ? [jogador.nome, jogador.apelido ?? ''] : []
    }),
    torneios.find((torneio) => torneio.id === partida.vinculoTorneio?.torneioId)?.nome ?? '',
  ]

  const historico = useMemo(() => partidasDoHistorico(partidas), [partidas])
  const porBusca = filtrarHistorico(historico, { tipo, busca }, nomesParaBusca)
  const aberta = historico.find((partida) => partida.id === abertaId)
  const data = (iso: string | undefined) =>
    iso
      ? new Intl.DateTimeFormat(idioma, { dateStyle: 'short', timeStyle: 'short' }).format(
          new Date(iso),
        )
      : ''
  /** No título, ao lado dos ícones: o ano só aparece quando não é o atual. */
  const dataCurta = (iso: string | undefined) => {
    if (!iso) return ''
    const dia = new Date(iso)
    return new Intl.DateTimeFormat(idioma, {
      day: '2-digit',
      month: '2-digit',
      ...(dia.getFullYear() === new Date().getFullYear() ? {} : { year: '2-digit' }),
      hour: '2-digit',
      minute: '2-digit',
    }).format(dia)
  }
  /** Torneio com rodada e mesa, mesa do encontro do clube, ou o tipo da avulsa. */
  const tituloDa = (partida: Partida) => {
    const vinculo = partida.vinculoTorneio
    if (vinculo) {
      const nome = torneios.find((torneio) => torneio.id === vinculo.torneioId)?.nome
      return nome ?? t('match.types.torneio')
    }
    if (partida.encontro)
      return `${t('match.club.meeting')} · ${t('match.table.number', { number: partida.encontro.mesa })}`
    return t(
      partida.config.tipoPartida === 'leste' ? 'tableConfig.gameEast' : 'tableConfig.gameHanchan',
    )
  }

  // Período e ordem da folha de filtros, por cima da busca e do tipo.
  const filtrado = filtrarLista(
    porBusca.map((partida) => ({
      partida,
      data: partida.finalizadaEm ?? partida.criadaEm,
      nome: tituloDa(partida),
      textos: [],
    })),
    '',
    filtrosLista,
    new Date(),
    idioma,
  ).map((item) => item.partida)

  /** Rodada e mesa do torneio, na linha da data. */
  const apoioDa = (partida: Partida) => {
    const vinculo = partida.vinculoTorneio
    return vinculo
      ? t('match.types.roundTable', { round: vinculo.rodada + 1, table: vinculo.mesa + 1 })
      : undefined
  }

  const compartilhar = async (partida: Partida) => {
    const cabecalho = [tituloDa(partida), apoioDa(partida), data(partida.finalizadaEm)]
      .filter(Boolean)
      .join(' · ')
    const resultado = await compartilharTexto(
      textoDaPartida(partida, cabecalho, nomeNa(partida), t, numero),
    )
    if (resultado === 'copiado') mostrar(t('match.club.copied'))
    if (resultado === 'falhou') mostrar(t('match.club.shareFailed'))
  }

  if (aberta) {
    return (
      <section className="ptd-inicio ptd-detalhe-historico">
        <TituloTela
          titulo={dataCurta(aberta.finalizadaEm)}
          aoVoltar={() => setAbertaId(null)}
          acoes={
            <span className="clb-acoes-titulo ptd-acoes-detalhe">
              <button
                type="button"
                className="botao-voltar-tela botao-acao-tela"
                aria-label={t(apostasLigadas(aberta.apostas) ? 'bets.edit' : 'bets.add')}
                title={t(apostasLigadas(aberta.apostas) ? 'bets.edit' : 'bets.add')}
                aria-haspopup="dialog"
                onClick={() => setApostasAbertas(true)}
              >
                <i
                  className={`fas ${apostasLigadas(aberta.apostas) ? 'fa-pen' : 'fa-coins'}`}
                  aria-hidden="true"
                />
              </button>
              {/* O histórico de ações fica salvo com a partida. */}
              {!aberta.registradaManual && (
                <button
                  type="button"
                  className="botao-voltar-tela botao-acao-tela"
                  aria-label={t('match.history.title')}
                  title={t('match.history.title')}
                  aria-haspopup="dialog"
                  onClick={() => setAcoesAbertas(true)}
                >
                  <i className="fas fa-clock-rotate-left" aria-hidden="true" />
                </button>
              )}
              {apostasLigadas(aberta.apostas) && (
                <AcoesAcerto
                  linhas={aberta.resultado ?? []}
                  apostas={aberta.apostas}
                  nomeDe={nomeNa(aberta)}
                />
              )}
            </span>
          }
        />
        <ListaResultado
          linhas={aberta.resultado ?? []}
          nomeDe={nomeNa(aberta)}
          penalidades={penalidadesDaPartida(aberta)}
          apostas={apostasLigadas(aberta.apostas) ? aberta.apostas : undefined}
        />
        <h3 className="ptd-rotulo">{t('match.hands.title')}</h3>
        {aberta.registradaManual ? (
          <p className="ptd-vazio">{t('match.manual.noHands')}</p>
        ) : (
          <ListaMaos partida={aberta} nomeDe={nomeNa(aberta)} />
        )}
        {apostasAbertas && (
          <FolhaApostas
            inicial={aberta.apostas ?? { ...apostasPadrao(), ativa: true }}
            aoFechar={() => setApostasAbertas(false)}
            aoSalvar={(apostas) => {
              // Só a aposta muda: pontos, resultado e ranking da partida ficam como estão.
              atualizar(aberta.id, (partida) => {
                const proxima: Partida = { ...partida, apostas }
                if (!apostas.ativa) delete proxima.apostas
                return proxima
              })
              setApostasAbertas(false)
            }}
          />
        )}
        {acoesAbertas && (
          <ModalHistoricoAcoes
            historico={historicoDe(aberta)}
            nomeDe={nomeNa(aberta)}
            aoFechar={() => setAcoesAbertas(false)}
          />
        )}
      </section>
    )
  }

  return (
    <section className="ptd-inicio cm-pagina">
      <TituloTela titulo={t('match.home.history')} aoVoltar={aoVoltar} />
      {/* Busca, filtros e o registrar acompanham a rolagem, como no Ranking. */}
      <div className="ptd-filtro-historico rkf-topo">
        <BuscaFiltrosLista
          busca={busca}
          aoBuscar={setBusca}
          filtros={filtrosLista}
          aoFiltrar={setFiltrosLista}
          aoRegistrarPartida={aoRegistrarPartida}
          placeholder={t(tipo === 'torneio' ? 'tournament.history.search' : 'match.history.search')}
          // Formato só faz sentido na lista de torneios.
          formatos={
            tipo === 'torneio'
              ? [
                  { valor: 'todos', rotulo: t('tournament.history.allFormats') },
                  ...FORMATOS_TORNEIO.map((formato) => ({
                    valor: formato,
                    rotulo: t(`tournament.formats.${formato}`),
                  })),
                ]
              : undefined
          }
        />
        <FiltroTipo
          valor={tipo}
          aoMudar={(novo) => {
            setTipo(novo)
            // O formato é só dos torneios: fora deles, volta para todos.
            if (novo !== 'torneio') setFiltrosLista((atuais) => ({ ...atuais, formato: 'todos' }))
          }}
        />
      </div>
      {tipo === 'torneio' ? (
        <HistoricoTorneios
          aoAbrir={aoAbrirTorneio}
          aoAbrirTemporada={aoAbrirTemporada}
          busca={busca}
          filtrosLista={filtrosLista}
        />
      ) : historico.length === 0 ? (
        <EstadoVazio
          texto={t('match.history.none')}
          rotuloAcao={t('match.manual.title')}
          aoAgir={aoRegistrarPartida}
        />
      ) : (
        <>
          {filtrado.length === 0 && <p className="ptd-vazio">{t('match.history.noMatch')}</p>}
          <ul className="cm-lista ptd-lista-historico">
            {filtrado.map((partida) => (
              <li key={partida.id}>
                <CardMesa
                  partida={partida}
                  modo="historico"
                  titulo={tituloDa(partida)}
                  apoio={apoioDa(partida)}
                  nomeDe={nomeNa(partida)}
                  aoAbrir={() => setAbertaId(partida.id)}
                  aoCompartilhar={() => void compartilhar(partida)}
                  aoExcluir={() => setParaExcluir(partida.id)}
                />
              </li>
            ))}
          </ul>
        </>
      )}

      {aviso && (
        <p className="ptd-aviso" role="status">
          {aviso}
          <BotaoFecharAviso aoFechar={fecharAviso} />
        </p>
      )}

      {paraExcluir && (
        <ModalConfirmacao
          titulo={t('match.cards.deleteTitle')}
          texto={t('match.cards.deleteHelp')}
          rotuloConfirmar={t('players.delete')}
          perigo
          aoFechar={() => setParaExcluir(null)}
          aoConfirmar={() => {
            descartar(paraExcluir)
            setParaExcluir(null)
          }}
        />
      )}
    </section>
  )
}
