import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { Cadeira } from '../../logica/partida'
import type { Penalidade } from '../../logica/penalidades'

/** "Chombo ×2 · Juiz: motivo". Só para telas do app: o motivo não sai em texto nem imagem. */
export function useTextoPenalidades() {
  const { t } = useI18n()
  return (penalidades: readonly Penalidade[] | undefined, cadeira: Cadeira): string => {
    const dele = penalidades?.filter((item) => item.cadeira === cadeira) ?? []
    const chombos = dele.filter(({ tipo }) => tipo === 'chombo').length
    return [
      ...(chombos > 0 ? [t('match.penalties.chomboTimes', { times: chombos })] : []),
      ...dele
        .filter(({ tipo }) => tipo === 'juiz')
        .map(({ motivo }) => (motivo ? t('match.penalties.judgeReason', { reason: motivo }) : t('match.penalties.judge'))),
    ].join(' · ')
  }
}
