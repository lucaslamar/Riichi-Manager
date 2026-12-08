import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { FileiraPedras, TextoComPedras } from '@/compartilhado/interface/TextoComPedras'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { ModalEtapa } from '@/dominios/centro-treinamento/interface/ModalEtapa'
import { lerPerfil } from '@/dominios/perfil/persistencia/perfilLocal'
import { ganharXp } from '@/dominios/perfil/persistencia/xpLocal'
import { opcoesNaTela, type PerguntaQuiz } from '../logica/banco'
import { lugarNoGuia } from '../logica/guia'
import { registrarResposta } from '../logica/progresso'
import type { FimDaRodada, RespostaQuiz } from '../logica/rodada'
import { eventoDaResposta, eventoDoRevisar, jaAcertou, novoIdRodada } from '../logica/xpQuiz'
import { atualizarProgressoQuiz } from '../persistencia/progressoQuizLocal'
import { ModalGuiaQuiz } from './ModalGuiaQuiz'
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

/** O que abrir: um nível ou um Teste Geral. A tela de cima sorteia as perguntas e diz o que o fim vale. */
export interface Rodada {
  titulo: string
  /** Revisar erros: acertar dá também os 5 XP do erro corrigido. */
  revisar?: boolean
  sortear: () => PerguntaQuiz[]
  /** Fim da rodada: grava o progresso, dá o XP do fim e diz o que mostrar no resultado. */
  terminar: (respostas: RespostaQuiz[]) => FimDaRodada
}

interface Resposta {
  escolhida: number
  xp: number
  /** Acerto de pergunta já acertada antes que não deu XP: o limite do dia. */
  semXpDoDia: boolean
}

/**
 * Uma rodada do Quiz: uma pergunta por vez, com a mão em fileira e as opções
 * embaralhadas. Responder conta na taxa de acerto, dá o XP e abre a correção
 * numa folha, como no Treino. No fim, o resultado da rodada.
 */
function RodadaQuiz({ rodada, aoSair, aoFazerDeNovo }: { rodada: Rodada; aoSair: () => void; aoFazerDeNovo: () => void }) {
  const { t, numero } = useI18n()
  const [perguntas] = useState(rodada.sortear)
  const [idRodada] = useState(() => novoIdRodada(Date.now()))
  const [indice, setIndice] = useState(0)
  const [respostas, setRespostas] = useState<RespostaQuiz[]>([])
  const [resposta, setResposta] = useState<Resposta | null>(null)
  const [fim, setFim] = useState<FimDaRodada | null>(null)
  const [guiaAberto, setGuiaAberto] = useState(false)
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
    if (fim) return
    enunciadoRef.current?.focus()
    enunciadoRef.current?.scrollIntoView({ block: 'nearest' })
  }, [indice, fim])

  const responder = (escolhida: number) => {
    if (resposta) return
    const certa = opcoes[escolhida].certa
    const repetida = jaAcertou(lerPerfil()?.eventosXp ?? [], pergunta)
    const eventos = [eventoDaResposta(pergunta, repetida, idRodada), ...(rodada.revisar ? [eventoDoRevisar(pergunta)] : [])]
    const xp = certa ? ganharXp(eventos) : 0
    atualizarProgressoQuiz((atual) => registrarResposta(atual, { id: pergunta.id, certa }))
    setResposta({ escolhida, xp, semXpDoDia: certa && repetida && xp === 0 })
    setRespostas([...respostas, { id: pergunta.id, certa }])
  }

  const avancar = () => {
    if (indice + 1 >= perguntas.length) {
      setFim(rodada.terminar(respostas))
      return
    }
    setIndice(indice + 1)
    setResposta(null)
    setGuiaAberto(false)
  }

  const acertos = respostas.filter((item) => item.certa).length
  const acertou = resposta !== null && opcoes[resposta.escolhida].certa
  const certa = opcoes.find((opcao) => opcao.certa)
  const lugar = lugarNoGuia(pergunta)

  return (
    <section className="ptd-inicio treino quiz">
      <TituloTela titulo={rodada.titulo} aoVoltar={aoSair} />
      {fim ? (
        <ResultadoQuiz
          perguntas={perguntas}
          respostas={respostas}
          fim={fim}
          aoVoltar={aoSair}
          aoFazerDeNovo={aoFazerDeNovo}
        />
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
              const estado = !resposta ? '' : opcao.certa ? 'certa' : posicao === resposta.escolhida ? 'errada' : ''
              return (
                <button
                  key={`${pergunta.id}-${opcao.texto}`}
                  type="button"
                  className={`treino-opcao quiz-opcao ${estado}`}
                  disabled={resposta !== null}
                  aria-pressed={resposta ? posicao === resposta.escolhida : undefined}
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
          {resposta && (
            <ModalEtapa
              key={indice}
              titulo={t(acertou ? 'training.feedback.right' : 'training.feedback.wrong')}
              tom={acertou ? 'certa' : 'errada'}
              rotuloSeguir={t(indice + 1 >= perguntas.length ? 'quiz.seeResult' : 'training.feedback.next')}
              aoSeguir={avancar}
            >
              {resposta.xp > 0 && <p className="treino-xp">{t('training.feedback.xp', { n: resposta.xp })}</p>}
              {resposta.semXpDoDia && <p className="treino-xp">{t('quiz.xpCap')}</p>}
              {!acertou && certa && (
                <p className="quiz-certa">
                  {t('quiz.rightAnswer')} <TextoComPedras texto={certa.texto} />
                </p>
              )}
              <p className="quiz-explicacao">
                <TextoComPedras texto={pergunta.explicacao} />
              </p>
              {lugar && (
                <button type="button" className="quiz-ver-guia" aria-haspopup="dialog" onClick={() => setGuiaAberto(true)}>
                  <i className="fas fa-book-open" aria-hidden="true" /> {t('quiz.seeInGuide')}
                </button>
              )}
            </ModalEtapa>
          )}
          {guiaAberto && lugar && <ModalGuiaQuiz lugar={lugar} aoFechar={() => setGuiaAberto(false)} />}
        </>
      )}
    </section>
  )
}

/** A rodada aberta. Fazer de novo começa outra do zero: sorteia e embaralha de novo. */
export function SessaoQuiz({ rodada, aoSair }: { rodada: Rodada; aoSair: () => void }) {
  useVoltarPorDeslize(aoSair)
  const [vez, setVez] = useState(0)
  return <RodadaQuiz key={vez} rodada={rodada} aoSair={aoSair} aoFazerDeNovo={() => setVez(vez + 1)} />
}
