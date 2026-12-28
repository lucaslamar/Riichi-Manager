import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import './voltar-ao-sumario.css'

/** Fim de uma seção longa: leva de volta aos links do topo. */
export default function VoltarAoSumario({ aoVoltar }: { aoVoltar: () => void }) {
  const { t } = useI18n()
  return (
    <button type="button" className="voltar-ao-sumario" onClick={aoVoltar}>
      <i className="fas fa-arrow-up" aria-hidden="true" /> {t('pocketGuide.backToSummary')}
    </button>
  )
}
