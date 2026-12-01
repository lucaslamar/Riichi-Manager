import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import { rotuloShanten } from './rotulos'
import type { MaoLonge, PedraIsolada } from './useAnaliseDescarte'
import './analisador.css'

/** Ranques D, DD e DDD (não-suji) contam como perigosos. */
const NIVEL_PERIGOSO = 2

/** Pedras isoladas na ordem de descarte (ver `useAnaliseDescarte`), com o ranque embaixo. */
export function PedrasIsoladas({ isoladas, compacta = false }: { isoladas: PedraIsolada[]; compacta?: boolean }) {
  const { t } = useI18n()
  if (isoladas.length === 0) return null
  return (
    <span className={`pedras-isoladas ${compacta ? 'compacta' : ''}`.trim()} aria-label={t('discardAnalyzer.isolated')}>
      {isoladas.map(({ pedra, perigo }) => (
        <span
          key={pedra}
          className={`pedra-isolada ${perigo && perigo.nivel <= NIVEL_PERIGOSO ? 'perigosa' : ''}`.trim()}
          title={
            perigo
              ? `${nomePedraAcessivel(pedra)}: ${perigo.ranque} (${t(`discardAnalyzer.safety.${perigo.motivo}`)})`
              : nomePedraAcessivel(pedra)
          }
        >
          <span className="chip-pedra">
            <PedraSvg pedra={pedra} />
          </span>
          {perigo && !compacta && <span className="pedra-isolada-ranque">{perigo.ranque}</span>}
        </span>
      ))}
    </span>
  )
}

/**
 * De 3-shanten para cima: o shanten, quantas pedras pioram a mão e as isoladas
 * (até 3, na ordem de descarte), sem recomendar um descarte. Abre a folha para marcar
 * os descartes dos outros e ver o perigo de cada isolada.
 */
export function AvisoShantenLonge({ longe, aoAbrir }: { longe: MaoLonge; aoAbrir: () => void }) {
  const { t } = useI18n()
  return (
    <button type="button" className="linha-status-descarte aviso-shanten-longe" onClick={aoAbrir} aria-label={t('discardAnalyzer.openDetails')}>
      <span className="linha-status-descarte-texto">
        <span className="selo-shanten selo-shanten--shanten">{rotuloShanten(t, longe.shanten)}</span>
        <span className="linha-status-descarte-espera">
          {longe.piora > 0
            ? t('discardAnalyzer.farWarning', { count: longe.piora, pior: rotuloShanten(t, longe.shanten + 1) })
            : t('discardAnalyzer.farNoWorse')}
        </span>
      </span>
      {longe.isoladas.length > 0 && (
        <span className="linha-status-descarte-descarte">
          <span className="linha-status-descarte-rotulo">{t('discardAnalyzer.isolated')}</span>
          <PedrasIsoladas isoladas={longe.isoladas.slice(0, 3)} compacta />
        </span>
      )}
      <i className="fas fa-chevron-right linha-status-descarte-seta" aria-hidden="true" />
    </button>
  )
}
