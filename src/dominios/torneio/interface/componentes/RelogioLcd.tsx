import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react'
import { manterTelaAcesa } from '@/compartilhado/adaptadores/telaAcesa'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useMediaQuery } from '@/compartilhado/interface/hooks/useMediaQuery'
import { ACRESCIMO_SEGUNDOS } from '../../logica/configuracao'
import {
  ALERTA_SEGUNDOS,
  acabou,
  acrescentar,
  estaRodando,
  formatarRelogio,
  fracaoRestante,
  iniciar,
  pausar,
  segundosCorridos,
  segundosRestantes,
} from '../../logica/relogio'
import type { Relogio } from '../../logica/tipos'
import { useAlarmeRelogio } from '../hooks/useAlarmeRelogio'
import { useSomRelogio } from '../hooks/useSomRelogio'

const DURACAO_ACRESCIMO_MS = 1200
const DESLIZE_PARA_FECHAR_PX = 80

/**
 * Relógio da rodada em visor de LCD. Um componente só para o PC e o celular, com o
 * tempo sempre calculado a partir do `iniciadoEm` do relógio (nada de contar com
 * setInterval). No PC o visor inicia e pausa. No celular o toque no visor abre a tela
 * cheia, e uma barra fina aparece no topo quando o visor sai da tela.
 */
