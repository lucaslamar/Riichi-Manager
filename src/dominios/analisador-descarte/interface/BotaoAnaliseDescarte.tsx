import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import './analisador.css'

/** Alvo no cabeçalho da mão, ao lado do chapéu, da engrenagem e da lixeira. */
export function BotaoAnaliseDescarte({ aoAbrir }: { aoAbrir: () => void }) {
  const { t } = useI18n()
  return (
    <button
      className="btn-limpar-mao-cabecalho btn-analise-descarte"
      type="button"
      onClick={aoAbrir}
      aria-label={t('discardAnalyzer.open')}
      title={t('discardAnalyzer.open')}
    >
      <i className="fas fa-bullseye" aria-hidden="true" />
    </button>
  )
}
