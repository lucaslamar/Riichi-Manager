import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { anunciar } from '@/compartilhado/adaptadores/voz'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import AtalhosNarracao from '@/compartilhado/interface/narracao/AtalhosNarracao'
import Cabecalho from '@/compartilhado/interface/layout/Cabecalho'
import PularParaConteudo, { ID_CONTEUDO } from '@/compartilhado/interface/layout/PularParaConteudo'
import { focarTituloTela, ID_BARRA_TELA, SELETOR_TITULO_TELA } from '@/compartilhado/interface/layout/TituloTela'
import { useDeslizeHorizontal } from '@/compartilhado/interface/hooks/useDeslizeHorizontal'
import { useVoltarInterno } from '@/compartilhado/interface/hooks/voltarInterno'
import { useAlturaTeclado } from '@/compartilhado/interface/hooks/useAlturaTeclado'
import {
  navegacaoDoModo,
  telaExisteNoModo,
  type AtalhoCenterpiece,
  type DestinoComSubitens,
  type SubtelaPartida,
} from '@/compartilhado/interface/layout/navegacao'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import CalculadoraMaoChinesa from '@/dominios/calculadora-mao-chinesa/interface/CalculadoraMaoChinesa'
import ModalIdioma from '@/compartilhado/interface/layout/ModalIdioma'
import PaginaCalculadoraMao from '@/dominios/calculadora-mao/interface/paginas/PaginaCalculadoraMao'
import PaginaCalculadoraHanFu from '@/dominios/calculadora-han-fu/interface/paginas/PaginaCalculadoraHanFu'
import PaginaSorteadorVentos from '@/dominios/sorteador-ventos/interface/paginas/PaginaSorteadorVentos'
import PaginaRegras from '@/dominios/configuracoes/interface/PaginaRegras'
import GuiaAprender from '@/dominios/aprender-a-jogar/interface/GuiaAprender'
import PaginaAprender from '@/dominios/aprender-a-jogar/interface/PaginaAprender'
import PaginaPlacarMcr from '@/dominios/placar-mcr/interface/PaginaPlacarMcr'
import PaginaPerfil from '@/dominios/perfil/interface/PaginaPerfil'
import AvisoSubidaRank from '@/dominios/perfil/interface/AvisoSubidaRank'
import VigiaConquistas from '@/dominios/perfil/interface/VigiaConquistas'
import { ehLinkDeDesafio } from '@/dominios/desafio-amigo/logica/link'

const PaginaCenterpiece = lazy(
  () => import('@/dominios/centerpiece/interface/paginas/PaginaCenterpiece'),
)

export type TelaPrincipal =
  | 'perfil'
  /** Hub do Aprender (Tutorial, Quiz, Treino). O Tutorial abre o guia por cima. */
  | 'aprender'
  | 'calculadora'
  | 'calculadoraRapida'
  | 'sorteadorVentos'
  | 'centerpiece'
  | 'partidas'
  | 'ranking'
  | 'regras'
  /** Só no modo Chinês: placar de pontos MCR, no lugar da Mesa partida. */
  | 'placarMcr'

/**
 * Componente raiz da aplicacao. A Calculadora de Mao e a porta de entrada: o app
 * sempre abre nela, mesmo sendo o 3º item da barra, sem lembrar a última aba.
 */