export default function RelogioLcd({
  rodada,
  relogio,
  agora,
  somenteLeitura,
  aoSalvar,
  crescente = false,
}: {
  rodada: number
  relogio: Relogio
  /** Instante atual, atualizado pela tela enquanto algum relógio corre. */
  agora: number
  somenteLeitura: boolean
  aoSalvar: (relogio: Relogio) => void
  /** Cronômetro (Clube): conta para cima, sem tempo-limite, sem alarme do fim e sem o +5. */
  crescente?: boolean
}) {
  const { t } = useI18n()
  const noPc = useMediaQuery('(min-width: 1024px) and (hover: hover) and (pointer: fine)')
  const segundos = crescente ? Math.floor(segundosCorridos(relogio, agora)) : segundosRestantes(relogio, agora)
  const rodando = estaRodando(relogio)
  const esgotado = !crescente && acabou(relogio, agora)
  const alerta = !crescente && !esgotado && segundos <= ALERTA_SEGUNDOS
  const tempo = formatarRelogio(segundos)
  const estado = esgotado ? ' lcd--esgotado' : alerta ? ' lcd--alerta' : ''
  const estilo = { '--fracao': crescente ? 1 : fracaoRestante(relogio, agora) } as CSSProperties

  const [acrescimo, setAcrescimo] = useState(false)
  const [telaCheia, setTelaCheia] = useState(false)
  const [visorFora, setVisorFora] = useState(false)
  const [topoMini, setTopoMini] = useState(0)
  const visor = useRef<HTMLDivElement>(null)

  const alternar = () => aoSalvar(rodando ? pausar(relogio, Date.now()) : iniciar(relogio, Date.now()))
  const maisCinco = () => {
    aoSalvar(acrescentar(relogio, ACRESCIMO_SEGUNDOS))
    setAcrescimo(true)
  }

  useEffect(() => {
    if (!acrescimo) return
    const espera = window.setTimeout(() => setAcrescimo(false), DURACAO_ACRESCIMO_MS)
    return () => window.clearTimeout(espera)
  }, [acrescimo])

  useAlarmeRelogio(relogio, agora, crescente)
  const { mudo, alternarSom } = useSomRelogio(crescente ? 'cronometro' : 'timer')

  // Barra mini do celular: aparece quando o visor normal sai da tela.
  useEffect(() => {
    const alvo = visor.current
    if (noPc || !alvo || typeof IntersectionObserver === 'undefined') return
    // Abaixo do cabeçalho preso do app: conta como fora quando o visor some atrás dele.
    const cabecalho = Math.round(document.querySelector('.cabecalho-principal')?.getBoundingClientRect().bottom ?? 0)
    setTopoMini(cabecalho)
    const observador = new IntersectionObserver(([entrada]) => setVisorFora(!entrada.isIntersecting), {
      rootMargin: `-${cabecalho}px 0px 0px 0px`,
    })
    observador.observe(alvo)
    return () => observador.disconnect()
  }, [noPc])

  // Tela cheia: mantém a tela acesa (onde der) e fecha com Esc.
  useEffect(() => {
    if (!telaCheia) return
    const soltar = manterTelaAcesa()
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setTelaCheia(false)
    }
    document.addEventListener('keydown', aoTeclar)
    return () => {
      soltar()
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [telaCheia])

  // Leitor de tela: avisa a cada minuto e, nos últimos 10 s, a cada segundo.
  const anuncio = crescente
    ? t('match.club.clockElapsed', { count: Math.floor(segundos / 60) })
    : esgotado
    ? t('tournament.tables.timeUp')
    : segundos <= 10
      ? t('tournament.clock.secondsLeft', { count: segundos })
      : t('tournament.clock.minutesLeft', { count: Math.ceil(segundos / 60) })

  const rotuloMaisCinco = `+5 min, ${t('tournament.tables.addTimeAll')}`
  const rotuloAlternar = t(rodando ? 'tournament.tables.pause' : 'tournament.tables.start')
  const iconeAlternar = `fas ${rodando ? 'fa-pause' : 'fa-play'}`
  const botaoSom = (classe?: string) => {
    const rotulo = t(mudo ? 'tournament.clock.soundOn' : 'tournament.clock.soundOff')
    return (
      <button type="button" className={classe} aria-label={rotulo} title={rotulo} onClick={alternarSom}>
        <i className={`fas ${mudo ? 'fa-volume-xmark' : 'fa-volume-high'}`} aria-hidden="true" />
      </button>
    )
  }
  const inicioToque = useRef<number | null>(null)

  return (
    <>
      <div className={`lcd${estado}`} style={estilo}>
        <div className="lcd-visor" ref={visor}>
          <button
            type="button"
            className="lcd-tempo"
            disabled={somenteLeitura && noPc}
            onClick={noPc ? alternar : () => setTelaCheia(true)}
          >
            <span className="lcd-rodada">{t('tournament.tables.round', { round: rodada })}</span>
            <span className="lcd-digitos" role="timer">
              {tempo}
            </span>
            {/* O nome lido começa pelo que se vê: rodada, tempo e o que o toque faz. */}
            <span className="sr-only">, {noPc ? rotuloAlternar : t('tournament.clock.openFullscreen')}</span>
          </button>
          <span className="lcd-botoes">
            {botaoSom('lcd-alternar lcd-som')}
            <button
              type="button"
              className="lcd-alternar"
              disabled={somenteLeitura || esgotado}
              aria-label={rotuloAlternar}
              title={rotuloAlternar}
              onClick={alternar}
            >
              <i className={iconeAlternar} aria-hidden="true" />
            </button>
          </span>
          {acrescimo && (
            <span className="lcd-acrescimo" aria-hidden="true">
              +5:00
            </span>
          )}
        </div>
        {!crescente && (
          <button
            type="button"
            className="lcd-mais"
            disabled={somenteLeitura}
            aria-label={rotuloMaisCinco}
            title={t('tournament.tables.addTimeAll')}
            onClick={maisCinco}
          >
            +5{' '}
            <small>min</small>
          </button>
        )}
        <span className="sr-only" aria-live="polite">
          {anuncio}
        </span>
      </div>

      {esgotado && <p className="trn-tempo-acabou">{t('tournament.tables.timeUp')}</p>}

      {!noPc && visorFora && !telaCheia && (
        <div className={`lcd-mini${estado}`} style={{ ...estilo, top: topoMini + 6 }}>
          <button
            type="button"
            className="lcd-mini-tempo"
            aria-label={t('tournament.clock.openFullscreen')}
            onClick={() => setTelaCheia(true)}
          >
            <span>{t('tournament.clock.roundShort', { round: rodada })}</span>
            <strong>{tempo}</strong>
          </button>
          <button
            type="button"
            className="lcd-mini-botao"
            disabled={somenteLeitura || esgotado}
            aria-label={rotuloAlternar}
            onClick={alternar}
          >
            <i className={iconeAlternar} aria-hidden="true" />
          </button>
          {!crescente && (
            <button
              type="button"
              className="lcd-mini-botao"
              disabled={somenteLeitura}
              aria-label={rotuloMaisCinco}
              onClick={maisCinco}
            >
              +5
            </button>
          )}
        </div>
      )}

      {telaCheia && (
        <div
          className={`lcd-tela-cheia${estado}`}
          style={estilo}
          role="dialog"
          aria-modal="true"
          aria-label={t('tournament.tables.round', { round: rodada })}
          onTouchStart={(evento: TouchEvent) => {
            inicioToque.current = evento.touches[0]?.clientY ?? null
          }}
          onTouchEnd={(evento: TouchEvent) => {
            const inicio = inicioToque.current
            const fim = evento.changedTouches[0]?.clientY
            if (inicio !== null && fim !== undefined && fim - inicio > DESLIZE_PARA_FECHAR_PX) setTelaCheia(false)
            inicioToque.current = null
          }}
        >
          <button
            type="button"
            className="lcd-tela-cheia-fechar"
            aria-label={t('actions.close')}
            onClick={() => setTelaCheia(false)}
          >
            <i className="fas fa-xmark" aria-hidden="true" />
          </button>
          <span className="lcd-rodada">{t('tournament.tables.round', { round: rodada })}</span>
          <span className="lcd-tela-cheia-digitos">{tempo}</span>
          {esgotado && <p className="lcd-tela-cheia-aviso">{t('tournament.tables.timeUp')}</p>}
          <div className="lcd-tela-cheia-controles">
            {botaoSom()}
            <button type="button" disabled={somenteLeitura || esgotado} aria-label={rotuloAlternar} onClick={alternar}>
              <i className={iconeAlternar} aria-hidden="true" />
            </button>
            {!crescente && (
              <button
                type="button"
                disabled={somenteLeitura}
                aria-label={rotuloMaisCinco}
                onClick={maisCinco}
              >
                +5 <small>min</small>
              </button>
            )}
          </div>
          {acrescimo && (
            <span className="lcd-acrescimo" aria-hidden="true">
              +5:00
            </span>
          )}
        </div>
      )}
    </>
  )
}
