import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { todosOsNiveis, type BancoQuiz } from '../logica/banco'
import { nivelPassou, type ProgressoQuiz } from '../logica/progresso'

/**
 * Cartão do topo da lista do Quiz: quantos níveis passaram, a barra e o
 * próximo nível, com o Continuar que abre a lição dele. Com todos passados, só o aviso.
 */
export function ContinuarQuiz({
  banco,
  progresso,
  aoAbrirNivel,
}: {
  banco: BancoQuiz
  progresso: ProgressoQuiz
  aoAbrirNivel: (id: string) => void
}) {
  const { t, numero } = useI18n()
  const niveis = todosOsNiveis(banco)
  const feitos = niveis.filter((nivel) => nivelPassou(progresso, nivel.id)).length
  const proximo = niveis.find((nivel) => !nivelPassou(progresso, nivel.id))
  const porcento = Math.round((feitos / niveis.length) * 100)

  return (
    <section className="quiz-continuar" aria-labelledby="quiz-continuar-titulo">
      <div className="quiz-continuar__topo">
        <h2 id="quiz-continuar-titulo">{t('quiz.continue.title')}</h2>
        <span>{t('quiz.continue.levels', { n: numero(feitos), total: numero(niveis.length) })}</span>
      </div>
      <div
        className="quiz-progresso__barra"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={porcento}
        aria-label={t('quiz.continue.title')}
      >
        <span style={{ width: `${porcento}%` }} />
      </div>
      <p className="quiz-continuar__proximo">
        {proximo ? t('quiz.continue.next', { nivel: `${proximo.id} · ${proximo.titulo}` }) : t('quiz.continue.done')}
      </p>
      {proximo && (
        <button
          type="button"
          className="treino-botao-principal quiz-continuar__botao"
          onClick={() => aoAbrirNivel(proximo.id)}
        >
          <i className="fas fa-play" aria-hidden="true" />{' '}
          {feitos === 0 ? t('quiz.continue.start') : t('quiz.continue.button')}
        </button>
      )}
    </section>
  )
}
