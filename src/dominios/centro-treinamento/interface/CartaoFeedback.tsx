import { useEffect, useMemo, useRef } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { rotuloShanten } from '@/dominios/analisador-descarte/interface/rotulos'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import { formaDaEspera, pedrasUteis, SEQUENCIA_DO_BONUS } from '../logica/sessao'
import type { PerguntaTreino } from '../logica/tipos'
import type { RespostaDada } from './useTreino'

/**
 * Correção depois de cada resposta: certo ou errado, o XP, a resposta certa e as
 * pedras úteis da mão com quantas restam (as esperas, quando está em tenpai). Nas
 * Esperas, a forma da espera, e a correção pedra a pedra fica no próprio teclado.
 */
export function CartaoFeedback({
  pergunta,
  resposta,
  aoAvancar,
}: {
  pergunta: PerguntaTreino
  resposta: RespostaDada
  aoAvancar: () => void
}) {
  const { t } = useI18n()
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const uteis = useMemo(() => pedrasUteis(pergunta.mao), [pergunta.mao])
  const totalUteis = uteis.reduce((soma, { restantes }) => soma + restantes, 0)
  const tenpai = pergunta.tipo === 'esperas' || pergunta.resposta === 0
  const forma = useMemo(() => (pergunta.tipo === 'esperas' ? formaDaEspera(pergunta.mao) : null), [pergunta])

  useEffect(() => {
    tituloRef.current?.focus()
  }, [])

  return (
    <section className={`treino-feedback ${resposta.certa ? 'certa' : 'errada'}`} aria-labelledby="treino-feedback-titulo">
      <header className="treino-feedback-topo">
        <h3 id="treino-feedback-titulo" ref={tituloRef} tabIndex={-1}>
          <i className={`fas ${resposta.certa ? 'fa-circle-check' : 'fa-circle-xmark'}`} aria-hidden="true" />{' '}
          {t(resposta.certa ? 'training.feedback.right' : 'training.feedback.wrong')}
        </h3>
        {resposta.certa && (
          <span className="treino-xp">
            {resposta.xp > 0 ? t('training.feedback.xp', { n: resposta.xp }) : t('training.feedback.xpCap')}
          </span>
        )}
      </header>

      {resposta.bonus > 0 && (
        <p className="treino-bonus">
          <i className="fas fa-fire" aria-hidden="true" />{' '}
          {t('training.feedback.streakBonus', { xp: resposta.bonus, n: SEQUENCIA_DO_BONUS })}
        </p>
      )}
      {pergunta.tipo === 'shanten' && (
        <p>
          {t('training.feedback.answer', { answer: rotuloShanten(t, pergunta.resposta) })}
          {' · '}
          {t('training.feedback.closest', { form: t(`training.forms.${pergunta.forma}`) })}
        </p>
      )}
      {pergunta.tipo === 'esperas' && (
        <>
          {forma && <p>{t('discardAnalyzer.wait', { forma: t(`discardAnalyzer.forms.${forma}`) })}</p>}
          {!resposta.certa && <p className="treino-feedback-legenda">{t('training.feedback.keyboardLegend')}</p>}
        </>
      )}
      {pergunta.tipo === 'ukeire' && !resposta.certa && (
        <p className="treino-feedback-legenda">{t('training.feedback.keyboardLegendUseful')}</p>
      )}

      <p className="treino-feedback-rotulo">
        {t(tenpai ? 'training.feedback.waits' : 'training.feedback.useful', {
          kinds: uteis.length,
          tiles: totalUteis,
        })}
      </p>
      <ul className="treino-uteis">
        {uteis.map(({ pedra, restantes }) => (
          <li key={pedra} aria-label={t('training.feedback.remaining', { tile: nomePedraAcessivel(pedra), n: restantes })}>
            <PedraYaku pedra={pedra} />
            <span aria-hidden="true">×{restantes}</span>
          </li>
        ))}
      </ul>

      <button type="button" className="treino-botao-principal" onClick={aoAvancar}>
        {t('training.feedback.next')}
      </button>
    </section>
  )
}
