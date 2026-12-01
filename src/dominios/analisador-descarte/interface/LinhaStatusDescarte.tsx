import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import type { ResultadoAnalise } from '../logica/tipos'
import type { ModoDefesa } from '../logica'
import type { ConselhoRiichi } from './conselhoRiichi'
import { rotuloShanten } from './rotulos'
import './analisador.css'

interface PropsLinhaStatusDescarte {
  resultado: ResultadoAnalise
  conselhoRiichi: ConselhoRiichi | null
  defesa: ModoDefesa | null
  aoAbrir: () => void
}

/** Selo do estado (tenpai, n-shanten, perfeito), forma da espera e a pedra a descartar. */
export function LinhaStatusDescarte({ resultado, conselhoRiichi, defesa, aoAbrir }: PropsLinhaStatusDescarte) {
  const { t } = useI18n()
  const melhor = resultado.opcoes[0]
  const estado = rotuloShanten(t, melhor.shanten, melhor.perfeito)
  const nivel = melhor.shanten <= 0 ? 'tenpai' : melhor.perfeito ? 'perfeito' : 'shanten'
  const espera = melhor.espera
    ? t('discardAnalyzer.wait', { forma: t(`discardAnalyzer.forms.${melhor.espera.forma}`) })
    : null

  return (
    <button type="button" className="linha-status-descarte" onClick={aoAbrir} aria-label={t('discardAnalyzer.openDetails')}>
      <span className="linha-status-descarte-texto">
        <span className={`selo-shanten selo-shanten--${nivel}`}>{estado}</span>
        <span className="linha-status-descarte-espera">
          {[
            espera,
            t('discardAnalyzer.tiles', { count: melhor.totalUkeire }),
            defesa && defesa !== 'atacar' && t(`discardAnalyzer.defenseShort.${defesa}`),
            conselhoRiichi && t(conselhoRiichi.riichi ? 'discardAnalyzer.riichiShort' : 'discardAnalyzer.damaShort'),
          ].filter(Boolean).join(' · ')}
        </span>
      </span>
      <span className="linha-status-descarte-descarte">
        <span className="linha-status-descarte-rotulo">{t('discardAnalyzer.discardShort')}</span>
        <span className="chip-pedra linha-status-descarte-pedra">
          <PedraSvg pedra={melhor.pedra} />
        </span>
      </span>
      <i className="fas fa-chevron-right linha-status-descarte-seta" aria-hidden="true" />
    </button>
  )
}

/** De 3-shanten para cima: só o estado e quantas pedras pioram a mão, sem recomendar descarte. */
export function AvisoShantenLonge({ shanten, piora }: { shanten: number; piora: number }) {
  const { t } = useI18n()
  return (
    <p className="linha-status-descarte aviso-shanten-longe" role="status">
      <span className="selo-shanten selo-shanten--shanten">{rotuloShanten(t, shanten)}</span>
      <span className="linha-status-descarte-espera">
        {piora > 0
          ? t('discardAnalyzer.farWarning', { count: piora, pior: rotuloShanten(t, shanten + 1) })
          : t('discardAnalyzer.farNoWorse')}
      </span>
    </p>
  )
}
