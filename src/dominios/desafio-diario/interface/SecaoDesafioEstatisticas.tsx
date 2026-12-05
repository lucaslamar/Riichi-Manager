import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { dataLocal } from '@/dominios/gamificacao/logica/xp'
import { PainelHistorico } from './PainelHistorico'
import { useHistoricoDesafio } from './useDesafioDia'
import './desafio.css'

/**
 * O Desafio do dia nas estatísticas (spec centro-treinamento.md, Goal 6): o
 * mesmo histórico do resultado do dia, num cartão. Só aparece com algum dia jogado.
 */
export function SecaoDesafioEstatisticas() {
  const { t } = useI18n()
  const historico = useHistoricoDesafio()
  if (Object.keys(historico).length === 0) return null
  return (
    <section className="anl-card">
      <header className="anl-card-topo">
        <i className="fas fa-calendar-day" aria-hidden="true" />
        <h3>{t('daily.history.statsTitle')}</h3>
      </header>
      <PainelHistorico hoje={dataLocal(new Date())} />
    </section>
  )
}
