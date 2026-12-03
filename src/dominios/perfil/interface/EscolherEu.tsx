import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import SeletorJogador from '@/dominios/jogadores/interface/componentes/SeletorJogador'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import { partesDoNome } from '@/dominios/jogadores/logica/jogadores'

/**
 * "Quem é você nas partidas?", no Editar do Perfil, depois do Clube: o único
 * lugar onde se escolhe o jogador deste aparelho. Abre a folha de escolher
 * jogador das partidas, só para escolher (sem favoritar nem cadastrar). As conquistas de partida e o
 * "Você ×" do Ranking usam esse jogador. Vale na hora, sem esperar o Salvar.
 */
export default function EscolherEu() {
  const { t } = useI18n()
  const { jogadores } = useJogadores()
  const { euId, definirEu } = useEu()
  const [aberto, setAberto] = useState(false)
  const eu = jogadores.find((jogador) => jogador.id === euId)

  return (
    <>
      <button type="button" className="perfil-eu" aria-haspopup="dialog" onClick={() => setAberto(true)}>
        <i className={`fas ${eu ? 'fa-user-check' : 'fa-user'} perfil-eu__icone`} aria-hidden="true" />
        <span className="perfil-eu__textos">
          <span className="perfil-eu__rotulo">{t('profile.badges.me.label')}</span>
          <span className="perfil-eu__valor">{eu ? partesDoNome(eu).principal : t('profile.badges.me.none')}</span>
        </span>
        <i className="fas fa-chevron-right perfil-eu__seta" aria-hidden="true" />
      </button>
      {aberto && (
        <SeletorJogador
          titulo={t('profile.badges.me.label')}
          soEscolher
          textoVazio={t('profile.badges.me.empty')}
          // Você já vem primeiro, com o selo "Você": tocar de novo volta para "Ninguém".
          aoEscolher={(jogador) => {
            definirEu(jogador.id === euId ? null : jogador.id)
            setAberto(false)
          }}
          aoFechar={() => setAberto(false)}
        />
      )}
    </>
  )
}
