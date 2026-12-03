import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { contasPreenchidas, type ContasOnline } from '../../logica/contasOnline'
import '../jogadores.css'

/** Os nicks e IDs preenchidos, um site por linha. Sem nenhum, não mostra nada. */
export default function ListaContas({ contas, className = '' }: { contas?: ContasOnline; className?: string }) {
  const { t } = useI18n()
  const preenchidas = contasPreenchidas(contas)
  if (preenchidas.length === 0) return null

  return (
    <ul className={`lista-contas ${className}`.trim()} aria-label={t('players.accounts')}>
      {preenchidas.map(({ plataforma, nome, nick, id }) => (
        <li key={plataforma}>
          <strong>{nome}</strong>
          {nick && <span className="lista-contas__nick">{nick}</span>}
          {id && <span>{t('players.accountIdValue', { id })}</span>}
        </li>
      ))}
    </ul>
  )
}
