import { useId } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { seuJogo, type SeuJogo } from '../../logica/seuJogo'
import { usePerfil } from '../usePerfil'
import { PainelSeuJogo } from './PainelSeuJogo'

/** Os números de "Seu jogo" das mãos salvas como Partida real, ou null sem nenhuma. */
function useSeuJogo(): SeuJogo | null {
  const perfil = usePerfil()
  return seuJogo(perfil?.maosSalvas ?? [])
}

/** "Seu jogo" no Perfil. Some enquanto não há mão salva como Partida real. */
export function CartaoSeuJogo() {
  const { t } = useI18n()
  const jogo = useSeuJogo()
  const idTitulo = useId()
  if (!jogo) return null
  return (
    <section className="perfil-cartao seu-jogo-cartao" aria-labelledby={idTitulo}>
      <h2 id={idTitulo}>
        <i className="fas fa-chart-pie" aria-hidden="true" /> {t('profile.yourGame.title')}
      </h2>
      <PainelSeuJogo jogo={jogo} />
    </section>
  )
}

/** "Seu jogo" nas Estatísticas, na tela do jogador marcado como Você. */
export function SecaoSeuJogoEstatisticas() {
  const { t } = useI18n()
  const jogo = useSeuJogo()
  if (!jogo) return null
  return (
    <section className="anl-card">
      <header className="anl-card-topo">
        <i className="fas fa-chart-pie" aria-hidden="true" />
        <h3>{t('profile.yourGame.title')}</h3>
      </header>
      <PainelSeuJogo jogo={jogo} />
    </section>
  )
}
