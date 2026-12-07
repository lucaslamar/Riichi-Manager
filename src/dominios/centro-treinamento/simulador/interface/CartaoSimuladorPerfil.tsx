import { useId } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { lerEstatisticasSimulador } from '../persistencia/simuladorLocal'

/**
 * Números do Simulador no Perfil (spec simulador.md Goals 2 e 9): mãos jogadas,
 * precisão média e melhor, taxa de tenpai e precisão de shanten. Só aparece
 * depois da primeira mão ou da primeira pergunta de shanten que contou.
 */
export function CartaoSimuladorPerfil() {
  const { t, idioma, numero } = useI18n()
  const id = useId()
  const estatisticas = lerEstatisticasSimulador()
  if (estatisticas.jogadas === 0 && estatisticas.shantenRespondidas === 0) return null
  const porcento = (valor: number) => valor.toLocaleString(idioma, { style: 'percent' })
  const linhas: [string, string][] = [
    [t('training.simulator.stats.hands'), numero(estatisticas.jogadas)],
    ...(estatisticas.jogadas > 0
      ? ([
          [t('training.simulator.stats.averagePrecision'), porcento(estatisticas.precisaoMedia)],
          [t('training.simulator.stats.bestPrecision'), porcento(estatisticas.melhorPrecisao)],
          [
            t('training.simulator.stats.tenpaiRate'),
            porcento(estatisticas.tenpais / estatisticas.jogadas),
          ],
        ] as [string, string][])
      : []),
    ...(estatisticas.shantenRespondidas > 0
      ? ([
          [
            t('training.simulator.stats.shantenPrecision'),
            porcento(estatisticas.shantenCertas / estatisticas.shantenRespondidas),
          ],
        ] as [string, string][])
      : []),
  ]
  return (
    <section className="perfil-cartao perfil-resumo" aria-labelledby={id}>
      <h2 id={id}>
        <i className="fas fa-chess-board" aria-hidden="true" /> {t('training.modes.simulador.name')}
      </h2>
      <dl>
        {linhas.map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
