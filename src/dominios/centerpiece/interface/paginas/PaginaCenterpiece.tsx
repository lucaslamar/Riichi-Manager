import { useEffect, useRef, useState, type RefObject } from 'react'
import type { SubtelaPartida } from '@/compartilhado/interface/layout/navegacao'
import { entrarTelaCheia } from '@/compartilhado/adaptadores/telaCheia'
import { useGestoHorizontal } from '@/compartilhado/interface/hooks/useGestoHorizontal'
import { useVoltarInterno } from '@/compartilhado/interface/hooks/voltarInterno'
import { usePreferencias } from '@/compartilhado/preferencias/PreferenciasProvider'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import BotaoConfiguracoes from '@/dominios/configuracoes/interface/BotaoConfiguracoes'
import { nomeExibido } from '@/dominios/jogadores/logica/jogadores'
import PaginaJogadores from '@/dominios/jogadores/interface/paginas/PaginaJogadores'
import { penalidadeDaAnotacao } from '@/dominios/torneio/logica/anotacoes'
import { aplicarAtrasos, regrasWoDe } from '@/dominios/torneio/logica/wo'
import { acoesTorneios, useTorneios } from '@/dominios/torneio/interface/hooks/useTorneios'
import PaginaTemporada from '@/dominios/torneio/interface/paginas/PaginaTemporada'
import PaginaTorneio from '@/dominios/torneio/interface/paginas/PaginaTorneio'
import { criarRascunho, sorteiaVentos } from '@/dominios/torneio/logica/torneio'
import { useNomeNoTorneio } from '@/dominios/torneio/interface/hooks/useNomeNoTorneio'
import { mudancaAoRegistrar } from '@/dominios/torneio/logica/ranking'
import { gerarId } from '@/compartilhado/adaptadores/identificador'
import { mesasRegistradas, type MesaDoSorteio } from '../../logica/encontroClube'
import { CADEIRAS } from '../../logica/partida'
import { penalidadesDaPartida } from '../../logica/penalidades'
import { usoDoJogadorNasPartidas } from '../../logica/ranking'
import { useClube } from '../hooks/useClube'
import { usePartidas } from '../hooks/usePartidas'
import { usePartidasPausadas } from '../hooks/usePartidasPausadas'
import CenterpieceSimples from './CenterpieceSimples'
import PaginaEmAndamento from './PaginaEmAndamento'
import PaginaHistorico from './PaginaHistorico'
import PaginaListaClube from './PaginaListaClube'
import PaginaMesasSorteadas from './PaginaMesasSorteadas'
import PaginaJogador from './PaginaJogador'
import PaginaRanking from './PaginaRanking'
import PlacarPartida from './PlacarPartida'
import RegistrarFinalizada from './RegistrarFinalizada'
import SetupPartida from './SetupPartida'
import '../mesa.css'
import '../partida.css'
import '../clube.css'

type TelaModulo =
  | { nome: 'inicio' }
  | { nome: 'setup' }
  | { nome: 'listaClube' }
  | { nome: 'mesasSorteadas' }
  | { nome: 'registrarClube'; mesa: MesaDoSorteio; encontroId: string }
  | { nome: 'registrarFinalizada' }
  | { nome: 'retomar'; id: string }
  | { nome: 'simples' }
  | { nome: 'andamento' }
  | { nome: 'jogadores' }
  | { nome: 'historico' }
  | { nome: 'ranking' }
  | { nome: 'jogador'; id: string }
  | { nome: 'torneio'; id: string }
  | { nome: 'temporada'; id: string }
  /** `voltar`: de onde a mesa foi aberta (as Mesas sorteadas do torneio). */
  | { nome: 'mesa'; id: string }
  | {
      nome: 'registrarTorneio'
      torneioId: string
      rodada: number
      mesa: number
      /** Corrigir ou substituir: a partida que sai quando o novo resultado entra. */
      substituirId?: string
    }

/** Raiz do módulo: no celular o `main` é uma grade, que esticaria as telas sem isto. */
export default function PaginaCenterpiece(props: PropsCenterpiece) {
  const raiz = useRef<HTMLElement | null>(null)
  return (
    <section ref={raiz} className="ptd-modulo">
      <TelasCenterpiece {...props} raiz={raiz} />
    </section>
  )
}

