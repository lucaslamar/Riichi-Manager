import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { usePreferencias } from '@/compartilhado/preferencias/PreferenciasProvider'
import './botao-fechar-aviso.css'

/** Fechar do aviso curto. Só aparece com Tempo dos avisos em "Até eu fechar". */
export default function BotaoFecharAviso({ aoFechar }: { aoFechar: () => void }) {
  const { t } = useI18n()
  const { tempoAvisos } = usePreferencias()
  if (tempoAvisos !== 'manual') return null
  return (
    <button type="button" className="fechar-aviso" aria-label={t('actions.close')} onClick={aoFechar}>
      <i className="fas fa-xmark" aria-hidden="true" />
    </button>
  )
}
