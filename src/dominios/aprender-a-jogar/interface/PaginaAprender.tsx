import { useState, type ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import BotaoConfiguracoes from '@/dominios/configuracoes/interface/BotaoConfiguracoes'
import { BotaoAjudaModo } from '@/dominios/centro-treinamento/interface/BotaoAjudaModo'
import { SessaoTreino } from '@/dominios/centro-treinamento/interface/SessaoTreino'
import { MODO_SIMULADOR, MODOS_TREINO } from '@/dominios/centro-treinamento/logica/modos'
import { TelaSimulador } from '@/dominios/centro-treinamento/simulador/interface/TelaSimulador'
import { TelaQuiz } from '../quiz/interface/TelaQuiz'
import { TelaDesafioAmigo } from '@/dominios/desafio-amigo/interface/TelaDesafioAmigo'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import ModalYakus from '@/dominios/calculadora-mao/interface/modais/yakus/ModalYakus'
import type { ModoComPerguntas } from '@/dominios/centro-treinamento/logica/sessao'
import '@/dominios/centerpiece/interface/partida.css'
import './pagina-aprender.css'

interface EntradaHub {
  chave: string
  icone: string
  titulo: string
  texto: string
  /** Rótulo acessível quando o título sozinho não basta. */
  rotulo?: string
  aoTocar?: () => void
  /** "?" no canto do cartão, para explicar o modo do Treino. */
  ajuda?: ReactNode
}

/**
 * Aprender em cartões, no formato do hub da Partida: o Tutorial abre o livro por
 * cima da tela e o Quiz abre a lista de capítulos no lugar do hub. No Riichi, cada modo do
 * Treino é um cartão do mesmo tamanho, com o "?" que explica o modo, e tocar num
 * modo pronto abre o treino no lugar do hub. No modo Chinês o Quiz e o Treino são
 * cartões "Em breve" (os dois são das regras do Riichi). O Guia de bolso abre o mesmo
 * modal da Calculadora (ModalYakus), que já escolhe o guia do modo. O link de um amigo
 * (`linkAmigo`) abre o desafio por cima de tudo, nos dois modos.
 */
export default function PaginaAprender({
  aoAbrirTutorial,
  linkAmigo = null,
  aoFecharLinkAmigo,
}: {
  aoAbrirTutorial: () => void
  linkAmigo?: string | null
  aoFecharLinkAmigo?: () => void
}) {
  const { t } = useI18n()
  const { isChines } = useModoJogo()
  const [modoAberto, setModoAberto] = useState<ModoComPerguntas | null>(null)
  const [simulador, setSimulador] = useState(false)
  const [quiz, setQuiz] = useState(false)
  const [comoDesafiar, setComoDesafiar] = useState(false)
  const [guiaBolso, setGuiaBolso] = useState(false)

  if (linkAmigo) return <TelaDesafioAmigo key={linkAmigo} hash={linkAmigo} aoSair={() => aoFecharLinkAmigo?.()} />
  if (modoAberto && !isChines) return <SessaoTreino modo={modoAberto} aoSair={() => setModoAberto(null)} />
  if (simulador && !isChines) return <TelaSimulador aoSair={() => setSimulador(false)} />
  if (quiz && !isChines) return <TelaQuiz aoSair={() => setQuiz(false)} />

  const modosTreino: EntradaHub[] = MODOS_TREINO.map((modo) => {
    const { disponivel } = modo
    return {
      chave: modo.id,
      icone: modo.icone,
      titulo: t(`training.modes.${modo.id}.name`),
      texto: disponivel ? t(`training.modes.${modo.id}.help`) : t('learnHub.soon'),
      aoTocar: disponivel ? () => setModoAberto(disponivel) : undefined,
      ajuda: <BotaoAjudaModo modo={modo} />,
    }
  })

  const entradas: EntradaHub[] = [
    {
      chave: 'tutorial',
      icone: 'fa-book-open',
      titulo: t('learn.title'),
      texto: t('learnHub.tutorialHelp'),
      aoTocar: aoAbrirTutorial,
    },
    // O banco do Quiz é de Riichi: no modo Chinês fica "Em breve", como o Treino (decisão do usuário em 08/12/2026).
    {
      chave: 'quiz',
      icone: 'fa-circle-question',
      titulo: t('learnHub.quiz'),
      texto: isChines ? t('learnHub.soon') : t('quiz.help'),
      aoTocar: isChines ? undefined : () => setQuiz(true),
    },
    {
      chave: 'guia-bolso',
      icone: 'fa-graduation-cap',
      titulo: t('learnHub.pocketGuide'),
      texto: t('learnHub.pocketGuideHelp'),
      rotulo: t('calculator.pocketGuide'),
      aoTocar: () => setGuiaBolso(true),
    },
    ...(isChines
      ? [{ chave: 'treino', icone: 'fa-bullseye', titulo: t('learnHub.training'), texto: t('learnHub.soon') }]
      : [
          ...modosTreino,
          {
            chave: MODO_SIMULADOR.id,
            icone: MODO_SIMULADOR.icone,
            titulo: t('training.modes.simulador.name'),
            texto: t('training.modes.simulador.help'),
            aoTocar: () => setSimulador(true),
            ajuda: <BotaoAjudaModo modo={MODO_SIMULADOR} />,
          },
          {
            chave: 'amigo',
            icone: 'fa-handshake',
            titulo: t('training.friend'),
            texto: t('friendChallenge.hubHelp'),
            aoTocar: () => setComoDesafiar(true),
          },
        ]),
  ]

  return (
    <section className="ptd-inicio pagina-aprender">
      <TituloTela titulo={t('menu.learn')} acoes={<BotaoConfiguracoes />} />
      <div className="ptd-cards">
        {entradas.map((entrada) => (
          <div key={entrada.chave} className={`aprender-cartao ${entrada.ajuda ? 'com-ajuda' : ''}`}>
            <button
              type="button"
              className="ptd-card-inicio"
              aria-label={entrada.rotulo}
              aria-haspopup={entrada.chave === 'guia-bolso' ? 'dialog' : undefined}
              disabled={!entrada.aoTocar}
              onClick={entrada.aoTocar}
            >
              <i className={`fas ${entrada.icone}`} aria-hidden="true" />
              <strong>{entrada.titulo}</strong>
              <span>{entrada.texto}</span>
            </button>
            {entrada.ajuda}
          </div>
        ))}
      </div>
      {guiaBolso && <ModalYakus aoFechar={() => setGuiaBolso(false)} />}
      {comoDesafiar && (
        <Modal
          titulo={t('training.friend')}
          aoFechar={() => setComoDesafiar(false)}
          rotuloFechar={t('actions.close')}
          tamanho="pequena"
        >
          <p>{t('friendChallenge.howTo')}</p>
        </Modal>
      )}
    </section>
  )
}
