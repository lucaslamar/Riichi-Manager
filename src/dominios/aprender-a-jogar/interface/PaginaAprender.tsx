import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import BotaoConfiguracoes from '@/dominios/configuracoes/interface/BotaoConfiguracoes'
import PaginaTreino from '@/dominios/centro-treinamento/interface/PaginaTreino'
import '@/dominios/centerpiece/interface/partida.css'
import './pagina-aprender.css'

interface EntradaHub {
  chave: string
  icone: string
  titulo: string
  texto: string
  aoTocar?: () => void
}

/**
 * Aprender em cartões, no formato do hub da Partida: o Tutorial abre o livro por
 * cima da tela e o Treino abre a trilha de modos no lugar do hub. O Quiz ainda não
 * existe e fica desativado com "Em breve", como o Treino no modo Chinês (o treino é
 * das regras do Riichi).
 */
export default function PaginaAprender({ aoAbrirTutorial }: { aoAbrirTutorial: () => void }) {
  const { t } = useI18n()
  const { isChines } = useModoJogo()
  const [treinoAberto, setTreinoAberto] = useState(false)

  if (treinoAberto && !isChines) return <PaginaTreino aoVoltar={() => setTreinoAberto(false)} />

  const entradas: EntradaHub[] = [
    {
      chave: 'tutorial',
      icone: 'fa-book-open',
      titulo: t('learn.title'),
      texto: t('learnHub.tutorialHelp'),
      aoTocar: aoAbrirTutorial,
    },
    { chave: 'quiz', icone: 'fa-circle-question', titulo: t('learnHub.quiz'), texto: t('learnHub.soon') },
    {
      chave: 'treino',
      icone: 'fa-bullseye',
      titulo: t('learnHub.training'),
      texto: isChines ? t('learnHub.soon') : t('learnHub.trainingHelp'),
      aoTocar: isChines ? undefined : () => setTreinoAberto(true),
    },
  ]

  return (
    <section className="ptd-inicio pagina-aprender">
      <TituloTela titulo={t('menu.learn')} acoes={<BotaoConfiguracoes />} />
      <div className="ptd-cards">
        {entradas.map((entrada) => (
          <button
            key={entrada.chave}
            type="button"
            className="ptd-card-inicio"
            disabled={!entrada.aoTocar}
            onClick={entrada.aoTocar}
          >
            <i className={`fas ${entrada.icone}`} aria-hidden="true" />
            <strong>{entrada.titulo}</strong>
            <span>{entrada.texto}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
