import { useState } from 'react'
import { compartilharTexto } from '@/compartilhado/adaptadores/compartilhar'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { EstadoSimulador } from '../logica/jogo'
import { quadradosDoResumo, resumoDaMao } from '../logica/resumo'
import { CartaoJogada } from './CartaoJogada'

/**
 * Resumo do fim da mão (spec simulador.md Goal 7): o resultado, as cores, a
 * precisão, as pedras úteis perdidas por turno, o shanten inicial, o XP e a pior
 * decisão com "Rever esta jogada". Embaixo, jogar de novo, nova mão, compartilhar
 * e copiar o código.
 */
export function ResumoMao({
  estado,
  oficial,
  xp,
  shantenInicial,
  codigo,
  temPontuacao,
  aoVerPontos,
  aoRever,
  aoJogarDeNovo,
}: {
  estado: EstadoSimulador
  oficial: boolean
  xp: number
  /** Acertou o shanten antes de começar (null quando a mão já veio pronta). */
  shantenInicial: boolean | null
  codigo: string
  temPontuacao: boolean
  aoVerPontos: () => void
  aoRever: (posicao: number) => void
  aoJogarDeNovo: () => void
}) {
  const { t, idioma, numero } = useI18n()
  const [aviso, setAviso] = useState<string | null>(null)
  const resumo = resumoDaMao(estado)
  const { fim, turnoFinal, pior } = resumo
  const resultado =
    turnoFinal && fim !== 'noten'
      ? t(`training.simulator.summary.${fim}OnTurn`, { n: turnoFinal })
      : t(`training.simulator.end.${fim}`)

  const compartilhar = async () => {
    const texto = `Riichi Manager · ${t('training.modes.simulador.name')} · ${quadradosDoResumo(resumo)} · ${resultado}`
    const enviado = await compartilharTexto(texto)
    setAviso(
      enviado === 'copiado'
        ? t('training.simulator.summary.shared')
        : enviado === 'falhou'
          ? t('training.simulator.summary.shareFailed')
          : null,
    )
  }
  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(codigo)
      setAviso(t('training.simulator.summary.codeCopied', { code: codigo }))
    } catch {
      setAviso(t('training.simulator.summary.codeFailed', { code: codigo }))
    }
  }

  return (
    <section className={`sim-fim ${fim}`} aria-labelledby="sim-resumo-titulo">
      <h2 id="sim-resumo-titulo">{resultado}</h2>
      <p>{t(`training.simulator.end.${fim}Text`)}</p>
      <dl className="sim-resumo-numeros">
        <div className="verde">
          <dt>{t('training.simulator.feedback.verdeLabel')}</dt>
          <dd>
            <span aria-hidden="true">✓ </span>
            {numero(resumo.verdes)}
          </dd>
        </div>
        <div className="amarelo">
          <dt>{t('training.simulator.feedback.amareloLabel')}</dt>
          <dd>
            <span aria-hidden="true">~ </span>
            {numero(resumo.amarelos)}
          </dd>
        </div>
        <div className="vermelho">
          <dt>{t('training.simulator.feedback.vermelhoLabel')}</dt>
          <dd>
            <span aria-hidden="true">✕ </span>
            {numero(resumo.vermelhos)}
          </dd>
        </div>
        <div>
          <dt>{t('training.simulator.summary.precision')}</dt>
          <dd>
            {resumo.precisao === null
              ? '—'
              : resumo.precisao.toLocaleString(idioma, { style: 'percent' })}
          </dd>
        </div>
        <div>
          <dt>{t('training.simulator.summary.lost')}</dt>
          <dd>{resumo.perdidasPorTurno.toLocaleString(idioma, { maximumFractionDigits: 1 })}</dd>
        </div>
        {shantenInicial !== null && (
          <div>
            <dt>{t('training.simulator.summary.initialShanten')}</dt>
            <dd>
              {t(
                shantenInicial
                  ? 'training.simulator.summary.gotIt'
                  : 'training.simulator.summary.missed',
              )}
            </dd>
          </div>
        )}
      </dl>
      <p className={oficial ? 'treino-xp' : 'treino-feedback-legenda'}>
        {oficial
          ? t('training.simulator.summary.xp', { n: numero(xp) })
          : t('training.simulator.noXp')}
      </p>

      {pior !== null && (
        <div className="sim-pior">
          <h3>{t('training.simulator.summary.worst')}</h3>
          <ul className="sim-historico">
            <CartaoJogada jogada={estado.jogadas[pior]} numero={pior + 1} />
          </ul>
          <button type="button" className="btn-contorno" onClick={() => aoRever(pior)}>
            <i className="fas fa-backward-step" aria-hidden="true" />{' '}
            {t('training.simulator.summary.review')}
          </button>
        </div>
      )}

      <div className="sim-resumo-acoes">
        {temPontuacao && (
          <button type="button" className="btn-contorno" onClick={aoVerPontos}>
            <i className="fas fa-calculator" aria-hidden="true" />{' '}
            {t('training.simulator.end.seeScore')}
          </button>
        )}
        <button type="button" className="treino-botao-principal" onClick={aoJogarDeNovo}>
          <i className="fas fa-rotate-right" aria-hidden="true" />{' '}
          {t('training.simulator.summary.playAgain')}
        </button>
        <button type="button" className="btn-contorno" onClick={compartilhar}>
          <i className="fas fa-share-nodes" aria-hidden="true" />{' '}
          {t('training.simulator.summary.share')}
        </button>
        <button type="button" className="btn-contorno" onClick={copiarCodigo}>
          <i className="fas fa-hashtag" aria-hidden="true" />{' '}
          {t('training.simulator.summary.copyCode')}
        </button>
      </div>
      <p className="sim-aviso" role="status">
        {aviso}
      </p>
    </section>
  )
}
