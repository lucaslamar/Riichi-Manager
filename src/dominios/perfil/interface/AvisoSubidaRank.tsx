import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { Rank } from '@/dominios/gamificacao/logica/ranks'
import { assinarSubidaRank } from '../persistencia/xpLocal'
import { nomeDoRank } from './nomeRank'
import './aviso-subida-rank.css'

/** Quanto tempo o aviso fica na tela. */
const TEMPO_AVISO = 4000

/**
 * "Você subiu para Adepto 1!": aviso passageiro no topo, por cima de tudo
 * (também do Tutorial, de onde vem o XP hoje). Tocar fecha.
 */
export default function AvisoSubidaRank() {
  const { t } = useI18n()
  const [rank, setRank] = useState<Rank | null>(null)

  useEffect(() => assinarSubidaRank(setRank), [])
  useEffect(() => {
    if (!rank) return
    const tempo = window.setTimeout(() => setRank(null), TEMPO_AVISO)
    return () => window.clearTimeout(tempo)
  }, [rank])

  return createPortal(
    <div className="aviso-subida-rank__regiao" role="status" aria-live="polite">
      {rank && (
        <button
          type="button"
          className="aviso-subida-rank"
          aria-label={`${t('profile.rankUp', { rank: nomeDoRank(rank, t) })} ${t('actions.close')}`}
          onClick={() => setRank(null)}
        >
          <i className="fas fa-medal" aria-hidden="true" />
          <span>{t('profile.rankUp', { rank: nomeDoRank(rank, t) })}</span>
        </button>
      )}
    </div>,
    document.body,
  )
}
