import { useEffect, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useVoltarPorDeslize } from '@/compartilhado/interface/hooks/voltarInterno'
import { ModalConfirmacao } from '@/dominios/centerpiece/interface/componentes/ModaisPartida'
import { ganharXp } from '@/dominios/perfil/persistencia/xpLocal'
import { embaralhar, type BancoQuiz, type CapituloQuiz, type NivelQuiz } from '../logica/banco'
import {
  estrelasDa,
  nivelAberto,
  nivelPassou,
  passou,
  PERGUNTAS_POR_RODADA,
  perguntasDoNivel,
  perguntasDoTeste,
  perguntasParaRevisar,
  registrarNivel,
  registrarTeste,
  testeAberto,
  type ProgressoQuiz,
} from '../logica/progresso'
import { porcentagem } from '../logica/rodada'
import { eventoDoTeste, eventosDasEstrelas } from '../logica/xpQuiz'
import { carregarBancoQuiz } from '../persistencia/carregarBanco'
import { atualizarProgressoQuiz, lerProgressoQuiz, zerarProgressoQuiz } from '../persistencia/progressoQuizLocal'
import { ContinuarQuiz } from './ContinuarQuiz'
import { EstrelasQuiz } from './EstrelasQuiz'
import { LicaoQuiz } from './LicaoQuiz'
import { SessaoQuiz, type Rodada } from './SessaoQuiz'
import { useProgressoQuiz } from './useProgressoQuiz'
import '@/dominios/centro-treinamento/interface/treino.css'
import './quiz.css'

type Carga = { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; banco: BancoQuiz }

/** A lista volta pelo deslize só quando está à vista (a rodada tem o seu). */
function VoltarPorDeslize({ aoVoltar }: { aoVoltar: () => void }) {
  useVoltarPorDeslize(aoVoltar)
  return null
}

/** Rodada de um nível: até 8 perguntas sorteadas dele, e no fim a melhor porcentagem, as estrelas e o XP de cada estrela nova. */
function rodadaDoNivel(nivel: NivelQuiz): Rodada {
  return {
    titulo: `${nivel.id} · ${nivel.titulo}`,
    sortear: () => perguntasDoNivel(nivel),
    terminar: (respostas) => {
      const porcento = porcentagem(respostas)
      const estrelas = estrelasDa(porcento)
      atualizarProgressoQuiz((progresso) => registrarNivel(progresso, nivel, respostas))
      const xp = ganharXp(eventosDasEstrelas(nivel.id, estrelas))
      return { tipo: 'nivel', passou: passou(porcento), estrelas, xp }
    },
  }
}

/** Teste Geral: 8 perguntas sorteadas do capítulo. Passar com 70% dá XP uma vez. */
function rodadaDoTeste(capitulo: CapituloQuiz, titulo: string): Rodada {
  return {
    titulo,
    sortear: () => perguntasDoTeste(capitulo),
    terminar: (respostas) => {
      const aprovado = passou(porcentagem(respostas))
      atualizarProgressoQuiz((progresso) => registrarTeste(progresso, capitulo, respostas))
      const xp = aprovado ? ganharXp([eventoDoTeste(capitulo.id)]) : 0
      return { tipo: 'teste', passou: aprovado, xp }
    },
  }
}

/**
 * Revisar erros: as perguntas erradas dos capítulos abertos, em ordem sorteada.
 * Cada acerto tira a pergunta da lista e vale os 5 XP do erro corrigido.
 */
function rodadaDeRevisar(banco: BancoQuiz, titulo: string): Rodada {
  return {
    titulo,
    revisar: true,
    sortear: () => embaralhar(perguntasParaRevisar(banco, lerProgressoQuiz())),
    terminar: (respostas) => ({ tipo: 'revisar', passou: respostas.every((resposta) => resposta.certa), xp: 0 }),
  }
}

