import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import BotaoConfiguracoes from '@/dominios/configuracoes/interface/BotaoConfiguracoes'
import { SecaoTreino } from '@/dominios/centro-treinamento/interface/SecaoTreino'
import { SessaoTreino } from '@/dominios/centro-treinamento/interface/SessaoTreino'
import type { ModoComPerguntas } from '@/dominios/centro-treinamento/logica/sessao'
import type { Dificuldade } from '@/dominios/centro-treinamento/logica/tipos'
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
 * cima da tela e o Quiz ainda não existe ("Em breve"). No Riichi, os modos do Treino
 * ficam logo abaixo, e tocar num deles abre a sessão no lugar do hub. No modo Chinês
 * o Treino é um cartão "Em breve" (o treino é das regras do Riichi).
 */
export default function PaginaAprender({ aoAbrirTutorial }: { aoAbrirTutorial: () => void }) {
  const { t } = useI18n()
  const { isChines } = useModoJogo()
  const [modoAberto, setModoAberto] = useState<ModoComPerguntas | null>(null)
  const [dificuldade, setDificuldade] = useState<Dificuldade>(1)

  if (modoAberto && !isChines) {
    return <SessaoTreino modo={modoAberto} dificuldade={dificuldade} aoSair={() => setModoAberto(null)} />
  }

  const entradas: EntradaHub[] = [
    {
      chave: 'tutorial',
      icone: 'fa-book-open',
      titulo: t('learn.title'),
      texto: t('learnHub.tutorialHelp'),
      aoTocar: aoAbrirTutorial,
    },
    { chave: 'quiz', icone: 'fa-circle-question', titulo: t('learnHub.quiz'), texto: t('learnHub.soon') },
  ]
  if (isChines) {
    entradas.push({ chave: 'treino', icone: 'fa-bullseye', titulo: t('learnHub.training'), texto: t('learnHub.soon') })
  }

  return (
    <section className={`ptd-inicio pagina-aprender ${isChines ? '' : 'com-treino'}`}>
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
      {!isChines && (
        <SecaoTreino dificuldade={dificuldade} aoMudarDificuldade={setDificuldade} aoComecar={setModoAberto} />
      )}
    </section>
  )
}
