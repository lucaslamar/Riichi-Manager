import { useId, useState, type FormEvent } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { TAMANHO_MAXIMO_NOME } from '../logica/perfil'
import { definirNome } from '../persistencia/perfilLocal'
import './pagina-perfil.css'

interface PropsModalNomePerfil {
  /** Primeiro acesso ao Perfil: "Começar" e "Depois". Editar: "Salvar" e "Cancelar". */
  primeiraVez?: boolean
  nomeAtual?: string
  aoFechar: () => void
}

/**
 * "Como você quer ser chamado?", no primeiro acesso ao Perfil. Pular (Depois,
 * X, Esc ou toque fora) deixa o nome padrão, e a pergunta não volta: o nome
 * muda depois pelo lápis do Perfil.
 */
export default function ModalNomePerfil({ primeiraVez = false, nomeAtual = '', aoFechar }: PropsModalNomePerfil) {
  const { t } = useI18n()
  const id = useId()
  const [nome, setNome] = useState(nomeAtual)

  const salvar = (evento?: FormEvent) => {
    evento?.preventDefault()
    definirNome(nome)
    aoFechar()
  }
  const pular = () => {
    if (primeiraVez) definirNome('')
    aoFechar()
  }

  return (
    <Modal
      titulo={t(primeiraVez ? 'profile.nameQuestion' : 'profile.editName')}
      subtitulo={primeiraVez ? t('profile.nameHelp') : undefined}
      aoFechar={pular}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      className="modal-nome-perfil"
      rodape={
        <div className="modal-nome-perfil__acoes">
          <button type="button" className="btn-contorno" onClick={pular}>
            {t(primeiraVez ? 'profile.later' : 'actions.cancel')}
          </button>
          <button type="submit" form={`${id}-form`} className="btn-primario">
            {t(primeiraVez ? 'profile.start' : 'profile.save')}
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
