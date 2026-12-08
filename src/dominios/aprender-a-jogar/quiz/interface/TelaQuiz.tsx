import { useEffect, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import type { BancoQuiz, PerguntaQuiz } from '../logica/banco'
import { carregarBancoQuiz } from '../persistencia/carregarBanco'
import { SessaoQuiz } from './SessaoQuiz'
import '@/dominios/centro-treinamento/interface/treino.css'
import './quiz.css'

type Carga = { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; banco: BancoQuiz }

interface Rodada {
  titulo: string
  perguntas: PerguntaQuiz[]
}

/** A lista volta pelo deslize só quando está à vista (a rodada tem o seu). */
function VoltarPorDeslize({ aoVoltar }: { aoVoltar: () => void }) {
  useVoltarPorDeslize(aoVoltar)
  return null
}

/**
 * Tela do Quiz, aberta pelo cartão do Aprender: os capítulos com os seus
 * níveis, e tocar num nível começa a rodada no lugar da lista.
 */
export function TelaQuiz({ aoSair }: { aoSair: () => void }) {
  const { t, numero } = useI18n()
  const [tentativa, setTentativa] = useState(0)
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' })
  const [rodada, setRodada] = useState<Rodada | null>(null)

  useEffect(() => {
    let ativo = true
    setCarga({ estado: 'carregando' })
    carregarBancoQuiz()
      .then((banco) => ativo && setCarga({ estado: 'pronto', banco }))
      .catch(() => ativo && setCarga({ estado: 'erro' }))
    return () => {
      ativo = false
    }
  }, [tentativa])

  if (rodada) return <SessaoQuiz {...rodada} aoSair={() => setRodada(null)} />

  return (
    <section className="ptd-inicio treino quiz">
      <VoltarPorDeslize aoVoltar={aoSair} />
      <TituloTela titulo={t('learnHub.quiz')} aoVoltar={aoSair} />
      {carga.estado === 'carregando' && <p role="status">{t('quiz.loading')}</p>}
      {carga.estado === 'erro' && (
        <div className="quiz-erro" role="alert">
          <p>{t('quiz.error')}</p>
          <button type="button" className="treino-botao-principal" onClick={() => setTentativa(tentativa + 1)}>
            {t('daily.retry')}
          </button>
        </div>
      )}
      {carga.estado === 'pronto' &&
        carga.banco.capitulos.map((capitulo) => (
          <section key={capitulo.id} className="quiz-capitulo" aria-labelledby={`quiz-capitulo-${capitulo.id}`}>
            <h2 id={`quiz-capitulo-${capitulo.id}`}>
              <span className="quiz-capitulo__numero">{t('quiz.chapter', { n: numero(capitulo.id) })}</span>
              {capitulo.titulo}
            </h2>
            <p className="quiz-capitulo__descricao">{capitulo.descricao}</p>
            <ul className="quiz-niveis">
              {capitulo.niveis.map((nivel) => (
                <li key={nivel.id}>
                  <button
                    type="button"
                    className="quiz-nivel"
                    onClick={() => setRodada({ titulo: `${nivel.id} · ${nivel.titulo}`, perguntas: nivel.perguntas })}
                  >
                    <span className="quiz-nivel__id">{nivel.id}</span>
                    <span className="quiz-nivel__titulo">
                      <strong>{nivel.titulo}</strong>
                      <span>{t('quiz.questions', { n: numero(nivel.perguntas.length) })}</span>
                    </span>
                    <i className="fas fa-chevron-right quiz-nivel__seta" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </section>
  )
}
