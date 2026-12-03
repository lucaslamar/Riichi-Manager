import { useId, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { modulosDoModo } from '@/dominios/aprender-a-jogar/logica/modulos'
import { lerProgressoGuia } from '@/dominios/aprender-a-jogar/persistencia/progressoGuia'
import { fracaoAteProximo, rankDoXp } from '@/dominios/gamificacao/logica/ranks'
import { inicialDoNome } from '../logica/perfil'
import { lerPerfil } from '../persistencia/perfilLocal'
import BotoesProgresso, { type AvisoProgresso } from './BotoesProgresso'
import ListaConquistas from './ListaConquistas'
import ModalNomePerfil from './ModalNomePerfil'
import { nomeDoRank } from './nomeRank'
import { usePerfil } from './usePerfil'
import './pagina-perfil.css'

/**
 * Perfil do jogador: nome, rank e XP, o lugar do Desafio do dia (ainda em breve),
 * o resumo do que já existe no app (módulos do Tutorial do modo atual) e as
 * conquistas. Ao lado do lápis, exportar e importar o progresso.
 */
export default function PaginaPerfil() {
  const { t, numero } = useI18n()
  const { modo } = useModoJogo()
  const perfil = usePerfil()
  // Primeiro acesso ao Perfil: pergunta o nome. Depois, só pelo lápis.
  const [nomeAberto, setNomeAberto] = useState<'primeiraVez' | 'editar' | null>(() =>
    lerPerfil()?.nomePerguntado === false ? 'primeiraVez' : null,
  )
  const [aviso, setAviso] = useState<AvisoProgresso | null>(null)
  const idResumo = useId()

  const nome = perfil?.nome || t('profile.defaultName')
  const xp = perfil?.xp ?? 0
  const { rank, proximo } = rankDoXp(xp)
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
          <p className="perfil-rank">
            <i className="fas fa-medal" aria-hidden="true" />
            {nomeDoRank(rank, t)}
          </p>
        </div>
        <div className="perfil-acoes">
          <BotoesProgresso aoAvisar={setAviso} />
          <button
            type="button"
            className="perfil-editar"
            aria-label={t('profile.editName')}
            title={t('profile.editName')}
            onClick={() => setNomeAberto('editar')}
          >
            <i className="fas fa-pen" aria-hidden="true" />
          </button>
        </div>
        <div className="perfil-progresso">
          <div
            className="perfil-barra"
            role="progressbar"
            aria-label={t('profile.xpBar')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(fracaoAteProximo(xp) * 100)}
          >
            <span style={{ width: `${fracaoAteProximo(xp) * 100}%` }} />
          </div>
          <p className="perfil-xp">
            <span>
              {proximo
                ? t('profile.xpProgress', { xp: numero(xp), next: numero(proximo.xp) })
                : t('profile.xpTotal', { xp: numero(xp) })}
            </span>
            <span>{proximo ? t('profile.nextRank', { rank: nomeDoRank(proximo, t) }) : t('profile.maxRank')}</span>
          </p>
        </div>
        {aviso && (
          <p className={`perfil-aviso perfil-aviso--${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>
            {aviso.texto}
          </p>
        )}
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

      <ListaConquistas ganhas={perfil?.conquistas ?? []} />

      {nomeAberto && (
        <ModalNomePerfil
          primeiraVez={nomeAberto === 'primeiraVez'}
          nomeAtual={perfil?.nome ?? ''}
          aoFechar={() => setNomeAberto(null)}
        />
      )}
    </section>
  )
}
