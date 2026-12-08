import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { FileiraPedras, TextoComPedras } from '@/compartilhado/interface/TextoComPedras'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { ModalEtapa } from '@/dominios/centro-treinamento/interface/ModalEtapa'
import { ganharXp } from '@/dominios/perfil/persistencia/xpLocal'
import { opcoesNaTela, type PerguntaQuiz } from '../logica/banco'
import type { RespostaQuiz } from '../logica/rodada'
import { eventoDoAcerto } from '../logica/xpQuiz'
import { ResultadoQuiz } from './ResultadoQuiz'
import '@/dominios/centro-treinamento/interface/treino.css'
import './quiz.css'

/** Um número do placar, como no Treino: ícone, valor grande e o rótulo embaixo. */
function ItemPlacar({ icone, valor, rotulo }: { icone: string; valor: string; rotulo: string }) {
  return (
    <span className="treino-placar-item" aria-hidden="true">
      <i className={`fas ${icone}`} />
      <strong>{valor}</strong>
      <span>{rotulo}</span>
    </span>
  )
}

interface PropsRodada {
  titulo: string
  perguntas: PerguntaQuiz[]
  aoSair: () => void
}

/**
 * Uma rodada do Quiz (um nível): uma pergunta por vez, com a mão em fileira e
 * as opções embaralhadas. Responder abre a correção numa folha, como no Treino,
 * com a explicação e o XP. No fim, o resultado da rodada.
 */
function RodadaQuiz({ titulo, perguntas, aoSair, aoFazerDeNovo }: PropsRodada & { aoFazerDeNovo: () => void }) {
  const { t, numero } = useI18n()
  const [indice, setIndice] = useState(0)
  const [respostas, setRespostas] = useState<RespostaQuiz[]>([])
  const [escolhida, setEscolhida] = useState<number | null>(null)
  const [xp, setXp] = useState(0)
  const [terminou, setTerminou] = useState(false)
  const pergunta = perguntas[indice]

  const opcoes = useMemo(
    () =>
      opcoesNaTela(pergunta, {
        verdadeiro: t('quiz.true'),
        falso: t('quiz.false'),
        sim: t('quiz.yes'),
        nao: t('quiz.no'),
      }),
    [pergunta, t],
  )

  const enunciadoRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (terminou) return
    enunciadoRef.current?.focus()
    enunciadoRef.current?.scrollIntoView({ block: 'nearest' })
  }, [indice, terminou])

  const responder = (escolha: number) => {
    if (escolhida !== null) return
    const certa = opcoes[escolha].certa
    setEscolhida(escolha)
    setRespostas([...respostas, { id: pergunta.id, certa }])
    setXp(certa ? ganharXp([eventoDoAcerto(pergunta)]) : 0)
  }

  const avancar = () => {
    if (indice + 1 >= perguntas.length) {
      setTerminou(true)
      return
    }
    setIndice(indice + 1)
    setEscolhida(null)
  }

  const acertos = respostas.filter((resposta) => resposta.certa).length
  const respondida = escolhida !== null
  const acertou = respondida && opcoes[escolhida].certa
  const certa = opcoes.find((opcao) => opcao.certa)

  return (
    <section className="ptd-inicio treino quiz">
      <TituloTela titulo={titulo} aoVoltar={aoSair} />
      {terminou ? (
        <ResultadoQuiz perguntas={perguntas} respostas={respostas} aoVoltar={aoSair} aoFazerDeNovo={aoFazerDeNovo} />
      ) : (
        <>
          <div className="treino-placar" role="status">
            <span className="sr-only">
              {t('quiz.progress', { n: numero(indice + 1), total: numero(perguntas.length) })},{' '}
              {t('training.stats.correct', { correct: numero(acertos), answered: numero(respostas.length) })}
            </span>
            <ItemPlacar
              icone="fa-circle-question"
              valor={`${numero(indice + 1)}/${numero(perguntas.length)}`}
              rotulo={t('quiz.progressLabel')}
            />
            <ItemPlacar
              icone="fa-circle-check"
              valor={`${numero(acertos)}/${numero(respostas.length)}`}
              rotulo={t('training.stats.correctLabel')}
            />
          </div>
          <div className="treino-pergunta">
            <h2 ref={enunciadoRef} tabIndex={-1} className="treino-enunciado quiz-enunciado">
              <TextoComPedras texto={pergunta.pergunta} />
            </h2>
            {pergunta.mao && <FileiraPedras mao={pergunta.mao} />}
          </div>
          <div className="treino-opcoes quiz-opcoes" role="group" aria-label={t('training.session.options')}>
            {opcoes.map((opcao, posicao) => {
              const estado = !respondida ? '' : opcao.certa ? 'certa' : posicao === escolhida ? 'errada' : ''
              return (
                <button
                  key={`${pergunta.id}-${opcao.texto}`}
                  type="button"
                  className={`treino-opcao quiz-opcao ${estado}`}
                  disabled={respondida}
                  aria-pressed={respondida ? posicao === escolhida : undefined}
                  onClick={() => responder(posicao)}
                >
                  <span>
                    <TextoComPedras texto={opcao.texto} />
                  </span>
                  {estado && (
                    <i
                      className={`fas ${estado === 'certa' ? 'fa-circle-check' : 'fa-circle-xmark'}`}
                      aria-label={t(estado === 'certa' ? 'training.feedback.right' : 'training.feedback.wrong')}
                    />
                  )}
                </button>
              )
            })}
          </div>
          {respondida && (
            <ModalEtapa
              key={indice}
              titulo={t(acertou ? 'training.feedback.right' : 'training.feedback.wrong')}
              tom={acertou ? 'certa' : 'errada'}
              rotuloSeguir={t(indice + 1 >= perguntas.length ? 'quiz.seeResult' : 'training.feedback.next')}
              aoSeguir={avancar}
            >
              {xp > 0 && <p className="treino-xp">{t('training.feedback.xp', { n: xp })}</p>}
              {!acertou && certa && (
                <p className="quiz-certa">
                  {t('quiz.rightAnswer')} <TextoComPedras texto={certa.texto} />
                </p>
              )}
              <p className="quiz-explicacao">
                <TextoComPedras texto={pergunta.explicacao} />
              </p>
            </ModalEtapa>
          )}
        </>
      )}
    </section>
  )
}

/** O nível aberto. Fazer de novo começa outra rodada do zero, com as opções embaralhadas de novo. */
export function SessaoQuiz(props: PropsRodada) {
  useVoltarPorDeslize(props.aoSair)
  const [rodada, setRodada] = useState(0)
  return <RodadaQuiz key={rodada} {...props} aoFazerDeNovo={() => setRodada(rodada + 1)} />
}
