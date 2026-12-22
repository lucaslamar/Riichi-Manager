import '@/compartilhado/interface/componentes/sorteio/qualidade-sorteio.css'
import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'

/** Até esse tanto de nomes cabe no painel fechado. Com mais, ele abre para mostrar todos. */
const NOMES_A_VISTA = 4

/**
 * Quem fica de fora, no jeito do painel "Qualidade do sorteio": uma linha com o
 * título e a quantidade, e os nomes embaixo. Com mais de 4, mostra 4 e abre para o resto.
 */
export default function PainelFicamDeFora({ nomes }: { nomes: readonly string[] }) {
  const { t } = useI18n()
  const [aberto, setAberto] = useState(false)
  const expande = nomes.length > NOMES_A_VISTA
  const visiveis = expande && !aberto ? nomes.slice(0, NOMES_A_VISTA) : nomes
  const titulo = t('match.club.sitOutTitle', { count: nomes.length })

  const cabecalho = (
    <>
      <strong>{titulo}</strong>
      <span className="qds-pilula clb-pilula-de-fora">{nomes.length}</span>
      {expande && <i className={`fas fa-chevron-${aberto ? 'up' : 'down'}`} aria-hidden="true" />}
    </>
  )

  return (
    <section className="qds-painel qds-painel--aberto clb-de-fora" aria-label={titulo}>
      {expande ? (
        <button type="button" className="qds-cabecalho" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
          {cabecalho}
        </button>
      ) : (
        <div className="qds-cabecalho clb-de-fora-cabecalho">{cabecalho}</div>
      )}
      <p className="qds-linha clb-de-fora-nomes">
        {visiveis.join(', ')}
        {expande && !aberto && ` ${t('match.club.sitOutMore', { count: nomes.length - NOMES_A_VISTA })}`}
      </p>
      <p className="qds-linha qds-apoio">{t('match.club.sitOutHelp', { count: nomes.length })}</p>
    </section>
  )
}
