import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { rotuloShanten } from '@/dominios/analisador-descarte/interface/rotulos'
import { TOTAL_TIPOS } from '@/dominios/analisador-descarte/logica/pedras'
import { shantenContagem } from '@/dominios/analisador-descarte/logica/shanten'
import { ganharXp } from '@/dominios/perfil/persistencia/xpLocal'
import { eventoDoSimulador, OPCOES_SHANTEN, respostaCertaDoShanten } from '../logica/resumo'
import { registrarShantenSimulador } from '../persistencia/simuladorLocal'

export const contagemDasPedras = (pedras: readonly number[]) => {
  const contagem = new Array<number>(TOTAL_TIPOS).fill(0)
  for (const pedra of pedras) contagem[pedra]++
  return contagem
}

export interface ShantenRespondido {
  resposta: number
  shanten: number
  acertou: boolean
  xp: number
}

/** O shanten da mão e a resposta, com o XP só nas mãos que contam. */
export function useResponderShanten(semente: string, oficial: boolean) {
  return (
    pedras: readonly number[],
    resposta: number,
    chave: string,
    xp: number,
  ): ShantenRespondido => {
    const shanten = shantenContagem(contagemDasPedras(pedras), 0)
    const acertou = resposta === respostaCertaDoShanten(shanten)
    if (oficial) registrarShantenSimulador(acertou)
    const ganho = oficial && acertou ? ganharXp([eventoDoSimulador(semente, chave, xp)]) : 0
    return { resposta, shanten, acertou, xp: ganho }
  }
}

/** Opções de 0 a 5, com o 5 valendo "5 ou mais". */
export function useRotuloShanten() {
  const { t } = useI18n()
  return (shanten: number) =>
    shanten === OPCOES_SHANTEN[OPCOES_SHANTEN.length - 1]
      ? t('training.simulator.shanten.fivePlus')
      : rotuloShanten(t, shanten)
}

/** "Certo! 2-shanten" ou "Era 2-shanten". */
export function tituloDoShanten(
  traduzir: ReturnType<typeof useI18n>['t'],
  { acertou, shanten }: ShantenRespondido,
): string {
  const valor = rotuloShanten(traduzir, shanten)
  return acertou
    ? traduzir('training.simulator.shanten.right', { shanten: valor })
    : traduzir('training.simulator.shanten.was', { shanten: valor })
}
