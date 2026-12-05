import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import './desafio.css'
import { tempoCurto } from '../logica/desafio'
import { useHistoricoDesafio } from './useDesafioDia'

/** Cartão do Desafio do dia no Perfil: começar, continuar ou ver o resultado de hoje. */
export function CartaoDesafioDia({ data, aoAbrir }: { data: string; aoAbrir: () => void }) {
  const { t, numero } = useI18n()
  const hoje = useHistoricoDesafio()[data]
  const total = hoje?.total ?? 10

  const situacao = !hoje
    ? t('daily.card.start')
    : hoje.concluido
      ? t('daily.card.done', {
          score: numero(hoje.acertos),
          total: numero(total),
          time: tempoCurto(hoje.tempoMs),
        })
      : t('daily.card.continue', { done: numero(hoje.respostas.length), total: numero(total) })

  return (
    <button
      type="button"
      className="perfil-cartao perfil-desafio perfil-desafio--ativo"
      onClick={aoAbrir}
    >
      <i
        className={`fas ${hoje?.concluido ? 'fa-calendar-check' : 'fa-calendar-day'}`}
        aria-hidden="true"
      />
      <div>
        <strong>{t('profile.dailyChallenge')}</strong>
        <span>{situacao}</span>
      </div>
      <i className="fas fa-chevron-right perfil-desafio-seta" aria-hidden="true" />
    </button>
  )
}
