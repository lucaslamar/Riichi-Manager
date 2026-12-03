import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import BotaoConfiguracoes from '@/dominios/configuracoes/interface/BotaoConfiguracoes'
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
 * cima da tela. Quiz e Treino ainda não existem e ficam desativados com "Em breve".
 */
export default function PaginaAprender({ aoAbrirTutorial }: { aoAbrirTutorial: () => void }) {
  const { t } = useI18n()

  const entradas: EntradaHub[] = [
    {
      chave: 'tutorial',
      icone: 'fa-book-open',
      titulo: t('learn.title'),
      texto: t('learnHub.tutorialHelp'),
      aoTocar: aoAbrirTutorial,
    },
    { chave: 'quiz', icone: 'fa-circle-question', titulo: t('learnHub.quiz'), texto: t('learnHub.soon') },
    { chave: 'treino', icone: 'fa-bullseye', titulo: t('learnHub.training'), texto: t('learnHub.soon') },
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
