import { useEffect, useRef } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { TextoComPedras } from '@/compartilhado/interface/TextoComPedras'
import type { PerguntaQuiz } from '../logica/banco'
import { porcentagem, type FimDaRodada, type RespostaQuiz } from '../logica/rodada'
import { EstrelasQuiz } from './EstrelasQuiz'

/**
 * Fim da rodada: acertos e porcentagem, as estrelas do nível, se passou (70%,
 * ou todas certas no Revisar erros)
 * e o XP do fim, uma linha por pergunta (com ícone além da cor), voltar à
 * lista e fazer de novo.
 */
export function ResultadoQuiz({
  perguntas,
  respostas,
  fim,
  aoVoltar,
  aoFazerDeNovo,
}: {
  perguntas: PerguntaQuiz[]
  respostas: RespostaQuiz[]
  fim: FimDaRodada
  aoVoltar: () => void
  aoFazerDeNovo: () => void
}) {
  const { t, numero } = useI18n()
  const tituloRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    tituloRef.current?.focus()
  }, [])
  const acertos = respostas.filter((resposta) => resposta.certa).length
  const situacao = `quiz.result.${{ nivel: 'level', teste: 'test', revisar: 'review' }[fim.tipo]}${fim.passou ? 'Passed' : 'Failed'}`
  // Revisar erros sem erro sobrando não tem o que fazer de novo.
  const podeRepetir = !(fim.tipo === 'revisar' && fim.passou)

  return (
    <section className="quiz-resultado" aria-labelledby="quiz-resultado-titulo">
      <h2 id="quiz-resultado-titulo" ref={tituloRef} tabIndex={-1}>
        {t('quiz.result.title')}
      </h2>
      <p className="quiz-placar-final">
        <strong>{t('quiz.result.score', { correct: numero(acertos), total: numero(respostas.length) })}</strong>
        <span>{t('quiz.result.percent', { n: numero(porcentagem(respostas)) })}</span>
      </p>
      {fim.estrelas !== undefined && <EstrelasQuiz estrelas={fim.estrelas} grande />}
      <p className={`quiz-situacao${fim.passou ? ' passou' : ''}`}>
        <i className={`fas ${fim.passou ? 'fa-circle-check' : 'fa-circle-info'}`} aria-hidden="true" /> {t(situacao)}
      </p>
      {fim.xp > 0 && <p className="treino-xp">{t('training.feedback.xp', { n: fim.xp })}</p>}
      <ol className="quiz-linhas">
        {respostas.map(({ id, certa }) => {
          const pergunta = perguntas.find((item) => item.id === id)
          return (
            <li key={id} className={certa ? 'certa' : 'errada'}>
              <i className={`fas ${certa ? 'fa-circle-check' : 'fa-circle-xmark'}`} aria-hidden="true" />
              <span className="quiz-linhas__texto">{pergunta && <TextoComPedras texto={pergunta.pergunta} />}</span>
              <span className="sr-only">{t(certa ? 'training.feedback.right' : 'training.feedback.wrong')}</span>
            </li>
          )
        })}
      </ol>
      <div className="quiz-resultado-botoes">
        <button type="button" className="treino-botao-principal" onClick={aoVoltar}>
          {t('quiz.result.back')}
        </button>
        {podeRepetir && (
          <button type="button" className="quiz-botao-secundario" onClick={aoFazerDeNovo}>
            <i className="fas fa-rotate-right" aria-hidden="true" /> {t('quiz.result.again')}
          </button>
        )}
      </div>
    </section>
  )
}
