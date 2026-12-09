import { useI18n } from '@/compartilhado/i18n/I18nProvider'

/** As 3 estrelas do nível, cheias até `estrelas`. O leitor de tela ouve "2 de 3 estrelas". */
export function EstrelasQuiz({ estrelas, grande = false }: { estrelas: number; grande?: boolean }) {
  const { t, numero } = useI18n()
  return (
    <span
      className={`quiz-estrelas${grande ? ' quiz-estrelas--grande' : ''}`}
      role="img"
      aria-label={t('quiz.stars', { n: numero(estrelas) })}
    >
      {[1, 2, 3].map((estrela) => (
        <i key={estrela} className={`fas fa-star${estrela <= estrelas ? ' cheia' : ''}`} aria-hidden="true" />
      ))}
    </span>
  )
}
