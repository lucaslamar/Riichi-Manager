import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { toqueIgnorado, useDeslizeHorizontal } from '@/compartilhado/interface/hooks/useDeslizeHorizontal'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { armazenamentoLocal } from '@/compartilhado/persistencia/armazenamento'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import PaginaCalculadoraHanFu from '@/dominios/calculadora-han-fu/interface/paginas/PaginaCalculadoraHanFu'
import PaginaCalculadoraMao from '@/dominios/calculadora-mao/interface/paginas/PaginaCalculadoraMao'
import {
  apagar,
  avaliar,
  digitadoSobre,
  digitarSobre,
  inserirValor,
  operar,
  partesDaExpressao,
  resolver,
  temOperacao,
} from '../../logica/expressaoPontos'
import { KANJI_VENTO, ORDEM_VENTOS, type Cadeira } from '../../logica/partida'
import type { ResultadoCalculoParaCenterpiece } from '../../logica/tipos-integracao'
import { ContextoLinhaModal } from '@/compartilhado/interface/componentes/modal/navegacaoModal'
import type { PenalidadeDigitada } from '../../logica/penalidades'
import { PROPS_TECLADO_COM_SINAL } from './CampoUma'
import ModalPenalidades, { type AtrasoDoJogador } from './ModalPenalidades'
import './calculadora-pontos.css'

/** Já viu a dica de deslizar para a Han e Fu: ela só aparece na primeira vez. */
const CHAVE_DICA_HAN_FU = 'riichi-manager-dica-deslize-han-fu'

// Como no teclado do celular: 1 2 3 em cima.
const DIGITOS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const

/** Quanto o vencedor ganhou na mão calculada (honba incluído). */
function ganhoDaMao(resultado: ResultadoCalculoParaCenterpiece, jogadores: 3 | 4): number {
  if (resultado.tipoVitoria === 'ron') return resultado.pontosRon ?? 0
  const naoDealer = resultado.pagamentoNaoDealer ?? 0
  return resultado.vencedorEhLeste
    ? naoDealer * (jogadores - 1)
    : (resultado.pagamentoDealer ?? 0) + naoDealer * (jogadores - 2)
}

/**
 * Folha de pontos de um jogador da mesa: visor com a conta, teclado de calculadora
 * e o Calcular mão (Calculadora de Mão, com a Han e Fu ao deslizar). Só grava no OK.
 */
