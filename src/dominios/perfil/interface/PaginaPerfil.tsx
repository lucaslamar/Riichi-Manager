import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import TituloTela from '@/compartilhado/interface/layout/TituloTela'
import './pagina-perfil.css'

/** Tela Perfil, por enquanto só o lugar na barra: rank, XP e estatísticas chegam depois. */
export default function PaginaPerfil() {
  const { t } = useI18n()

  return (
    <section className="pagina-perfil" aria-label={t('menu.profile')}>
      <TituloTela titulo={t('menu.profile')} />
      <i className="fas fa-circle-user pagina-perfil__icone" aria-hidden="true" />
      <p>{t('profile.soon')}</p>
    </section>
  )
}
