import { useId } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { ordenarJogadores } from '@/dominios/jogadores/logica/jogadores'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'

/**
 * "Quem é você nas partidas?": o único lugar onde se marca o jogador deste
 * aparelho. As conquistas de partida e o "Você × outro" do Ranking usam esse jogador.
 */
export default function EscolherEu() {
  const { t, idioma } = useI18n()
  const { jogadores } = useJogadores()
  const { euId, definirEu } = useEu()
  const idCampo = useId()
  const opcoes = ordenarJogadores(
    jogadores.filter((jogador) => !jogador.arquivado || jogador.id === euId),
    idioma,
  )

  if (opcoes.length === 0) return <p className="perfil-conquistas__nota">{t('profile.badges.me.empty')}</p>

  return (
    <div className="perfil-eu">
      <label htmlFor={idCampo}>{t('profile.badges.me.label')}</label>
      <select id={idCampo} value={euId ?? ''} onChange={(evento) => definirEu(evento.target.value || null)}>
        <option value="">{t('profile.badges.me.none')}</option>
        {opcoes.map((jogador) => (
          <option key={jogador.id} value={jogador.id}>
            {jogador.nome}
          </option>
        ))}
      </select>
      <p className="perfil-conquistas__nota">{t('profile.badges.me.help')}</p>
    </div>
  )
}
