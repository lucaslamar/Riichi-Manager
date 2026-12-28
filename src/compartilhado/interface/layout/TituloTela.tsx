import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { narrar } from '@/compartilhado/adaptadores/voz'
import { traduzirGlobal } from '@/compartilhado/i18n/tradutorGlobal'
import { definirTelaNoTitulo } from '@/compartilhado/marca/titulo-documento'
import { useMediaQuery } from '@/compartilhado/interface/hooks/useMediaQuery'

/** Espaço no Cabecalho que recebe o título da tela aberta. */
export const ID_TITULO_TELA = 'cabecalho-tela'
/** No PC com mouse, o título e as ações vão para a barra de ferramentas no topo do conteúdo. */
export const ID_BARRA_TELA = 'barra-tela-pc'
export const SELETOR_TITULO_TELA = `#${ID_TITULO_TELA} .titulo-tela, #${ID_BARRA_TELA} .titulo-tela`
/** A mesma de `#barra-tela-pc` em cabecalho.css: com a janela em pé, o título fica no cabeçalho. */
const CONSULTA_PC = '(min-width: 1024px) and (orientation: landscape) and (hover: hover) and (pointer: fine)'

// Só depois do primeiro toque ou tecla: ao abrir o app, o foco fica onde o sistema pôs.
let pessoaInteragiu = false
if (typeof window !== 'undefined') {
  const marcar = () => {
    pessoaInteragiu = true
  }
  window.addEventListener('pointerdown', marcar, { once: true, capture: true })
  window.addEventListener('keydown', marcar, { once: true, capture: true })
}

/**
 * Troca de tela para o leitor de tela: o foco vai para o título da tela nova, que é
 * lido ("Nova partida, título"), e a pessoa segue navegando dali (WAI-ARIA, WCAG
 * 2.4.3), como o `screenChanged` do iPhone. Com a Narração na voz do app, o título
 * também é falado.
 */
export function focarTituloTela() {
  if (!pessoaInteragiu) return
  const titulo = document.querySelector<HTMLElement>(SELETOR_TITULO_TELA)
  if (!titulo || document.activeElement === titulo) return
  // Tab apertado com a primeira tela ainda carregando: o atalho fica com o foco.
  if (document.activeElement?.matches('.pular-para-conteudo')) return
  titulo.focus({ preventScroll: true })
  narrar(titulo.textContent ?? '')
}

/**
 * Coloca o título da tela no cabeçalho do app. Com `aoVoltar`, a seta e o título
 * ficam no lugar da marca; sem ele, o título aparece ao lado da marca. Sem título,
 * só as ações vão para o cabeçalho (ex.: a engrenagem da Han e Fu).
 */
export default function TituloTela({
  titulo,
  aoVoltar,
  acoes,
}: {
  titulo?: ReactNode
  aoVoltar?: () => void
  /** Botões à direita do título. */
  acoes?: ReactNode
}) {
  const [destino, setDestino] = useState<HTMLElement | null>(null)
  // PC: barra de ferramentas no topo do conteúdo, como no Mac; a barra lateral fica só para navegar.
  const noPc = useMediaQuery(CONSULTA_PC)

  useLayoutEffect(() => {
    setDestino(document.getElementById(noPc ? ID_BARRA_TELA : ID_TITULO_TELA))
  }, [noPc])

  const textoTitulo = typeof titulo === 'string' ? titulo : null
  useEffect(() => {
    if (destino && textoTitulo) focarTituloTela()
  }, [destino, textoTitulo])

  useEffect(() => {
    if (!textoTitulo) return
    definirTelaNoTitulo(textoTitulo)
    return () => definirTelaNoTitulo('')
  }, [textoTitulo])

  if (!destino) return null

  return createPortal(
    <>
      {aoVoltar && (
        <button
          type="button"
          className="botao-voltar-tela"
          aria-label={traduzirGlobal('actions.back')}
          title={traduzirGlobal('actions.back')}
          onClick={aoVoltar}
        >
          <i className="fas fa-arrow-left" aria-hidden="true" />
        </button>
      )}
      {/* tabIndex -1: recebe o foco da troca de tela, mas não entra no Tab. */}
      {titulo && (
        <h2 className="titulo-tela" tabIndex={-1}>
          {titulo}
        </h2>
      )}
      {acoes}
    </>,
    destino,
  )
}
