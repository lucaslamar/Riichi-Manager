import type { ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { AVATARES, GRUPOS_AVATAR } from '../logica/avatares'
import { salvarAvatar } from '../persistencia/perfilLocal'
import AvatarPerfil from './AvatarPerfil'

/** Escolher a foto do Perfil: tocar numa já troca e fecha. */
export default function ModalAvatar({
  atual,
  inicial,
  aoFechar,
}: {
  atual?: string
  inicial: string
  aoFechar: () => void
}) {
  const { t } = useI18n()
  const escolher = (id: string | null) => {
    salvarAvatar(id)
    aoFechar()
  }
  const opcao = (id: string | null, nome: string, conteudo: ReactNode) => (
    <li key={id ?? 'inicial'}>
      <button
        type="button"
        className={id ? 'perfil-avatar perfil-avatar--opcao' : 'perfil-avatar'}
        aria-label={nome}
        title={nome}
        aria-pressed={(atual ?? null) === id}
        onClick={() => escolher(id)}
      >
        {conteudo}
      </button>
    </li>
  )

  return (
    <Modal
      titulo={t('profile.avatars.title')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="media"
      className="modal-avatar"
    >
      <ul className="modal-avatar__grade">{opcao(null, t('profile.avatars.initial'), inicial)}</ul>
      {GRUPOS_AVATAR.map((grupo) => (
        <section key={grupo} className="modal-avatar__grupo">
          <h3>{t(`profile.avatars.groups.${grupo}`)}</h3>
          <ul className="modal-avatar__grade">
            {AVATARES.filter((avatar) => avatar.grupo === grupo).map((avatar) =>
              opcao(
                avatar.id,
                t(avatar.rotulo?.chave ?? `profile.avatars.items.${avatar.id}`, avatar.rotulo?.valores),
                <AvatarPerfil avatar={avatar} inicial={inicial} />,
              ),
            )}
          </ul>
        </section>
      ))}
    </Modal>
  )
}
