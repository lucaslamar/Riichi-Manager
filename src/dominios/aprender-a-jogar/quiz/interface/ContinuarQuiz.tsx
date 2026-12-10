import { useEffect, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { todosOsNiveis, type BancoQuiz } from '../logica/banco'
import { nivelPassou } from '../logica/progresso'
import { carregarBancoQuiz } from '../persistencia/carregarBanco'
import { useProgressoQuiz } from './useProgressoQuiz'
import '@/dominios/centro-treinamento/interface/treino.css'
import './quiz.css'

/**
 * Cartão do topo do Aprender: quantos níveis do Quiz passaram, a barra e o
 * próximo nível, com o Continuar que abre a lição dele. Sem o banco (carregando
 * ou sem internet), o cartão não aparece e o cartão Quiz continua lá.
 */
export function ContinuarQuiz({ aoAbrir }: { aoAbrir: (nivel?: string) => void }) {
  const { t, numero } = useI18n()
  const progresso = useProgressoQuiz()
  const [banco, setBanco] = useState<BancoQuiz | null>(null)

  useEffect(() => {
    let ativo = true
    carregarBancoQuiz()
      .then((carregado) => ativo && setBanco(carregado))
      .catch(() => undefined)
    return () => {
      ativo = false
    }
  }, [])

  if (!banco) return null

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
        {proximo
          ? t('quiz.continue.next', { nivel: `${proximo.id} · ${proximo.titulo}` })
          : t('quiz.continue.done')}
      </p>
      <button
        type="button"
        className="treino-botao-principal quiz-continuar__botao"
        onClick={() => aoAbrir(proximo?.id)}
      >
        <i className={`fas ${proximo ? 'fa-play' : 'fa-list'}`} aria-hidden="true" />{' '}
        {!proximo ? t('quiz.continue.list') : feitos === 0 ? t('quiz.continue.start') : t('quiz.continue.button')}
      </button>
    </section>
  )
}
