import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import BotaoFecharAviso from '@/compartilhado/interface/componentes/BotaoFecharAviso'
import type { ResultadoAnalise } from '../logica/tipos'
import type { ModoDefesa, ResultadoTreze } from '../logica'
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
export function LinhaStatusDescarte({
  resultado,
  conselhoRiichi,
  defesa,
  aoAbrir,
}: PropsLinhaStatusDescarte) {
  const { t } = useI18n()
  const melhor = resultado.opcoes[0]
  const estado = rotuloShanten(t, melhor.shanten, melhor.perfeito)
  const nivel = melhor.shanten <= 0 ? 'tenpai' : melhor.perfeito ? 'perfeito' : 'shanten'
  const espera = melhor.espera
    ? t('discardAnalyzer.wait', { forma: t(`discardAnalyzer.forms.${melhor.espera.forma}`) })
    : null

  return (
    <button
      type="button"
      className="linha-status-descarte"
      onClick={aoAbrir}
      aria-label={t('discardAnalyzer.openDetails')}
    >
      <span className="linha-status-descarte-texto">
        <span className={`selo-shanten selo-shanten--${nivel}`}>{estado}</span>
        <span className="linha-status-descarte-espera">
          {[
            espera,
            t('discardAnalyzer.tiles', { count: melhor.totalUkeire }),
            melhor.leitura?.pedrasBoas !== undefined &&
              melhor.totalUkeire > 0 &&
              t('discardAnalyzer.reading.goodShort', { count: melhor.leitura.pedrasBoas }),
            defesa && defesa !== 'atacar' && t(`discardAnalyzer.defenseShort.${defesa}`),
            conselhoRiichi &&
              t(
                conselhoRiichi.riichi ? 'discardAnalyzer.riichiShort' : 'discardAnalyzer.damaShort',
              ),
          ]
            .filter(Boolean)
            .join(' · ')}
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

/** Mão de 13 pedras, antes da compra: o shanten, quantas pedras ela aceita e, no tenpai, a espera. Só informa. */
export function LinhaTreze({ treze }: { treze: ResultadoTreze }) {
  const { t } = useI18n()
  const nivel = treze.shanten <= 0 ? 'tenpai' : treze.perfeito ? 'perfeito' : 'shanten'
  const espera = treze.espera
    ? t('discardAnalyzer.wait', { forma: t(`discardAnalyzer.forms.${treze.espera.forma}`) })
    : null
  return (
    <p className="linha-status-descarte linha-treze" role="status">
      <span className="linha-status-descarte-texto">
        <span className={`selo-shanten selo-shanten--${nivel}`}>
          {rotuloShanten(t, treze.shanten, treze.perfeito)}
        </span>
        <span className="linha-status-descarte-espera">
          {[
            espera,
            t(
              treze.shanten <= 0 ? 'discardAnalyzer.winningTiles' : 'discardAnalyzer.acceptsTiles',
              { count: treze.totalUkeire },
            ),
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </span>
    </p>
  )
}

/** "Descartou 6m · Desfazer", logo depois do descarte automático. */
export function AvisoDesfazerDescarte({
  pedra,
  aoDesfazer,
  aoFechar,
}: {
  pedra: string
  aoDesfazer: () => void
  aoFechar: () => void
}) {
  const { t } = useI18n()
  return (
    <p className="aviso-desfazer-descarte" role="status">
      <span className="chip-pedra aviso-desfazer-pedra">
        <PedraSvg pedra={pedra} />
      </span>
      <span className="aviso-desfazer-texto">{t('discardAnalyzer.discarded', { tile: nomePedraAcessivel(pedra) })}</span>
      <button type="button" className="btn-desfazer-descarte" onClick={aoDesfazer}>
        <i className="fas fa-rotate-left" aria-hidden="true" /> {t('discardAnalyzer.undo')}
      </button>
      <BotaoFecharAviso aoFechar={aoFechar} />
    </p>
  )
}