export default function App() {
  const [tela, setTela] = useState<TelaPrincipal>('calculadora')
  // Sorteador aberto pelo Centerpiece simples: deslizar para qualquer lado volta para lá.
  const [simplesAberto, setSimplesAberto] = useState(false)
  // Sorteador aberto pela mesa: só os ventos de quem joga nela (3 no Sanma). Pelo menu, a escolha fica na tela.
  const [jogadoresSorteio, setJogadoresSorteio] = useState<3 | 4 | undefined>(undefined)
  const [entradaDoSimples, setEntradaDoSimples] = useState<'pedras' | 'notacao' | null>(null)
  const [idiomaAberto, setIdiomaAberto] = useState(false)
  /** Subitem do menu lateral: a Mesa partida abre direto nesta tela. `chave` remonta a cada toque. */
  const [subtela, setSubtela] = useState<{ tela: SubtelaPartida; chave: number } | null>(null)
  /** Subitem Dados do menu: o Centerpiece abre com os dados rolando. Remonta a cada toque, como a subtela. */
  const [dadosDoMenu, setDadosDoMenu] = useState<number | null>(null)
  // Contador próprio: `navegar` zera a subtela no mesmo ciclo, então a chave não pode vir dela.
  const toquesSubtela = useRef(0)
  const [toquesAba, setToquesAba] = useState(0)
  /** Hash do link de Desafio Amigo aberto. Ir para outra tela fecha o desafio. */
  const [linkAmigo, setLinkAmigo] = useState<string | null>(null)

  // Guia Aprender a jogar: tela cheia por cima de tudo. `chave` remonta o guia
  // a cada abertura, sempre na capa.
  const [guia, setGuia] = useState<{ chave: number } | null>(null)
  const abrirGuia = useCallback(() => {
    setGuia((atual) => ({ chave: (atual?.chave ?? 0) + 1 }))
  }, [])

  // Ir para uma tela fecha o guia: na capa dele a barra inferior fica à vista.
  const navegar = useCallback((proxima: TelaPrincipal) => {
    setGuia(null)
    setSimplesAberto(false)
    setEntradaDoSimples(null)
    setSubtela(null)
    setDadosDoMenu(null)
    setLinkAmigo(null)
    setToquesAba((toques) => toques + 1)
    setTela(proxima)
  }, [])
  // Link de Desafio Amigo (#/desafio-amigo?…): abre no Aprender, ao abrir o app ou
  // com ele já aberto. O hash sai do endereço para o voltar e o recarregar não repetirem.
  useEffect(() => {
    const abrirLinkAmigo = () => {
      const { hash, pathname, search } = window.location
      if (!ehLinkDeDesafio(hash)) return
      window.history.replaceState(window.history.state, '', `${pathname}${search}`)
      navegar('aprender')
      setLinkAmigo(hash)
    }
    abrirLinkAmigo()
    window.addEventListener('hashchange', abrirLinkAmigo)
    return () => window.removeEventListener('hashchange', abrirLinkAmigo)
  }, [navegar])

  const navegarSubtela = useCallback(
    (aba: DestinoComSubitens, destino: SubtelaPartida) => {
      navegar(aba)
      toquesSubtela.current += 1
      setSubtela({ tela: destino, chave: toquesSubtela.current })
    },
    [navegar],
  )

  /** Do Centerpiece (com os jogadores da mesa) ou do subitem dele no menu: deslizar volta para lá. */
  const abrirSorteadorDoSimples = (jogadores?: 3 | 4) => {
    setJogadoresSorteio(jogadores)
    navegar('sorteadorVentos')
    setSimplesAberto(true)
  }
  const abrirAtalhoCenterpiece = (atalho: AtalhoCenterpiece) => {
    if (atalho === 'sorteador') {
      abrirSorteadorDoSimples()
      return
    }
    if (atalho === 'mpsz') {
      abrirCalculoDoSimples('mpsz')
      return
    }
    navegar('centerpiece')
    toquesSubtela.current += 1
    setDadosDoMenu(toquesSubtela.current)
  }
  // Atalhos de cálculo do Centerpiece simples: a Calculadora de Mão abre com a
  // entrada escolhida, sem a troca para MPSZ, e deslizar para qualquer lado volta
  // para o simples, como no sorteador e no Han e Fu.
  const abrirCalculoDoSimples = (calculo: 'mao' | 'hanFu' | 'mpsz') => {
    navegar(calculo === 'hanFu' ? 'calculadoraRapida' : 'calculadora')
    setSimplesAberto(true)
    if (calculo !== 'hanFu') setEntradaDoSimples(calculo === 'mpsz' ? 'notacao' : 'pedras')
  }
  const voltarAoSimples = () => {
    setEntradaDoSimples(null)
    setTela('centerpiece')
  }
  const sorteadorDoSimples =
    simplesAberto && (tela === 'sorteadorVentos' || tela === 'calculadoraRapida')

  // Deslizar segue a ordem do menu (barra e, depois, Mais); o Centerpiece trata o próprio gesto
  // (Pointer Events, com a tela acompanhando). Dedo para a esquerda vai para a
  // tela seguinte e para a direita volta para a anterior. Os gestos da
  // Calculadora de Mão ficam na própria página (a finalização tem um caso a mais).
  // Carrossel infinito: depois da última tela (Centerpiece) volta ao Perfil e,
  // do Perfil para trás, vai ao Centerpiece. Configurações e Sorteador ficam fora.
  const { modo, isChines } = useModoJogo()
  const { itens: itensNavegacao, ordem: ordemTelas } = navegacaoDoModo(modo)
  // Trocar de modo numa tela que não existe no outro: a Calculadora de Mão troca
  // de regra no mesmo lugar, as outras voltam para ela.
  useEffect(() => {
    if (!telaExisteNoModo(tela, modo)) navegar('calculadora')
    if (guia && !telaExisteNoModo('aprender', modo)) setGuia(null)
  }, [modo, tela, guia, navegar])

  const indiceTela = ordemTelas.indexOf(tela)
  const telaAnterior =
    indiceTela >= 0 ? (ordemTelas[indiceTela - 1] ?? ordemTelas[ordemTelas.length - 1]) : undefined
  const proximaTela =
    indiceTela >= 0 ? (ordemTelas[indiceTela + 1] ?? ordemTelas[0]) : undefined

  // Deslizar até o Idioma abre a folha por cima. Ao fechar, a pessoa volta para
  // a tela de onde deslizou.
  const irPara = (destino: TelaPrincipal | 'idioma') => {
    if (destino === 'idioma') setIdiomaAberto(true)
    else navegar(destino)
  }
  // Na capa do guia, deslizar vai para a tela vizinha do Aprender na barra.
  const indiceAprender = ordemTelas.indexOf('aprender')
  const sairDoGuia = (passo: 1 | -1) => {
    const destino = ordemTelas[indiceAprender + passo] ?? 'calculadora'
    if (destino !== 'aprender') navegar(destino)
  }
  // Leitor de tela: a cada troca, o foco vai para o título da tela nova (TituloTela).
  // O guia e as telas sem título no cabeçalho só têm o nome anunciado.
  const { t } = useI18n()
  // O guia abre por cima do hub do Aprender, que tem título próprio.
  const telaAnunciada = guia ? 'tutorial' : tela
  const ultimaAnunciada = useRef(telaAnunciada)
  useEffect(() => {
    if (ultimaAnunciada.current === telaAnunciada) return
    ultimaAnunciada.current = telaAnunciada
    const espera = window.setTimeout(() => {
      if (telaAnunciada === 'tutorial') {
        anunciar(t('learn.title'))
        return
      }
      if (document.querySelector(SELETOR_TITULO_TELA)) {
        focarTituloTela()
        return
      }
      const item = itensNavegacao.find(({ destino }) => destino === telaAnunciada)
      if (item) anunciar(t(item.chave))
    }, 150)
    return () => window.clearTimeout(espera)
    // Só a troca de tela conta, não a troca de idioma.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [telaAnunciada])

  // Teclado do sistema: barras e folhas sobem com ele, a barra inferior some.
  useAlturaTeclado()
  // Tela interna aberta (como o Treino dentro do Aprender): deslizar volta por ela.
  const voltarInterno = useVoltarInterno()
  useDeslizeHorizontal({
    ativo: (indiceTela >= 0 || sorteadorDoSimples) && tela !== 'calculadora' && tela !== 'centerpiece' && tela !== 'partidas' && tela !== 'ranking',
    aoDeslizarDireita: sorteadorDoSimples
      ? voltarAoSimples
      : (voltarInterno ?? (telaAnterior && (() => irPara(telaAnterior)))),
    aoDeslizarEsquerda: sorteadorDoSimples
      ? voltarAoSimples
      : (voltarInterno ?? (proximaTela && (() => irPara(proximaTela)))),
  })

  return (
    <>
      <PularParaConteudo />
      <AtalhosNarracao />
      <Cabecalho
        telaAtual={tela}
        aoNavegar={navegar}
        aoNavegarSubtela={navegarSubtela}
        aoAbrirAtalhoCenterpiece={abrirAtalhoCenterpiece}
        aoAbrirIdioma={() => setIdiomaAberto(true)}
      />

      <main id={ID_CONTEUDO} className="conteudo-principal">
        {/* PC: barra de ferramentas da tela (voltar, título e ações). Vazia, não aparece. */}
        <div id={ID_BARRA_TELA} className="barra-tela-pc" />
        {/* Sempre montada: a mão em andamento continua lá ao voltar de outra tela. */}
        {/* Montada durante todo o modo Chinês: a mão continua lá ao voltar de outra tela. */}
        {isChines && (
          <CalculadoraMaoChinesa
            visivel={tela === 'calculadora'}
            aoIrParaProximaTela={proximaTela && (() => irPara(proximaTela))}
            aoIrParaTelaAnterior={telaAnterior && (() => irPara(telaAnterior))}
            entradaFixa={entradaDoSimples ?? undefined}
            aoVoltar={entradaDoSimples ? voltarAoSimples : undefined}
          />
        )}
        <PaginaCalculadoraMao
          aoIrParaProximaTela={() => navegar('calculadoraRapida')}
          aoIrParaTelaAnterior={telaAnterior && (() => irPara(telaAnterior))}
          visivel={tela === 'calculadora' && !isChines}
          entradaFixa={entradaDoSimples ?? undefined}
          aoVoltar={entradaDoSimples ? voltarAoSimples : undefined}
        />
        {tela === 'calculadoraRapida' && <PaginaCalculadoraHanFu />}
        {tela === 'sorteadorVentos' && (
          <PaginaSorteadorVentos
            key={jogadoresSorteio ?? 'menu'}
            jogadores={jogadoresSorteio}
            aoVoltar={simplesAberto ? voltarAoSimples : undefined}
          />
        )}
        <Suspense fallback={null}>
          {/* O botão Centerpiece abre direto o simples; Mesa partida é o menu das partidas com pontos e Ranking, o dos resultados. */}
          {(tela === 'centerpiece' || tela === 'partidas' || tela === 'ranking') && (
            <PaginaCenterpiece
              key={`${modo}-${subtela ? `${tela}-${subtela.chave}` : dadosDoMenu ? `dados-${dadosDoMenu}` : tela}`}
              modo={tela === 'centerpiece' ? 'simples' : tela}
              toquesAba={toquesAba}
              telaInicial={tela === 'partidas' || tela === 'ranking' ? subtela?.tela : undefined}
              aoAbrirSorteador={abrirSorteadorDoSimples}
              abrirDados={tela === 'centerpiece' && dadosDoMenu !== null}
              aoAbrirCalculo={abrirCalculoDoSimples}
              aoAbrirPerfil={() => navegar('perfil')}
              aoTelaAnterior={telaAnterior && (() => irPara(telaAnterior))}
              aoProximaTela={proximaTela && (() => irPara(proximaTela))}
            />
          )}
        </Suspense>
        {tela === 'perfil' && <PaginaPerfil />}
        {/* O mesmo invólucro do hub da Partida: acerta a altura com a barra inferior. */}
        {tela === 'aprender' && (
          <section className="ptd-modulo">
            <PaginaAprender
              aoAbrirTutorial={abrirGuia}
              linkAmigo={linkAmigo}
              aoFecharLinkAmigo={() => setLinkAmigo(null)}
            />
          </section>
        )}
        {tela === 'regras' && <PaginaRegras />}
        {/* O mesmo invólucro do módulo de Partida do Riichi: acerta a altura com a barra inferior. */}
        {tela === 'placarMcr' && (
          <section className="ptd-modulo">
            <PaginaPlacarMcr />
          </section>
        )}
      </main>

      {guia && (
        <GuiaAprender
          key={`${modo}-${guia.chave}`}
          aoFechar={() => setGuia(null)}
          aoAbrirCalculadora={() => navegar('calculadora')}
          aoTrocarTela={sairDoGuia}
        />
      )}

      {idiomaAberto && (
        <ModalIdioma
          aoFechar={() => setIdiomaAberto(false)}
          aoProximaTela={() => {
            setIdiomaAberto(false)
            navegar('calculadora')
          }}
        />
      )}

      <AvisoSubidaRank />
      <VigiaConquistas />
    </>
  )
}
