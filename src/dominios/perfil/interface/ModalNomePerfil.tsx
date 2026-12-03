import { useId, useState, type FormEvent } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { TAMANHO_MAXIMO_NOME } from '../logica/perfil'
import { definirNome } from '../persistencia/perfilLocal'
import './pagina-perfil.css'

/**
 * "Como você quer ser chamado?", no primeiro acesso ao Perfil. Pular (Depois,
 * X, Esc ou toque fora) deixa o nome padrão, e a pergunta não volta: o nome,
 * o apelido, o clube e os nicks mudam depois pelo lápis do Perfil.
 */
export default function ModalNomePerfil({ aoFechar }: { aoFechar: () => void }) {
  const { t } = useI18n()
  const id = useId()
  const [nome, setNome] = useState('')

  const salvar = (evento?: FormEvent) => {
    evento?.preventDefault()
    definirNome(nome)
    aoFechar()
  }
  const pular = () => {
    definirNome('')
    aoFechar()
  }

  return (
    <Modal
      titulo={t('profile.nameQuestion')}
      subtitulo={t('profile.nameHelp')}
      aoFechar={pular}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      className="modal-nome-perfil"
      rodape={
        <div className="modal-nome-perfil__acoes">
          <button type="button" className="btn-contorno" onClick={pular}>
            {t('profile.later')}
          </button>
          <button type="submit" form={`${id}-form`} className="btn-primario">
            {t('profile.start')}
          </button>
        </div>
      }
    >
      <form id={`${id}-form`} className="modal-nome-perfil__form" onSubmit={salvar}>
        <label htmlFor={`${id}-nome`}>{t('profile.nameLabel')}</label>
        <input
          id={`${id}-nome`}
          className="entrada-perfil"
          type="text"
          value={nome}
          maxLength={TAMANHO_MAXIMO_NOME}
          placeholder={t('profile.defaultName')}
          autoComplete="nickname"
          enterKeyHint="done"
          onChange={(evento) => setNome(evento.target.value)}
        />
      </form>
    </Modal>
  )
}