function Capitulo({
  banco,
  capitulo,
  progresso,
  aoAbrir,
  aoAbrirNivel,
}: {
  banco: BancoQuiz
  capitulo: CapituloQuiz
  progresso: ProgressoQuiz
  aoAbrir: (rodada: Rodada) => void
  aoAbrirNivel: (nivel: NivelQuiz) => void
}) {
  const { t, numero } = useI18n()
  const tituloTeste = t('quiz.test.title', { n: numero(capitulo.id) })
  const teste = progresso.testes[String(capitulo.id)]
  const testeLiberado = testeAberto(progresso, capitulo)

  return (
    <section className="quiz-capitulo" aria-labelledby={`quiz-capitulo-${capitulo.id}`}>
      <header className="quiz-capitulo__topo">
        <span className="quiz-capitulo__selo" aria-hidden="true">
          {numero(capitulo.id)}
        </span>
        <div>
          <h2 id={`quiz-capitulo-${capitulo.id}`}>
            <span className="sr-only">{t('quiz.chapter', { n: numero(capitulo.id) })}: </span>
            {capitulo.titulo}
          </h2>
          <p className="quiz-capitulo__descricao">{capitulo.descricao}</p>
        </div>
      </header>
      <ul className="quiz-niveis">
        {capitulo.niveis.map((nivel) => {
          const aberto = nivelAberto(banco, progresso, nivel.id)
          const feito = progresso.niveis[nivel.id]
          const aprovado = nivelPassou(progresso, nivel.id)
          return (
            <li key={nivel.id}>
              <button
                type="button"
                className="quiz-nivel"
                disabled={!aberto}
                onClick={() => aoAbrirNivel(nivel)}
              >
                <span className={`quiz-nivel__estado ${aprovado ? 'passou' : ''}`} aria-hidden="true">
                  {!aberto ? <i className="fas fa-lock" /> : aprovado ? <i className="fas fa-check" /> : nivel.id}
                </span>
                <span className="quiz-nivel__titulo">
                  <strong>{nivel.titulo}</strong>
                  <span>
                    {nivel.id} ·{' '}
                    {!aberto
                      ? t('quiz.locked')
                      : feito
                        ? t('quiz.best', { n: numero(feito.melhor) })
                        : t('quiz.questions', { n: numero(Math.min(nivel.perguntas.length, PERGUNTAS_POR_RODADA)) })}
                  </span>
                </span>
                {aberto && (
                  <span className="quiz-nivel__fim">
                    {feito && <EstrelasQuiz estrelas={feito.estrelas} />}
                    <i className="fas fa-chevron-right quiz-nivel__seta" aria-hidden="true" />
                  </span>
                )}
              </button>
            </li>
          )
        })}
        <li>
          <button
            type="button"
            className="quiz-nivel quiz-nivel--teste"
            disabled={!testeLiberado}
            onClick={() => aoAbrir(rodadaDoTeste(capitulo, tituloTeste))}
          >
            <span className={`quiz-nivel__estado ${teste?.passou ? 'passou' : ''}`} aria-hidden="true">
              <i className={`fas ${!testeLiberado ? 'fa-lock' : teste?.passou ? 'fa-check' : 'fa-flag-checkered'}`} />
            </span>
            <span className="quiz-nivel__titulo">
              <strong>
                {tituloTeste} <span className="quiz-selo-exame">{t('quiz.test.badge')}</span>
              </strong>
              <span>
                {!testeLiberado
                  ? t('quiz.test.locked')
                  : teste?.passou
                    ? t('quiz.test.passed', { n: numero(teste.melhor) })
                    : t('quiz.test.help')}
              </span>
            </span>
            {testeLiberado && <i className="fas fa-chevron-right quiz-nivel__seta" aria-hidden="true" />}
          </button>
        </li>
      </ul>
    </section>
  )
}

