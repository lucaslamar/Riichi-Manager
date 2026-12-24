import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { EntradaLista } from '../../logica/listaClube'

/** Nome numa mesa sorteada ou na espera, com o ícone de convidado para quem não tem cadastro. */
export default function NomeDoAssento({ entrada }: { entrada: EntradaLista }) {
  const { t } = useI18n()
  return (
    <strong className="clb-assento-nome">
      {entrada.nome}
      {!entrada.jogadorId && (
        <span className="clb-convidado" aria-label={t('match.club.guestShort')}>
          <i className="far fa-user" aria-hidden="true" />
        </span>
      )}
    </strong>
  )
}
