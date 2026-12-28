import { Fragment, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { TelaPrincipal } from '@/app/App'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { empilharCamada } from '@/compartilhado/interface/componentes/modal/pilhaCamadas'
import { IconeMenu } from './IconeMenu'
import {
  ITEM_MPSZ,
  SUBITENS_CENTERPIECE,
  SUBITENS_NAVEGACAO,
  barraDaTela,
  navegacaoDoModo,
  type AtalhoCenterpiece,
  type DestinoComSubitens,
  type SubtelaPartida,
  type DestinoNavegacao,
  type DestinoTela,
} from './navegacao'
import { nomeApp } from '@/compartilhado/marca/nome-app'
import MarcaAplicacao from './MarcaAplicacao'
import { ID_TITULO_TELA } from './TituloTela'

interface PropsCabecalho {
  /** Com o guia aberto, 'aprender': o hub fica embaixo dele. */
  telaAtual: DestinoTela
  aoNavegar: (tela: TelaPrincipal) => void
  /** Abre uma tela de dentro da Mesa partida ou do Ranking (subitens do menu lateral). */
  aoNavegarSubtela: (destino: DestinoComSubitens, subtela: SubtelaPartida) => void
  /** Subitens do Centerpiece: o Sorteador de Ventos ou os dados por cima da mesa. */
  aoAbrirAtalhoCenterpiece: (atalho: AtalhoCenterpiece) => void
  /** Abre a folha de idiomas (o App a controla, porque ela também é parada do carrossel). */
  aoAbrirIdioma: () => void
}

/**
 * Cabeçalho, barra inferior (celular em pé e tablet; no celular deitado o CSS a põe
 * de pé, como trilho à esquerda) e sidebar fixa (telas grandes).
 * A barra mostra Perfil, Aprender, as calculadoras e a Partida, com o "Mais" no
 * fim, que abre o menu lateral com as outras telas (Ranking, Centerpiece, com o Sorteador
 * e os dados dentro, e Ajustes) e de novo as da barra. Numa tela do Mais, a barra mostra os vizinhos
 * dela no carrossel (`barraDaTela`).
 */
export default function Cabecalho({
  telaAtual,
  aoNavegar,
  aoNavegarSubtela,
  aoAbrirAtalhoCenterpiece,
  aoAbrirIdioma,
}: PropsCabecalho) {
  const { t } = useI18n()
  const { modo } = useModoJogo()
  const navegacao = navegacaoDoModo(modo)
  const { itens } = navegacao
  const barra = barraDaTela(navegacao, telaAtual)
  const [maisAberto, setMaisAberto] = useState(false)
  const botaoMaisRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLElement | null>(null)
  // Deslize de fechar: onde o dedo começou e quanto o menu já acompanhou.
  const toqueRef = useRef<{ x: number; y: number; horizontal: boolean | null } | null>(null)
  const [arrasto, setArrasto] = useState(0)

  const escolher = (destino: DestinoNavegacao) => {
    setMaisAberto(false)
    if (destino === 'idioma') aoAbrirIdioma()
    else aoNavegar(destino)
  }

  /**
   * Arrastar o dedo para o lado (direita ou esquerda) fecha o menu. Para a esquerda
   * o menu acompanha o dedo, como uma gaveta, e um gesto vertical só rola a lista.
   */
  const aoTocar = (evento: React.TouchEvent) => {
    const toque = evento.touches[0]
    toqueRef.current = { x: toque.clientX, y: toque.clientY, horizontal: null }
  }
  const aoMoverToque = (evento: React.TouchEvent) => {
    const inicio = toqueRef.current
    if (!inicio) return
    const toque = evento.touches[0]
    const dx = toque.clientX - inicio.x
    const dy = toque.clientY - inicio.y
    if (inicio.horizontal === null && Math.hypot(dx, dy) > 10) {
      inicio.horizontal = Math.abs(dx) > Math.abs(dy)
    }
    if (inicio.horizontal) setArrasto(Math.min(0, dx))
  }
  const aoSoltarToque = (evento: React.TouchEvent) => {
    const inicio = toqueRef.current
    toqueRef.current = null
    setArrasto(0)
    if (!inicio?.horizontal) return
    const dx = evento.changedTouches[0].clientX - inicio.x
    if (Math.abs(dx) > 50) setMaisAberto(false)
  }

  // Menu aberto: Esc fecha, o foco vai para a tela marcada e volta ao Mais ao fechar.
  useEffect(() => {
    if (!maisAberto) return
    const camada = empilharCamada()
    const botaoMais = botaoMaisRef.current
    menuRef.current
      ?.querySelector<HTMLElement>('.item-menu-global.ativo, .item-menu-global')
      ?.focus()
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape' || !camada.noTopo()) return
      evento.stopPropagation()
      setMaisAberto(false)
    }
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      camada.remover()
      botaoMais?.focus({ preventScroll: true })
    }
  }, [maisAberto])

  // Tela que não está na barra (Ranking, Jogadores, Configurações...): ela mora no Mais,
  // então é o Mais que fica marcado.
  const naMais = !barra.some((item) => item.destino === telaAtual)
  const botaoMais = (
    <button
      ref={botaoMaisRef}
      className={`item-tab-inferior item-tab-mais${naMais ? ' ativo' : ''}`}
      type="button"
      aria-label={`${t('menu.more')}, ${t('menu.moreOptions')}`}
      aria-haspopup="dialog"
      aria-expanded={maisAberto}
      title={t('menu.moreOptions')}
      onClick={() => setMaisAberto(true)}
    >
      <i className="fas fa-ellipsis" aria-hidden="true" />
      <span>{t('menu.more')}</span>
    </button>
  )

  // A Notação MPSZ fica no nível das calculadoras, logo depois da última que o modo tem.
  const depoisDoMpsz = (['calculadoraRapida', 'calculadora', 'centerpiece'] as const).find((destino) =>
    itens.some((item) => item.destino === destino),
  )
  const atalhosDe = (destino: DestinoNavegacao) => (destino === 'centerpiece' ? SUBITENS_CENTERPIECE : [])

  const listaItens = () => (
    <section className="drawer-secao">
      <h2>{t('menu.app')}</h2>
      <div className="drawer-itens">
        {itens.map((item) => {
          const ativo = item.destino === telaAtual
          return (
            <Fragment key={item.destino}>
              <button
                className={`item-menu-global ${ativo ? 'ativo' : ''}`}
                type="button"
                aria-current={ativo ? 'page' : undefined}
                onClick={() => escolher(item.destino)}
              >
                <IconeMenu icone={item.icone} />
                <span>{t(item.chave)}</span>
              </button>
              {atalhosDe(item.destino).map((sub) => (
                  <button
                    key={sub.atalho}
                    className={`item-menu-global item-menu-sub${
                      sub.atalho === 'sorteador' && telaAtual === 'sorteadorVentos' ? ' ativo' : ''
                    }`}
                    type="button"
                    aria-current={sub.atalho === 'sorteador' && telaAtual === 'sorteadorVentos' ? 'page' : undefined}
                    onClick={() => {
                      setMaisAberto(false)
                      aoAbrirAtalhoCenterpiece(sub.atalho)
                    }}
                  >
                    <IconeMenu icone={sub.icone} />
                    <span>{t(sub.chave)}</span>
                  </button>
                ))}
              {item.destino === depoisDoMpsz && (
                <button
                  className="item-menu-global"
                  type="button"
                  onClick={() => {
                    setMaisAberto(false)
                    aoAbrirAtalhoCenterpiece(ITEM_MPSZ.atalho)
                  }}
                >
                  <IconeMenu icone={ITEM_MPSZ.icone} />
                  <span>{t(ITEM_MPSZ.chave)}</span>
                </button>
              )}
              {/* Atalhos para as telas de dentro da Mesa partida e do Ranking. */}
              {(item.destino === 'partidas' || item.destino === 'ranking') &&
                SUBITENS_NAVEGACAO[item.destino]
                  .map((sub) => (
                  <button
                    key={sub.tela}
                    className="item-menu-global item-menu-sub"
                    type="button"
                    onClick={() => {
                      setMaisAberto(false)
                      aoNavegarSubtela(item.destino as DestinoComSubitens, sub.tela)
                    }}
                  >
                    <i className={`fas ${sub.icone}`} aria-hidden="true" />
                    <span>{t(sub.chave)}</span>
                  </button>
                ))}
            </Fragment>
          )
        })}
      </div>
    </section>
  )

  const barraInferior = createPortal(
    <nav className="barra-navegacao-inferior" aria-label={t('global.navigation')}>
      <div className="barra-pagina">
        {barra.map((item) => {
          const ativo = item.destino === telaAtual
          // O nome lido começa pelo texto da barra: "Han Fu, Calculadora de Han e Fu".
          const nome = t(item.chave)
          const curto = t(item.chaveMinima ?? item.chaveCurta ?? item.chave)
          return (
            <button
              key={item.destino}
              className={`item-tab-inferior ${ativo ? 'ativo' : ''}`}
              type="button"
              aria-current={ativo ? 'page' : undefined}
              aria-label={curto === nome ? nome : `${curto}, ${nome}`}
              title={nome}
              onClick={() => escolher(item.destino)}
            >
              <IconeMenu icone={item.icone} />
              <span className={item.chaveMinima ? 'rotulo-tab--completo' : undefined}>
                {t(item.chaveCurta ?? item.chave)}
              </span>
              {item.chaveMinima && <span className="rotulo-tab--minimo">{t(item.chaveMinima)}</span>}
            </button>
          )
        })}
        {botaoMais}
      </div>
    </nav>,
    document.body,
  )

  /** Menu do Mais: todas as telas, deslizando da esquerda por cima do app. */
  const menuMais =
    maisAberto &&
    createPortal(
      <div
        className="menu-mais-fundo"
        role="presentation"
        onTouchStart={aoTocar}
        onTouchMove={aoMoverToque}
        onTouchEnd={aoSoltarToque}
        onTouchCancel={() => {
          toqueRef.current = null
          setArrasto(0)
        }}
        onClick={(evento) => {
          if (evento.target === evento.currentTarget) setMaisAberto(false)
        }}
      >
        <nav
          ref={menuRef}
          className={`menu-mais${arrasto ? ' arrastando' : ''}`}
          style={arrasto ? { transform: `translateX(${arrasto}px)` } : undefined}
          role="dialog"
          aria-modal="true"
          aria-label={t('global.navigation')}
        >
          <div className="menu-mais__topo">
            <MarcaAplicacao />
            <button
              type="button"
              className="menu-mais__fechar"
              aria-label={t('actions.close')}
              title={t('actions.close')}
              onClick={() => setMaisAberto(false)}
            >
              <i className="fas fa-xmark" aria-hidden="true" />
            </button>
          </div>
          {listaItens()}
        </nav>
      </div>,
      document.body,
    )

  return (
    <>
      <header className="cabecalho-principal">
        <h1 className="sr-only">{nomeApp(modo)}</h1>
        <div className="conteudo-cabecalho">
          <div className="barra-marca-aplicacao">
            <div className="marca-aplicacao">
              <MarcaAplicacao />
            </div>

            <div id={ID_TITULO_TELA} className="cabecalho-tela" />

            <nav className="sidebar-navegacao-desktop" aria-label={t('global.navigation')}>
              {listaItens()}
            </nav>
          </div>
        </div>
      </header>
      {barraInferior}
      {menuMais}
    </>
  )
}