/** Entrada do Revisar erros no topo da lista, apagada quando não há erro. */
function BotaoRevisar({ erros, aoAbrir }: { erros: number; aoAbrir: () => void }) {
  const { t, numero } = useI18n()
  return (
    <button type="button" className="quiz-nivel quiz-revisar" disabled={erros === 0} onClick={aoAbrir}>
      <span className="quiz-nivel__estado" aria-hidden="true">
        <i className="fas fa-rotate" />
      </span>
      <span className="quiz-nivel__titulo">
        <strong>{t('quiz.review.title')}</strong>
        <span>{erros === 0 ? t('quiz.review.empty') : t('quiz.review.count', { n: numero(erros) })}</span>
      </span>
      <i className="fas fa-chevron-right quiz-nivel__seta" aria-hidden="true" />
    </button>
  )
}

/**
 * Tela do Quiz, aberta pelo cartão do Aprender: os capítulos com os seus
 * níveis (abertos em sequência, com 70% no anterior) e o Teste Geral de cada
 * capítulo, com o progresso (Continuar) e o Revisar erros no topo. Tocar num nível abre a lição dele e,
 * dela, a rodada.
 */
export function TelaQuiz({ aoSair }: { aoSair: () => void }) {
  const { t } = useI18n()
  const progresso = useProgressoQuiz()
  const [tentativa, setTentativa] = useState(0)
  const [carga, setCarga] = useState<Carga>({ estado: 'carregando' })
  const [rodada, setRodada] = useState<Rodada | null>(null)
  const [idLicao, setIdLicao] = useState<string | null>(null)
  const [zerando, setZerando] = useState(false)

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

  if (rodada) {
    const voltarALista = () => {
      setRodada(null)
      setIdLicao(null)
    }
    return <SessaoQuiz rodada={rodada} aoSair={voltarALista} />
  }

  const capituloDaLicao =
    carga.estado === 'pronto' && idLicao
      ? carga.banco.capitulos.find((capitulo) => capitulo.niveis.some((nivel) => nivel.id === idLicao))
      : undefined
  const nivelDaLicao = capituloDaLicao?.niveis.find((nivel) => nivel.id === idLicao)
  if (capituloDaLicao && nivelDaLicao) {
    return (
      <LicaoQuiz
        nivel={nivelDaLicao}
        capitulo={capituloDaLicao.id}
        aoComecar={() => setRodada(rodadaDoNivel(nivelDaLicao))}
        aoSair={() => setIdLicao(null)}
      />
    )
  }

  const temProgresso = progresso.respondidas > 0 || Object.keys(progresso.niveis).length > 0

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
      {carga.estado === 'pronto' && (
        <>
          <ContinuarQuiz banco={carga.banco} progresso={progresso} aoAbrirNivel={setIdLicao} />
          <BotaoRevisar
            erros={perguntasParaRevisar(carga.banco, progresso).length}
            aoAbrir={() => setRodada(rodadaDeRevisar(carga.banco, t('quiz.review.title')))}
          />
          {carga.banco.capitulos.map((capitulo) => (
            <Capitulo
              key={capitulo.id}
              banco={carga.banco}
              capitulo={capitulo}
              progresso={progresso}
              aoAbrir={setRodada}
              aoAbrirNivel={(nivel) => setIdLicao(nivel.id)}
            />
          ))}
          {temProgresso && (
            <button type="button" className="quiz-zerar" onClick={() => setZerando(true)}>
              <i className="fas fa-rotate-left" aria-hidden="true" /> {t('quiz.reset.button')}
            </button>
          )}
        </>
      )}
      {zerando && (
        <ModalConfirmacao
          titulo={t('quiz.reset.title')}
          texto={t('quiz.reset.help')}
          rotuloConfirmar={t('quiz.reset.confirm')}
          perigo
          aoFechar={() => setZerando(false)}
          aoConfirmar={() => {
            zerarProgressoQuiz()
            setZerando(false)
          }}
        />
      )}
    </section>
  )
}
