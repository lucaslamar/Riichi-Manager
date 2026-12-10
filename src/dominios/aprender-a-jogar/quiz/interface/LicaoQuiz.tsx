import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { FileiraPedras, TextoComPedras } from '@/compartilhado/interface/TextoComPedras'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import type { NivelQuiz } from '../logica/banco'

/**
 * Lição do nível, antes das perguntas: o resumo do tema, os pontos-chave e uma
 * mão de exemplo, com o Começar o quiz no fim. Nível sem lição vai direto às perguntas.
 */
export function LicaoQuiz({
  nivel,
  capitulo,
  aoComecar,
  aoSair,
}: {
  nivel: NivelQuiz
  capitulo: number
  aoComecar: () => void
  aoSair: () => void
}) {
  const { t, numero } = useI18n()
  useVoltarPorDeslize(aoSair)
  const licao = nivel.licao

  return (
    <section className="ptd-inicio treino quiz">
      <TituloTela titulo={t('quiz.lesson.level', { id: nivel.id })} aoVoltar={aoSair} />
      <article className="quiz-licao">
        <header className="quiz-licao__topo">
          <span className="quiz-licao__selo" aria-hidden="true">
            {nivel.id}
          </span>
          <div>
            <span className="quiz-capitulo__numero">{t('quiz.chapter', { n: numero(capitulo) })}</span>
            <h2>{nivel.titulo}</h2>
          </div>
        </header>
        {licao && (
          <>
            <p className="quiz-licao__resumo">
              <TextoComPedras texto={licao.resumo} />
            </p>
            <h3 className="quiz-licao__secao">
              <i className="fas fa-lightbulb" aria-hidden="true" /> {t('quiz.lesson.keyPoints')}
            </h3>
            <ul className="quiz-licao__pontos">
              {licao.pontos.map((ponto) => (
                <li key={ponto}>
                  <TextoComPedras texto={ponto} />
                </li>
              ))}
            </ul>
            {licao.exemplo && (
              <>
                <h3 className="quiz-licao__secao">
                  <i className="fas fa-circle-check" aria-hidden="true" /> {t('quiz.lesson.example')}
                </h3>
                <figure className="quiz-licao__exemplo">
                  <FileiraPedras mao={licao.exemplo.mao} />
                  <figcaption>
                    <TextoComPedras texto={licao.exemplo.legenda} />
                  </figcaption>
                </figure>
              </>
            )}
          </>
        )}
        <button type="button" className="treino-botao-principal quiz-licao__comecar" onClick={aoComecar}>
          <i className="fas fa-play" aria-hidden="true" /> {t('quiz.lesson.start')}
        </button>
      </article>
    </section>
  )
}