interface PropsCenterpiece {
  aoAbrirSorteador: (jogadores: 3 | 4) => void
  /** Subitem Dados do menu: a mesa simples abre com os dados rolando. */
  abrirDados?: boolean
  /** Atalhos de cálculo do simples: Calculadora de Mão, Han e Fu ou a Mão já na notação. */
  aoAbrirCalculo: (calculo: 'mao' | 'hanFu' | 'mpsz') => void
  /** Do "Você × outro" no jogador do Ranking, para escolher quem é você. */
  aoAbrirPerfil: () => void
  /**
   * 'simples': o botão Centerpiece da barra, que abre direto a mesa simples.
   * 'partidas': Mesa partida, o menu das partidas com pontos.
   * 'ranking': o menu dos resultados (ranking, histórico, registrar e jogadores).
   */
  modo: 'simples' | 'partidas' | 'ranking'
  /** Vizinhos na barra inferior, para o deslize no menu do módulo. */
  aoTelaAnterior?: () => void
  aoProximaTela?: () => void
  /** Subitem do menu lateral: abre direto nesta tela (voltar leva à raiz do módulo). */
  telaInicial?: SubtelaPartida
  /** Muda a cada toque na navegação, inclusive na aba já aberta. */
  toquesAba: number
}

/** Tela inicial do módulo (cards) e a navegação entre as telas dele. */
function TelasCenterpiece({
  aoAbrirSorteador,
  abrirDados,
  aoAbrirCalculo,
  aoAbrirPerfil,
  modo,
  aoTelaAnterior,
  aoProximaTela,
  telaInicial,
  toquesAba,
  raiz,
}: PropsCenterpiece & { raiz: RefObject<HTMLElement | null> }) {
  const { t, idioma } = useI18n()
  const { partidas, abertas, guardarNome, descartar } = usePartidas()
  const nomeDoTorneio = useNomeNoTorneio()
  const { pausadas } = usePartidasPausadas()
  const { sorteio, marcarRegistrada } = useClube()
  // A aba Ranking abre direto na lista: ela é a raiz desse modo.
  const telaRaiz: TelaModulo = {
    nome: modo === 'simples' ? 'simples' : modo === 'ranking' ? 'ranking' : 'inicio',
  }
  /**
   * Caminho percorrido no módulo: abrir empilha, voltar (seta ou deslizar o dedo)
   * desempilha. Assim cada tela volta para onde se veio, e não para um lugar fixo.
   */
  // Do menu lateral: a subtela já em cima do menu. O torneio precisa do id do
  // rascunho, então entra pelo efeito logo abaixo.
  const [pilha, setPilha] = useState<TelaModulo[]>(() =>
    telaInicial && telaInicial !== 'torneio' ? [telaRaiz, { nome: telaInicial }] : [telaRaiz],
  )
  const tela = pilha[pilha.length - 1]
  const abrir = (proxima: TelaModulo) => setPilha((atual) => [...atual, proxima])
  /** Troca a tela de cima (ex.: Nova partida vira o placar; voltar não reabre o setup). */
  const trocar = (proxima: TelaModulo) => setPilha((atual) => [...atual.slice(0, -1), proxima])
  const voltar = () => setPilha((atual) => (atual.length > 1 ? atual.slice(0, -1) : [telaRaiz]))
  // Tocar na aba Ranking com a análise aberta volta à lista. Os formulários não saem, para não perder o digitado.
  useEffect(() => {
    if (modo !== 'ranking') return
    setPilha((atual) => (atual[atual.length - 1].nome === 'jogador' ? [{ nome: 'ranking' }] : atual))
  }, [toquesAba, modo])
  const { telaCheiaMesa } = usePreferencias()
  const { torneios, salvar: salvarTorneio } = useTorneios()
  /** Rascunho ainda sem sorteio: o card Torneio continua nele em vez de criar outro. */
  const rascunho = [...torneios]
    .filter((torneio) => torneio.status === 'rascunho' && !torneio.transferidoEm)
    .sort((um, outro) => outro.atualizadoEm.localeCompare(um.atualizadoEm))[0]
  const torneiosEmJogo = torneios.filter(
    (torneio) => torneio.status === 'em_andamento' && !torneio.transferidoEm,
  )
  const clubePendente =
    sorteio && mesasRegistradas(sorteio, partidas) < sorteio.mesas.length ? 1 : 0
  /** O que o Em andamento lista: mesas abertas, o encontro pendente e os torneios em jogo. */
  const totalEmAndamento =
    abertas.length + pausadas.length + clubePendente + torneiosEmJogo.length
  /** Sem torneio em jogo, o card já cria o rascunho e abre a Lista do torneio. */
  const criarTorneio = () => {
    const agora = new Date()
    const data = new Intl.DateTimeFormat(idioma, { day: '2-digit', month: '2-digit' }).format(agora)
    const novo = criarRascunho({
      id: gerarId(),
      agora,
      nome: t('tournament.defaultName', { date: data }),
    })
    salvarTorneio(novo)
    return novo.id
  }

  // Subitem Torneio: como o card, continua no rascunho ou cria um. A referência
  // evita criar dois no modo estrito do React (que roda o efeito duas vezes).
  const torneioInicialAberto = useRef(false)
  useEffect(() => {
    if (telaInicial !== 'torneio' || torneioInicialAberto.current) return
    torneioInicialAberto.current = true
    abrir({ nome: 'torneio', id: rascunho?.id ?? criarTorneio() })
    // Só na montagem: o subitem remonta o módulo a cada toque.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** O navegador só deixa entrar em tela cheia dentro do toque, por isso fica aqui. */
  const abrirMesa = (mesa: TelaModulo) => {
    if (telaCheiaMesa) entrarTelaCheia()
    abrir(mesa)
  }

  // Na raiz, o dedo segue o carrossel da barra inferior. Dentro das outras telas,
  // deslizar para a direita é o mesmo que a seta de voltar: um passo atrás.
  const naRaiz = pilha.length === 1
  // Tela interna aberta (ex.: Ranking do torneio): deslizar para qualquer lado volta por ela.
  const voltarInterno = useVoltarInterno()
  useGestoHorizontal({
    alvo: raiz,
    aoDireita: voltarInterno ?? (naRaiz ? aoTelaAnterior : voltar),
    aoEsquerda: voltarInterno ?? (naRaiz ? aoProximaTela : undefined),
  })

  if (tela.nome === 'setup') {
    return (
      <SetupPartida
        aoVoltar={voltar}
        aoIniciar={(id) => {
          if (telaCheiaMesa) entrarTelaCheia()
          trocar({ nome: 'mesa', id })
        }}
      />
    )
  }
  if (tela.nome === 'listaClube') {
    return (
      <PaginaListaClube aoVoltar={voltar} aoSortear={() => abrir({ nome: 'mesasSorteadas' })} />
    )
  }
  if (tela.nome === 'mesasSorteadas') {
    return (
      <PaginaMesasSorteadas
        aoVoltar={voltar}
        aoRegistrarMesa={(mesa) => {
          if (sorteio) abrir({ nome: 'registrarClube', mesa, encontroId: sorteio.encontro.id })
        }}
      />
    )
  }
  if (tela.nome === 'registrarClube') {
    return (
      <RegistrarFinalizada
        key={`${tela.encontroId}-${tela.mesa.numero}`}
        clube={{ mesa: tela.mesa, encontroId: tela.encontroId, anotacoes: sorteio?.anotacoes }}
        aoVoltar={voltar}
        aoVerSalvas={() => trocar({ nome: 'andamento' })}
        aoRegistrar={(id) => {
          // Volta às mesas: o organizador costuma registrar uma atrás da outra.
          marcarRegistrada(tela.mesa.numero, id)
          voltar()
        }}
      />
    )
  }
  if (tela.nome === 'registrarFinalizada') {
    return (
      <RegistrarFinalizada
        aoVoltar={voltar}
        aoVerSalvas={() => trocar({ nome: 'andamento' })}
        // Depois de registrar, o Ranking: na aba Ranking é só voltar a ele.
        aoRegistrar={() => (modo === 'ranking' ? voltar() : trocar({ nome: 'ranking' }))}
      />
    )
  }
  if (tela.nome === 'retomar') {
    const pausada = pausadas.find((item) => item.id === tela.id)
    if (pausada) {
      return (
        <RegistrarFinalizada
          key={pausada.id}
          retomar={pausada}
          aoVoltar={voltar}
          // Salvar de novo volta à lista de onde veio.
          aoVerSalvas={voltar}
          aoRegistrar={(id) => {
            const { encontro } = pausada
            if (encontro && sorteio?.encontro.id === encontro.id)
              marcarRegistrada(encontro.mesa, id)
            if (modo === 'ranking') setPilha([telaRaiz])
            else trocar({ nome: 'ranking' })
          }}
        />
      )
    }
  }
  if (tela.nome === 'simples') {
    return (
      <CenterpieceSimples
        aoAbrirSorteador={aoAbrirSorteador}
        aoAbrirCalculo={aoAbrirCalculo}
        abrirDados={abrirDados}
      />
    )
  }
  if (tela.nome === 'mesa') {
    const partida = partidas.find((item) => item.id === tela.id)
    if (partida) {
      return (
        <PlacarPartida
          key={partida.id}
          partida={partida}
          aoSair={voltar}
          aoFinalizar={voltar}
          aoTrocarDeMesa={(id) => trocar({ nome: 'mesa', id })}
        />
      )
    }
  }
  if (tela.nome === 'jogadores') {
    return (
      <PaginaJogadores
        aoVoltar={voltar}
        usoDoJogador={(id) => {
          const uso = usoDoJogadorNasPartidas(partidas, id)
          return {
            partidasFinalizadas: uso.partidasFinalizadas,
            mesasAbertas: uso.mesasAbertas.map((numero) =>
              t('match.table.number', { number: numero }),
            ),
          }
        }}
        aoExcluir={(jogador) => {
          guardarNome(jogador.id, nomeExibido(jogador))
          acoesTorneios.guardarNome(jogador.id, nomeExibido(jogador))
        }}
      />
    )
  }
  if (tela.nome === 'historico') {
    return (
      <PaginaHistorico
        aoVoltar={voltar}
        aoAbrirTorneio={(torneio) => abrir({ nome: 'torneio', id: torneio.id })}
        aoAbrirTemporada={(id) => abrir({ nome: 'temporada', id })}
        aoRegistrarPartida={() => abrir({ nome: 'registrarFinalizada' })}
      />
    )
  }
  if (tela.nome === 'jogador') {
    return (
      <PaginaJogador
        key={tela.id}
        jogadorId={tela.id}
        aoVoltar={voltar}
        aoTrocarJogador={(id) => trocar({ nome: 'jogador', id })}
        aoAbrirPerfil={aoAbrirPerfil}
      />
    )
  }
  if (tela.nome === 'ranking') {
    return (
      <PaginaRanking
        aoVoltar={modo === 'ranking' ? undefined : voltar}
        aoAbrirJogadores={() => abrir({ nome: 'jogadores' })}
        // No modo Chinês, o registro manual é do Riichi. A análise do jogador usa os placares MCR.
        aoAbrirJogador={(id) => abrir({ nome: 'jogador', id })}
        aoRegistrarPartida={() => abrir({ nome: 'registrarFinalizada' })}
      />
    )
  }
  if (tela.nome === 'torneio') {
    return (
      <PaginaTorneio
        key={tela.id}
        torneioId={tela.id}
        aoVoltar={voltar}
        aoAbrirTemporada={(id) => abrir({ nome: 'temporada', id })}
        aoAbrirTorneio={(id) => abrir({ nome: 'torneio', id })}
        aoLancarResultado={(rodada, mesa, substituir) =>
          abrir({
            nome: 'registrarTorneio',
            torneioId: tela.id,
            rodada: rodada.numero,
            mesa: mesa.numero,
            substituirId: substituir?.id,
          })
        }
      />
    )
  }
  if (tela.nome === 'registrarTorneio') {
    const torneio = torneios.find((item) => item.id === tela.torneioId)
    const rodada = torneio?.rodadas.find((item) => item.numero === tela.rodada)
    const mesa = rodada?.mesas.find((item) => item.numero === tela.mesa)
    const anotacoes = rodada?.anotacoes ?? {}
    const substituir = partidas.find((item) => item.id === tela.substituirId)
    if (torneio && mesa) {
      const regrasWo = regrasWoDe(torneio)
      return (
        <RegistrarFinalizada
          key={`${tela.torneioId}-${tela.rodada}-${tela.mesa}`}
          torneio={{
            titulo: t('tournament.tables.badge', { round: tela.rodada, table: tela.mesa }),
            config: torneio.config,
            // Sem ventos sorteados, a mesa não sabe quem é Leste: os lugares viram 1 a 4.
            comVentos: sorteiaVentos(torneio),
            jogadorIds: mesa.assentos,
            nomes: mesa.assentos.map((id) => (id ? nomeDoTorneio(torneio, id) : '')),
            vinculo: {
              torneioId: torneio.id,
              rodada: tela.rodada - 1,
              mesa: tela.mesa - 1,
              guardada: true,
            },
            pontosIniciais: substituir
              ? [0, 1, 2, 3].map(
                  (cadeira) =>
                    substituir.resultado?.find((linha) => linha.cadeira === cadeira)
                      ?.pontosBrutos ?? substituir.placar.pontos[cadeira as 0 | 1 | 2 | 3],
                )
              : undefined,
            saidasIniciais: substituir
              ? substituir.saidas
              : CADEIRAS.filter((cadeira) => anotacoes[mesa.assentos[cadeira]]?.wo === 'saiu'),
            penalidadesAnotadas: Object.fromEntries(
              Object.entries(anotacoes).map(([id, anotacao]) => [id, penalidadeDaAnotacao(anotacao)]),
            ),
            penalidadesIniciais: substituir && {
              lista: penalidadesDaPartida(substituir),
              jogadorIds: CADEIRAS.map((cadeira) => substituir.assentos[cadeira].jogadorId),
            },
            atraso: regrasWo
              ? {
                  limite: regrasWo.toleranciaMinutos,
                  porMinuto: regrasWo.porMinuto,
                  iniciais: Object.fromEntries(
                    substituir
                      ? (substituir.resultado ?? []).map((linha) => [linha.jogadorId, linha.atraso ?? 0])
                      : Object.entries(anotacoes).map(([id, { atraso }]) => [id, atraso ?? 0]),
                  ),
                  aplicar: (previa, minutos) => aplicarAtrasos(previa, minutos, regrasWo),
                }
              : undefined,
            mudancas: (previa) =>
              mudancaAoRegistrar(
                torneio,
                partidas,
                {
                  ...previa,
                  vinculoTorneio: { torneioId: torneio.id, rodada: tela.rodada - 1, mesa: tela.mesa - 1 },
                },
                substituir?.id,
              ),
          }}
          aoVoltar={voltar}
          aoRegistrar={() => {
            // O novo resultado substitui o anterior (ou a partida aberta no Centerpiece).
            if (substituir) descartar(substituir.id)
            voltar()
          }}
        />
      )
    }
  }
  if (tela.nome === 'temporada') {
    return (
      <PaginaTemporada
        temporadaId={tela.id}
        aoVoltar={voltar}
        aoAbrirEncontro={(encontro) => abrir({ nome: 'torneio', id: encontro.id })}
      />
    )
  }

  if (tela.nome === 'andamento') {
    return (
      <PaginaEmAndamento
        aoVoltar={voltar}
        aoAbrirMesa={(id) => abrirMesa({ nome: 'mesa', id })}
        aoAbrirSorteio={() => abrir({ nome: 'mesasSorteadas' })}
        aoNovaPartida={() => abrir({ nome: 'setup' })}
        aoRetomar={(id) => abrir({ nome: 'retomar', id })}
        aoAbrirTorneio={(id) => abrir({ nome: 'torneio', id })}
      />
    )
  }

  type Card = {
    chave: string
    icone: string
    titulo: string
    texto: string
    aoTocar: () => void
  }
  const cardHistorico: Card = {
    chave: 'historico',
    icone: 'fa-clock-rotate-left',
    titulo: t('match.home.history'),
    texto: t('match.home.historyHelp'),
    aoTocar: () => abrir({ nome: 'historico' }),
  }
  const cardsPartida: Card[] = [
    {
      chave: 'nova',
      icone: 'fa-plus',
      titulo: t('match.home.newGame'),
      texto: t('match.home.newGameHelp'),
      aoTocar: () => abrir({ nome: 'setup' }),
    },
    {
      chave: 'torneio',
      icone: 'fa-trophy',
      titulo: t('tournament.title'),
      texto: t('tournament.create'),
      // Sempre começa um torneio novo; um rascunho ainda sem sorteio é reaproveitado.
      aoTocar: () => abrir({ nome: 'torneio', id: rascunho?.id ?? criarTorneio() }),
    },
    {
      chave: 'clube',
      icone: 'fa-table-cells-large',
      titulo: t('match.home.clubTitle'),
      texto: t('match.home.clubHelp'),
      aoTocar: () => abrir({ nome: 'listaClube' }),
    },
    {
      chave: 'andamento',
      icone: 'fa-hourglass-half',
      titulo: t('match.home.inProgress'),
      texto: t('match.home.inProgressCount', { count: totalEmAndamento }),
      // Só uma partida aberta e nada mais: vai direto para ela.
      aoTocar: () =>
        abertas.length === 1 && totalEmAndamento === 1
          ? abrirMesa({ nome: 'mesa', id: abertas[0].id })
          : abrir({ nome: 'andamento' }),
    },
    // Histórico e Registrar ficam aqui, abaixo das opções de iniciar partida.
    cardHistorico,
    {
      chave: 'registrarFinalizada',
      icone: 'fa-clipboard-check',
      titulo: t('match.manual.title'),
      texto: t('match.manual.help'),
      aoTocar: () => abrir({ nome: 'registrarFinalizada' }),
    },
  ]
  const cards = cardsPartida

  return (
    <section className="ptd-inicio">
      <TituloTela titulo={t('menu.matchesShort')} acoes={<BotaoConfiguracoes />} />
      <div className="ptd-cards">
        {cards.map((card) => (
          <button key={card.chave} type="button" className="ptd-card-inicio" onClick={card.aoTocar}>
            <i className={`fas ${card.icone}`} aria-hidden="true" />
            <strong>{card.titulo}</strong>
            <span>{card.texto}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
