import { useI18n } from '@/compartilhado/i18n/I18nProvider'

export const ID_CONTEUDO = 'conteudo'

/** Primeiro item do Tab: leva o foco direto ao conteúdo, sem passar pelo menu. Só aparece com o foco. */
export default function PularParaConteudo() {
  const { t } = useI18n()
  return (
    <a
      href={`#${ID_CONTEUDO}`}
      className="pular-para-conteudo"
      onClick={(evento) => {
        evento.preventDefault()
        const conteudo = document.getElementById(ID_CONTEUDO)
        if (!conteudo) return
        // O main só recebe foco por aqui: um clique no fundo da tela não rouba o foco.
        conteudo.tabIndex = -1
        conteudo.addEventListener('blur', () => conteudo.removeAttribute('tabindex'), { once: true })
        conteudo.focus()
      }}
    >
      {t('global.skipToContent')}
    </a>
  )
}
