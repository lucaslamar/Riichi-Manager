import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import type { ResultadoAnalise } from '../logica/tipos'
import { rotuloShanten } from './rotulos'
import './analisador.css'

interface PropsLinhaStatusDescarte {
  resultado: ResultadoAnalise
  aoAbrir: () => void
}

/** "1-shanten perfeito · Melhor descarte: [6m] ›", embaixo da mão. */
export function LinhaStatusDescarte({ resultado, aoAbrir }: PropsLinhaStatusDescarte) {
  const { t } = useI18n()
  const melhor = resultado.opcoes[0]
  const estado = rotuloShanten(t, melhor.shanten, melhor.perfeito)
  const espera = melhor.espera
    ? t('discardAnalyzer.wait', { forma: t(`discardAnalyzer.forms.${melhor.espera.forma}`) })
    : null

  return (
    <button type="button" className="linha-status-descarte" onClick={aoAbrir} aria-label={t('discardAnalyzer.openDetails')}>
      <span className="linha-status-descarte-texto">
        <strong>{estado}</strong>
        {espera && <span> · {espera}</span>}
        <span> · {t('discardAnalyzer.bestDiscard')}:</span>
      </span>
      <span className="linha-status-descarte-pedra">
        <PedraSvg pedra={melhor.pedra} />
      </span>
      <i className="fas fa-chevron-right" aria-hidden="true" />
    </button>
  )
}
