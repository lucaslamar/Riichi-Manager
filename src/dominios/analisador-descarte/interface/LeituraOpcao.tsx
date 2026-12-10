import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import './analisador.css'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import type { LeituraDescarte } from '../logica/tipos'

/**
 * Leitura da mão depois do descarte (Riichi Book 1, caps. 1 a 4, com texto
 * próprio): que tenpai as compras úteis trazem, os blocos complexos que ficam
 * e o valor que a mão já mostra. O Aprender e o Simulador usam com a mão de 13. `completa` traz a explicação de cada bloco
 * (só no melhor descarte, para a lista não crescer demais).
 */
export function LeituraOpcao({
  leitura,
  total,
  completa = false,
}: {
  leitura?: LeituraDescarte
  /** Pedras úteis da mão, para o "N de total". */
  total: number
  completa?: boolean
}) {
  const { t } = useI18n()
  if (!leitura) return null
  const valor = [
    leitura.doras > 0 && t('discardAnalyzer.reading.doras', { count: leitura.doras }),
    ...leitura.caminhos.map((caminho) => t(`discardAnalyzer.reading.paths.${caminho}`)),
  ].filter(Boolean) as string[]

  return (
    <div className="leitura-opcao">
      {leitura.pedrasBoas !== undefined && total > 0 && (
        <p className="leitura-opcao-linha">
          <i className="fas fa-arrow-trend-up" aria-hidden="true" />{' '}
          {t('discardAnalyzer.reading.goodDraws', { boas: leitura.pedrasBoas, total })}
          {leitura.esperaMedia ? ` ${t('discardAnalyzer.reading.averageWait', { media: leitura.esperaMedia.toLocaleString() })}` : ''}
        </p>
      )}
      {leitura.formas.length > 0 && (
        <div className="leitura-opcao-formas">
          <span className="opcao-descarte-rotulo">{t('discardAnalyzer.reading.shapes')}</span>
          <ul>
            {leitura.formas.map(({ forma, pedras }) => (
              <li key={pedras.join('')} className="leitura-opcao-forma">
                <span className="leitura-opcao-forma-topo">
                  <span className="leitura-opcao-pedras">
                    {pedras.map((pedra, ordem) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: pedras em ordem
                      <span key={ordem} className="chip-pedra">
                        <PedraSvg pedra={pedra} />
                      </span>
                    ))}
                  </span>
                  <strong>{t(`discardAnalyzer.reading.shapeNames.${forma}`)}</strong>
                </span>
                {completa && <span className="leitura-opcao-explica">{t(`discardAnalyzer.reading.shapeHints.${forma}`)}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {valor.length > 0 && (
        <p className="leitura-opcao-valor">
          <span className="opcao-descarte-rotulo">{t('discardAnalyzer.reading.value')}</span>
          {valor.map((texto) => (
            <span key={texto} className="leitura-opcao-pilula">
              {texto}
            </span>
          ))}
        </p>
      )}
    </div>
  )
}
