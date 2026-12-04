import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { textoDetalheFu } from '@/dominios/calculadora-mao/logica/traducoes'
import type { DetalheFuTreino } from '../logica/tipos'

/**
 * Composição do fu no jeito do resultado da Calculadora: cada parte (base, tsumo,
 * menzen ron, grupos, espera, par) e, quando a soma não é redonda, o
 * arredondamento para a dezena de cima. Fica dentro de um `.modal-resultado`.
 */
export function ComposicaoFu({ detalhes, fu }: { detalhes: DetalheFuTreino[]; fu: number }) {
  const { t } = useI18n()
  const soma = detalhes.reduce((total, detalhe) => total + detalhe.fu, 0)
  return (
    <>
      <div className="divisor-resultado" />
      <div className="rotulo-lista-resultado">{t('hanFu.fu')}</div>
      <div className="lista-fu">
        {detalhes.map((detalhe, indice) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a composição não muda durante a pergunta
          <span key={indice} className="chip-fu">
            <strong>{t('calculator.fuCount', { count: detalhe.fu })}</strong>
            <span>{t(detalhe.tipo)}</span>
            <small>{textoDetalheFu(detalhe, t)}</small>
          </span>
        ))}
      </div>
      <p className="treino-arredondamento">
        {soma === fu ? t('training.points.fuTotal', { fu }) : t('training.points.fuRounded', { sum: soma, fu })}
      </p>
    </>
  )
}
