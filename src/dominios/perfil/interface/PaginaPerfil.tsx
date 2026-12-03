import { useId, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { modulosDoModo } from '@/dominios/aprender-a-jogar/logica/modulos'
import { lerProgressoGuia } from '@/dominios/aprender-a-jogar/persistencia/progressoGuia'
import { inicialDoNome } from '../logica/perfil'
import ModalNomePerfil from './ModalNomePerfil'
import { usePerfil } from './usePerfil'
import './pagina-perfil.css'

/**
 * Perfil do jogador: nome, XP, o lugar do Desafio do dia (ainda em breve) e o
 * resumo do que já existe no app (módulos do Tutorial do modo atual).
 */
export default function PaginaPerfil() {
  const { t, numero } = useI18n()
  const { modo } = useModoJogo()
  const perfil = usePerfil()
  const [editando, setEditando] = useState(false)
  const idResumo = useId()

  const nome = perfil?.nome || t('profile.defaultName')
  const modulos = modulosDoModo(modo)
  const { concluidos } = lerProgressoGuia(modo)
  const modulosFeitos = modulos.filter((id) => concluidos.includes(id)).length

  return (
    <section className="pagina-perfil" aria-label={t('menu.profile')}>
      <TituloTela titulo={t('menu.profile')} />

      <div className="perfil-cartao perfil-cabecalho">
        <span className="perfil-avatar" aria-hidden="true">
          {inicialDoNome(nome)}
        </span>
        <div className="perfil-identidade">
          <h2 className="perfil-nome">{nome}</h2>
          <p className="perfil-xp">{t('profile.xpTotal', { xp: numero(perfil?.xp ?? 0) })}</p>
        </div>
        <button
          type="button"
          className="perfil-editar"
          aria-label={t('profile.editName')}
          title={t('profile.editName')}
          onClick={() => setEditando(true)}
        >
          <i className="fas fa-pen" aria-hidden="true" />
        </button>
      </div>

      <div className="perfil-cartao perfil-desafio">
        <i className="fas fa-calendar-day" aria-hidden="true" />
        <div>
          <strong>{t('profile.dailyChallenge')}</strong>
          <span>{t('learnHub.soon')}</span>
        </div>
      </div>

      <section className="perfil-cartao perfil-resumo" aria-labelledby={idResumo}>
        <h2 id={idResumo}>{t('profile.summary')}</h2>
        <dl>
          <div>
            <dt>{t('profile.tutorialModules')}</dt>
            <dd>
              {numero(modulosFeitos)} / {numero(modulos.length)}
            </dd>
          </div>
        </dl>
      </section>

      {editando && (
        <ModalNomePerfil nomeAtual={perfil?.nome ?? ''} aoFechar={() => setEditando(false)} />
      )}
    </section>
  )
}
