import { useEffect, useId, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import { useModoJogo } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { modulosDoModo } from '@/dominios/aprender-a-jogar/logica/modulos'
import { lerProgressoGuia } from '@/dominios/aprender-a-jogar/persistencia/progressoGuia'
import { ResumoQuizPerfil } from '@/dominios/aprender-a-jogar/quiz/interface/ResumoQuizPerfil'
import { CartaoDesafioDia } from '@/dominios/desafio-diario/interface/CartaoDesafioDia'
import { TelaDesafio } from '@/dominios/desafio-diario/interface/TelaDesafio'
import { CartaoSimuladorPerfil } from '@/dominios/centro-treinamento/simulador/interface/CartaoSimuladorPerfil'
import { fracaoAteProximo, rankDoXp } from '@/dominios/gamificacao/logica/ranks'
import { dataLocal } from '@/dominios/gamificacao/logica/xp'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import ListaContas from '@/dominios/jogadores/interface/componentes/ListaContas'
import { contasPreenchidas } from '@/dominios/jogadores/logica/contasOnline'
import { avatarDoId } from '../logica/avatares'
import { inicialDoNome, mesmaIdentidade } from '../logica/perfil'
import { lerPerfil, unirAoJogador } from '../persistencia/perfilLocal'
import AvatarPerfil from './AvatarPerfil'
import BotoesProgresso, { type AvisoProgresso } from './BotoesProgresso'
import ListaConquistas from './ListaConquistas'
import CartaoMaosSalvas from './maos-salvas/CartaoMaosSalvas'
import { CartaoSeuJogo } from './maos-salvas/CartaoSeuJogo'
import ModalAvatar from './ModalAvatar'
import ModalEditarPerfil from './ModalEditarPerfil'
import { nomeDoRank } from './nomeRank'
import { usePerfil } from './usePerfil'
import './pagina-perfil.css'

/**
 * Perfil do jogador: foto, apelido, nome, clube, rank e XP, os nicks nos sites, o Desafio do dia (abre no lugar do Perfil),
 * o resumo do que já existe no app (módulos do Tutorial do modo atual e, no Riichi, o Quiz) e as
 * conquistas. Ao lado do lápis, exportar e importar o progresso.
 */
export default function PaginaPerfil() {
  const { t, numero } = useI18n()
  const { modo } = useModoJogo()
  const perfil = usePerfil()
  // Primeiro acesso ao Perfil: abre o Editar inteiro. Depois, só pelo botão Editar.
  const [nomeAberto, setNomeAberto] = useState<'primeiraVez' | 'editar' | null>(() =>
    lerPerfil()?.nomePerguntado === false ? 'primeiraVez' : null,
  )
  const [avatarAberto, setAvatarAberto] = useState(false)
  const [aviso, setAviso] = useState<AvisoProgresso | null>(null)
  const idResumo = useId()
  const idContas = useId()
  const { jogadores } = useJogadores()
  const { euId } = useEu()
  const eu = jogadores.find((jogador) => jogador.id === euId)

  // Com "Quem é você nas partidas?" escolhido, o Perfil usa os dados do jogador, mesmo os
  // mudados em Jogadores. Quem já tinha os dois diferentes ganha antes uma cópia do Perfil.
  useEffect(() => {
    const atual = lerPerfil()
    if (eu && atual && !mesmaIdentidade(atual, eu)) unirAoJogador(eu)
  }, [eu])

  // Dia do desafio aberto: a data local de quando abriu (virar a meia-noite jogando não troca o dia).
  const [desafioAberto, setDesafioAberto] = useState<string | null>(null)

  const nome = perfil?.nome || t('profile.defaultName')
  // Com apelido, ele é o título e o nome vai para a linha de baixo, com o clube.
  const titulo = perfil?.apelido || nome
  const detalhe = [perfil?.apelido && nome, perfil?.clube].filter(Boolean).join(' · ')
  const xp = perfil?.xp ?? 0
  const { rank, proximo } = rankDoXp(xp)
  const modulos = modulosDoModo(modo)
  const { concluidos } = lerProgressoGuia(modo)
  const modulosFeitos = modulos.filter((id) => concluidos.includes(id)).length

  if (desafioAberto) return <TelaDesafio data={desafioAberto} aoSair={() => setDesafioAberto(null)} />

  return (
    <section className="pagina-perfil" aria-label={t('menu.profile')}>
      <TituloTela titulo={t('menu.profile')} />

      <div className="perfil-cartao perfil-cabecalho">
        <button
          type="button"
          className={`perfil-avatar${perfil?.avatar ? ' perfil-avatar--foto' : ''}`}
          aria-label={t('profile.avatars.change')}
          title={t('profile.avatars.change')}
          aria-haspopup="dialog"
          onClick={() => setAvatarAberto(true)}
        >
          <AvatarPerfil avatar={avatarDoId(perfil?.avatar)} inicial={inicialDoNome(titulo)} />
          <i className="fas fa-camera perfil-avatar__trocar" aria-hidden="true" />
        </button>
        <div className="perfil-identidade">
          <h2 className="perfil-nome">{titulo}</h2>
          {detalhe && <p className="perfil-detalhe">{detalhe}</p>}
          <p className="perfil-rank">
            <i className="fas fa-medal" aria-hidden="true" />
            {nomeDoRank(rank, t)}
          </p>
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
        {/* Ícone e nome em cada botão: só o ícone não dizia o que cada um fazia (pedido do usuário em 05/12/2026). */}
        <div className="perfil-acoes">
          <button
            type="button"
            className="perfil-acao"
            aria-label={t('profile.editName')}
            title={t('profile.editName')}
            onClick={() => setNomeAberto('editar')}
          >
            <i className="fas fa-user-pen" aria-hidden="true" />
            <span>{t('profile.actions.edit')}</span>
          </button>
          <BotoesProgresso aoAvisar={setAviso} />
        </div>
        {aviso && (
          <p className={`perfil-aviso perfil-aviso--${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>
            {aviso.texto}
          </p>
        )}
      </div>

      {contasPreenchidas(perfil?.contas).length > 0 && (
        <section className="perfil-cartao perfil-contas" aria-labelledby={idContas}>
          <h2 id={idContas}>{t('players.accounts')}</h2>
          <ListaContas contas={perfil?.contas} />
        </section>
      )}

      <CartaoDesafioDia data={dataLocal(new Date())} aoAbrir={() => setDesafioAberto(dataLocal(new Date()))} />

      <section className="perfil-cartao perfil-resumo" aria-labelledby={idResumo}>
        <h2 id={idResumo}>{t('profile.summary')}</h2>
        <dl>
          <div>
            <dt>{t('profile.tutorialModules')}</dt>
            <dd>
              {numero(modulosFeitos)} / {numero(modulos.length)}
            </dd>
          </div>
          {modo === 'riichi' && <ResumoQuizPerfil />}
        </dl>
      </section>

      <CartaoSimuladorPerfil />
      <CartaoSeuJogo />
      <CartaoMaosSalvas />

      <ListaConquistas ganhas={perfil?.conquistas ?? []} />

      {nomeAberto && (
        <ModalEditarPerfil primeiraVez={nomeAberto === 'primeiraVez'} aoFechar={() => setNomeAberto(null)} />
      )}
      {avatarAberto && (
        <ModalAvatar
          atual={perfil?.avatar}
          inicial={inicialDoNome(titulo)}
          aoFechar={() => setAvatarAberto(false)}
        />
      )}
    </section>
  )
}
