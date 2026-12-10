import { useState, type ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import BotaoConfiguracoes from '@/dominios/configuracoes/interface/BotaoConfiguracoes'
import { BotaoAjudaModo } from '@/dominios/centro-treinamento/interface/BotaoAjudaModo'
import { SessaoTreino } from '@/dominios/centro-treinamento/interface/SessaoTreino'
import { MODO_SIMULADOR, MODOS_TREINO } from '@/dominios/centro-treinamento/logica/modos'
import { TelaSimulador } from '@/dominios/centro-treinamento/simulador/interface/TelaSimulador'
import { ContinuarQuiz } from '../quiz/interface/ContinuarQuiz'
import { TelaQuiz } from '../quiz/interface/TelaQuiz'
import type { ModoComPerguntas } from '@/dominios/centro-treinamento/logica/sessao'
import '@/dominios/centerpiece/interface/partida.css'
import './pagina-aprender.css'

interface EntradaHub {
  chave: string
  icone: string
  titulo: string
  texto: string
  aoTocar?: () => void
  /** "?" no canto do cartão, para explicar o modo do Treino. */
  ajuda?: ReactNode
}

/**
 * Aprender em cartões, no formato do hub da Partida: o Tutorial abre o livro por
 * cima da tela e o Quiz abre a lista de capítulos no lugar do hub. No Riichi, cada modo do
 * Treino é um cartão do mesmo tamanho, com o "?" que explica o modo, e tocar num
 * modo pronto abre o treino no lugar do hub. No topo, no Riichi, o Continuar do
 * Quiz leva à lição do próximo nível. No modo Chinês o Quiz e o Treino são
 * cartões "Em breve" (os dois são das regras do Riichi).
 */
export default function PaginaAprender({ aoAbrirTutorial }: { aoAbrirTutorial: () => void }) {
  const { t } = useI18n()
  const { isChines } = useModoJogo()
  const [modoAberto, setModoAberto] = useState<ModoComPerguntas | null>(null)
  const [simulador, setSimulador] = useState(false)
  /** Quiz aberto: `true` abre a lista, e o id de um nível abre direto a lição dele (o Continuar). */
  const [quiz, setQuiz] = useState<boolean | string>(false)

  if (modoAberto && !isChines) return <SessaoTreino modo={modoAberto} aoSair={() => setModoAberto(null)} />
  if (simulador && !isChines) return <TelaSimulador aoSair={() => setSimulador(false)} />
  if (quiz && !isChines)
    return <TelaQuiz aoSair={() => setQuiz(false)} nivelInicial={typeof quiz === 'string' ? quiz : undefined} />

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
          { chave: 'amigo', icone: 'fa-handshake', titulo: t('training.friend'), texto: t('learnHub.soon') },
        ]),
  ]

  return (
    <section className="ptd-inicio pagina-aprender">
      <TituloTela titulo={t('menu.learn')} acoes={<BotaoConfiguracoes />} />
      {!isChines && <ContinuarQuiz aoAbrir={(nivel) => setQuiz(nivel ?? true)} />}
      <div className="ptd-cards">
        {entradas.map((entrada) => (
          <div key={entrada.chave} className={`aprender-cartao ${entrada.ajuda ? 'com-ajuda' : ''}`}>
            <button
              type="button"
              className="ptd-card-inicio"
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
    </section>
  )
}