export default function CalculadoraPontosSheet({
  cadeira,
  semVento = false,
  nome,
  inicial,
  saiu: saiuInicial,
  baseDaConta,
  pontosIniciais,
  textoSoma,
  aoConfirmar,
  aoNavegar,
  aoCalcularMao,
  penalidade,
  aoMostrarCalculadora,
  aoFechar,
  sanma = false,
}: {
  cadeira: Cadeira
  /** A ordem dos ventos não é conhecida: só o nome no título. */
  semVento?: boolean
  nome: string
  /** Pontos já lançados. null: o visor mostra 0 só como placeholder. */
  inicial: number | null
  /** Com o visor ainda vazio, o + e o Calcular mão somam daqui (os pontos de partida). */
  baseDaConta?: number
  /** Pontos de partida das regras: um botão põe no visor, para a conta começar dali. */
  pontosIniciais?: number
  /** "Soma X / 100.000" com o que está no visor. */
  textoSoma?: (pontos: number | null, saiu: boolean) => ReactNode
  /** W.O. do jogador. Ausente: a folha não oferece W.O. (MCR). */
  saiu?: boolean
  /** `peloEnter`: veio do teclado físico, e quem chama pode já abrir o próximo jogador. */
  aoConfirmar: (pontos: number | null, saiu: boolean, peloEnter?: boolean) => void
  /**
   * Deslizar para o lado (ou ‹ ›) passa para o jogador vizinho na ordem dos ventos.
   * `pontos` vem só quando a conta foi mexida: aí ela é gravada antes de passar.
   */
  aoNavegar?: (passo: 1 | -1, pontos: number | null | undefined, saiu: boolean) => void
  /**
   * No lugar do Han e Fu (MCR: a batida chinesa). `pontos` vem só quando a conta foi mexida,
   * para gravar antes.
   */
  aoCalcularMao?: (pontos: number | null | undefined) => void
  /** Chombo, penalidade do juiz e, no torneio, atraso dele. Grava no Salvar do modal. Ausente: sem o botão (MCR). */
  penalidade?: {
    digitada: PenalidadeDigitada
    valorChombo: number | null
    /** O que já sai do resultado dele. */
    multa: number
    /** Só no torneio com regra de atraso. */
    atraso?: AtrasoDoJogador
    aoSalvar: (digitada: PenalidadeDigitada, minutos: number) => void
  }
  /** A Calculadora de Mão ocupa o lugar da tela de quem chama, como na mesa. */
  aoMostrarCalculadora?: (aberta: boolean) => void
  aoFechar: () => void
  /** Mesa de 3: o Calcular mão abre direto na Han e Fu, com os pagamentos do Sanma. */
  sanma?: boolean
}) {
  const { t, numero } = useI18n()
  // No MCR os pontos são pequenos: sem 00 e 000, com − e + maiores.
  const comZeros = useModoJogoAtual() !== 'mcr'
  const textoInicial = inicial === null ? '' : String(inicial)
  const [expressao, setExpressaoCrua] = useState(textoInicial)
  // Enquanto ninguém mexeu, o primeiro dígito troca o valor inteiro.
  const [mexeu, setMexeu] = useState(false)
  const setExpressao = (nova: string) => {
    // Tecla que não fez nada (00 no início) não gasta a troca do valor.
    if (nova === expressao) return
    setExpressaoCrua(nova)
    setMexeu(true)
  }
  const digitarTecla = (digitos: string) => {
    const nova = digitarSobre(expressao, digitos, !mexeu)
    setExpressao(nova)
    // O mesmo dígito que já estava (0 sobre 0) também conta como digitado.
    if (/^[1-9]|^0$/.test(digitos)) setMexeu(true)
  }
  /** De onde a conta sai: o visor ou, intocado e vazio, os pontos de partida. */
  const inicioDaConta = () =>
    !mexeu && expressao === '' && baseDaConta !== undefined ? String(baseDaConta) : expressao
  const somarNoVisor = () => setExpressao(operar(inicioDaConta(), '+'))
  const [saiu, setSaiu] = useState(!!saiuInicial)
  const [penalizando, setPenalizando] = useState(false)
  /** Visor tocado: vira campo e chama o teclado do sistema. */
  const [editando, setEditando] = useState(false)
  const campo = useRef<HTMLInputElement | null>(null)
  // Outro jogador: a conta recomeça com os pontos dele.
  const [cadeiraAtual, setCadeiraAtual] = useState(cadeira)
  if (cadeiraAtual !== cadeira) {
    setCadeiraAtual(cadeira)
    setExpressaoCrua(textoInicial)
    setSaiu(!!saiuInicial)
    setMexeu(false)
    setEditando(false)
  }
  /** Calcular mão aberto: pedras ou, deslizando para a direita, a Han e Fu. */
  const [calculandoMao, setCalculandoMao] = useState<'pedras' | 'hanFu' | null>(null)
  /** Mãozinha do deslize: na tela, saindo (animação) ou já vista. */
  const [dicaHanFu, setDicaHanFu] = useState<'visivel' | 'saindo' | null>(() =>
    armazenamentoLocal.ler(CHAVE_DICA_HAN_FU) ? null : 'visivel',
  )
  // Qualquer toque (pôr uma pedra, deslizar) manda a mãozinha embora, sem segurar o toque.
  useEffect(() => {
    if (calculandoMao !== 'pedras' || dicaHanFu !== 'visivel') return
    const aoTocar = () => {
      armazenamentoLocal.gravar(CHAVE_DICA_HAN_FU, '1')
      setDicaHanFu('saindo')
    }
    document.addEventListener('pointerdown', aoTocar, true)
    return () => document.removeEventListener('pointerdown', aoTocar, true)
  }, [calculandoMao, dicaHanFu])
  const comCalculadora = calculandoMao !== null
  useEffect(() => {
    if (!comCalculadora) return
    aoMostrarCalculadora?.(true)
    return () => aoMostrarCalculadora?.(false)
  }, [comCalculadora, aoMostrarCalculadora])
  // Na Han e Fu, a esquerda volta para a folha de pontos.
  useDeslizeHorizontal({
    ativo: calculandoMao === 'hanFu',
    aoDeslizarEsquerda: () => setCalculandoMao(null),
  })
  const usarMao = (calculado: ResultadoCalculoParaCenterpiece) => {
    setExpressao(inserirValor(inicioDaConta(), ganhoDaMao(calculado, sanma ? 3 : 4)))
    setCalculandoMao(null)
  }
  const resultado = avaliar(expressao)
  const conta = temOperacao(expressao)
  // O W.O. guarda os pontos da saída: sem eles não confirma.
  const faltamPontos = saiu && resultado === null

  const textoExpressao = partesDaExpressao(expressao)
    .map((parte) => (typeof parte === 'number' ? numero(parte) : parte === '-' ? '−' : '+'))
    .join(' ')
    // "-" no começo é o sinal do número, colado nele.
    .replace(/^− /, '−')

  // Enter só aciona o botão em foco quando a pessoa chegou nele pelo Tab. Depois de
  // tocar numa tecla, o foco fica nela e o Enter repetiria o dígito em vez de dar OK.
  const focoPorTab = useRef(false)
  const aoTeclar = useRef<(evento: KeyboardEvent) => void>(() => {})
  aoTeclar.current = (evento) => {
    if (calculandoMao || evento.defaultPrevented) return
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return
    const alvo = evento.target as HTMLElement
    // Fora da folha (ex.: o Enter que acabou de abri-la): não é com ela.
    if (alvo !== document.body && !alvo.closest('.cpt-modal')) return
    if (evento.key === 'Tab') {
      focoPorTab.current = true
      return
    }
    if (evento.key === 'Enter') {
      if (evento.repeat || (focoPorTab.current && alvo.closest('button'))) return
      evento.preventDefault()
      if (!faltamPontos) aoConfirmar(resultado, saiu, true)
      return
    }
    // No campo do visor quem trata os caracteres é o onChange.
    if (alvo.matches('input, textarea')) return
    if (/^\d$/.test(evento.key)) digitarTecla(evento.key)
    else if (evento.key === '+') somarNoVisor()
    else if (evento.key === '-') setExpressao(operar(expressao, '-'))
    else if (evento.key === 'Backspace') setExpressao(apagar(expressao))
    else return
    evento.preventDefault()
    focoPorTab.current = false
  }
  useEffect(() => {
    const ouvir = (evento: KeyboardEvent) => aoTeclar.current(evento)
    const esquecerTab = () => {
      focoPorTab.current = false
    }
    window.addEventListener('keydown', ouvir)
    window.addEventListener('pointerdown', esquecerTab, true)
    return () => {
      window.removeEventListener('keydown', ouvir)
      window.removeEventListener('pointerdown', esquecerTab, true)
    }
  }, [])

  // O foco precisa acontecer dentro do toque para o iPhone abrir o teclado.
  const editarNoTeclado = () => {
    flushSync(() => setEditando(true))
    campo.current?.focus()
  }

  const navegar = (passo: 1 | -1) =>
    aoNavegar?.(passo, mexeu ? resultado : undefined, saiu && !faltamPontos)

  // Deslize bem mais horizontal que vertical, como nas folhas de regras.
  const inicioToque = useRef<{ x: number; y: number } | null>(null)
  const propsToque = aoNavegar
    ? {
        onTouchStart: (evento: TouchEvent) => {
          const toque = evento.touches[0]
          inicioToque.current =
            evento.touches.length === 1 && toque && !toqueIgnorado(evento.target)
              ? { x: toque.clientX, y: toque.clientY }
              : null
        },
        onTouchEnd: (evento: TouchEvent) => {
          const comeco = inicioToque.current
          inicioToque.current = null
          const toque = evento.changedTouches[0]
          if (!comeco || !toque) return
          const deltaX = toque.clientX - comeco.x
          const deltaY = toque.clientY - comeco.y
          if (Math.abs(deltaX) < 60 || Math.abs(deltaX) < Math.abs(deltaY) * 1.5) return
          navegar(deltaX < 0 ? 1 : -1)
        },
      }
    : {}

  // Um botão só para o que marca a pessoa: W.O. e multas.
  const tituloMultas = t(saiuInicial === undefined ? 'match.penalties.title' : 'match.penalties.withWo')
  const desconto = penalidade
    ? penalidade.multa + (penalidade.atraso ? penalidade.atraso.minutos * penalidade.atraso.porMinuto : 0)
    : 0
  const marcas = [
    saiu && t('match.leftGame.tag'),
    desconto > 0 && `−${numero(desconto)}`,
  ]
    .filter(Boolean)
    .join(' · ')

  const tecla = (rotulo: string, falado: string, acao: () => void, classe = '') => (
    <button type="button" className={`cpt-tecla${classe}`} aria-label={falado} onClick={acao}>
      {rotulo}
    </button>
  )

  if (comCalculadora) {
    // O CSS das calculadoras conta com elas como filhas diretas do `main`.
    return createPortal(
      // As modais das calculadoras não são do registro.
      <ContextoLinhaModal.Provider value={null}>
        <PaginaCalculadoraMao
          visivel={calculandoMao === 'pedras'}
          aoUsarResultado={usarMao}
          aoSairDaTela={() => setCalculandoMao(null)}
          aoIrParaTelaAnterior={() => setCalculandoMao('hanFu')}
        />
        {calculandoMao === 'pedras' && dicaHanFu && (
          <div
            className={`cpt-dica-deslize${dicaHanFu === 'saindo' ? ' cpt-dica-deslize--saindo' : ''}`}
            role="status"
            onAnimationEnd={(evento) => {
              if (dicaHanFu === 'saindo' && evento.target === evento.currentTarget) setDicaHanFu(null)
            }}
          >
            <i className="fas fa-hand-pointer cpt-dica-deslize__mao" aria-hidden="true" />
            <span className="sr-only">{t('tournament.points.swipeToHanFu')}</span>
          </div>
        )}
        {calculandoMao === 'hanFu' && (
          <>
            <TituloTela
              titulo={t('menu.quickCalculatorShort')}
              aoVoltar={() => setCalculandoMao(null)}
            />
            <PaginaCalculadoraHanFu
              comSeletores
              rotuloUsar={t('tournament.points.useHand')}
              variante={sanma ? 'sanma' : undefined}
              aoUsarResultado={usarMao}
            />
          </>
        )}
      </ContextoLinhaModal.Provider>,
      document.querySelector('main.conteudo-principal') ?? document.body,
    )
  }

  return (
    <>
      <Modal
        titulo={
          <span className="cpt-titulo">
            {!semVento && <span aria-hidden="true">{KANJI_VENTO[ORDEM_VENTOS[cadeira]]} </span>}
            {nome}
          </span>
        }
        aoFechar={aoFechar}
        rotuloFechar={t('actions.close')}
        tamanho="pequena"
        className="cpt-modal"
        acoes={
          aoNavegar && (
            <>
              <button
                type="button"
                className="modal-acao"
                aria-label={t('tournament.points.previousPlayer')}
                title={t('tournament.points.previousPlayer')}
                onClick={() => navegar(-1)}
              >
                <i className="fas fa-chevron-left" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="modal-acao"
                aria-label={t('tournament.points.nextPlayer')}
                title={t('tournament.points.nextPlayer')}
                onClick={() => navegar(1)}
              >
                <i className="fas fa-chevron-right" aria-hidden="true" />
              </button>
            </>
          )
        }
        rodape={
          <button
            type="button"
            className="btn-primario cpt-ok"
            disabled={faltamPontos}
            onClick={() => aoConfirmar(resultado, saiu)}
          >
            {t('tournament.points.ok')}
          </button>
        }
      >
        <div className="cpt-corpo" {...propsToque}>
          <div className="cpt-visor" aria-live="polite" aria-atomic="true">
            <span className="cpt-linha-topo">
              {faltamPontos ? (
                <span className="cpt-soma cpt-soma--aviso">{t('match.leftGame.needPoints')}</span>
              ) : (
                textoSoma && <span className="cpt-soma">{textoSoma(resultado, saiu)}</span>
              )}
              <span className="cpt-expressao">{conta ? `${textoExpressao} =` : ' '}</span>
            </span>
            {editando ? (
              <input
                ref={campo}
                className={`cpt-resultado cpt-campo${resultado !== null && resultado < 0 ? ' cpt-negativo' : ''}`}
                {...PROPS_TECLADO_COM_SINAL}
                autoComplete="off"
                enterKeyHint="done"
                aria-label={t('tournament.points.typeFor', { name: nome })}
                placeholder="0"
                value={expressao}
                onChange={(evento) => {
                  const texto = evento.target.value
                  setExpressao(digitadoSobre(expressao, texto, !mexeu))
                  setMexeu(true)
                }}
                onBlur={() => setEditando(false)}
              />
            ) : (
              <>
                <span
                  className={`cpt-resultado${resultado !== null && resultado < 0 ? ' cpt-negativo' : ''}${expressao === '' ? ' cpt-resultado--vazio' : ''}`}
                >
                  {resultado === null ? (expressao === '-' ? '−' : '0') : numero(resultado)}
                </span>
                <button
                  type="button"
                  className="cpt-visor-toque"
                  aria-label={t('tournament.points.typeFor', { name: nome })}
                  onClick={editarNoTeclado}
                />
              </>
            )}
          </div>

          {penalidade && (
            <button
              type="button"
              className={`btn-contorno cpt-calcular cpt-wo${marcas ? ' cpt-wo--ativo' : ''}`}
              aria-haspopup="dialog"
              aria-label={[tituloMultas, marcas].filter(Boolean).join(', ')}
              onClick={() => setPenalizando(true)}
            >
              <i className="fas fa-gavel" aria-hidden="true" /> {marcas || tituloMultas}
            </button>
          )}
          {pontosIniciais !== undefined && (
            <button
              type="button"
              className="btn-contorno cpt-calcular cpt-inicial"
              aria-label={t('tournament.points.startingPointsHelp', { points: numero(pontosIniciais) })}
              onClick={() => setExpressao(String(pontosIniciais))}
            >
              <i className="fas fa-flag-checkered" aria-hidden="true" />{' '}
              {t('tournament.points.startingPoints', { points: numero(pontosIniciais) })}
            </button>
          )}
          <button
            type="button"
            className="btn-contorno cpt-calcular"
            onClick={() =>
              aoCalcularMao ? aoCalcularMao(mexeu ? resultado : undefined) : setCalculandoMao(sanma ? 'hanFu' : 'pedras')
            }
          >
            <i className="fas fa-calculator" aria-hidden="true" />{' '}
            {t('tournament.points.calculateHand')}
          </button>

          <div className={`cpt-teclado${comZeros ? '' : ' cpt-teclado--sem-zeros'}`}>
            {tecla('C', t('tournament.points.clear'), () => setExpressao(''), ' cpt-tecla--acao')}
            {tecla(
              '⌫',
              t('tournament.points.backspace'),
              () => setExpressao(apagar(expressao)),
              ' cpt-tecla--acao cpt-tecla--apagar',
            )}
            {tecla(
              '−',
              t('tournament.points.minus'),
              () => setExpressao(operar(expressao, '-')),
              ' cpt-tecla--op cpt-tecla--menos',
            )}
            {tecla(
              '+',
              t('tournament.points.plus'),
              somarNoVisor,
              ' cpt-tecla--op cpt-tecla--mais',
            )}
            {DIGITOS.map((digito) => (
              <button
                key={digito}
                type="button"
                className="cpt-tecla"
                onClick={() => digitarTecla(digito)}
              >
                {digito}
              </button>
            ))}
            {tecla(
              '=',
              t('tournament.points.equals'),
              () => setExpressao(resolver(expressao)),
              ' cpt-tecla--igual',
            )}
            {tecla('0', '0', () => digitarTecla('0'), ' cpt-tecla--zero')}
            {comZeros && tecla('00', t('tournament.points.hundred'), () => digitarTecla('00'))}
            {comZeros && tecla('000', t('tournament.points.thousand'), () => digitarTecla('000'))}
          </div>
        </div>
      </Modal>
      {penalizando && penalidade && (
        <ModalPenalidades
          titulo={`${tituloMultas} · ${nome}`}
          inicial={penalidade.digitada}
          wo={saiuInicial === undefined ? undefined : saiu ? 'saiu' : 'nao'}
          valorChombo={penalidade.valorChombo}
          atraso={penalidade.atraso}
          aoSalvar={(digitada, wo, minutos) => {
            penalidade.aoSalvar(digitada, minutos)
            setSaiu(wo === 'saiu')
            setPenalizando(false)
          }}
          aoFechar={() => setPenalizando(false)}
        />
      )}
    </>
  )
}
