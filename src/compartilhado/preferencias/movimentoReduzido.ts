import { useMediaQuery } from '@/compartilhado/interface/hooks/useMediaQuery'
import { usePreferencias } from './PreferenciasProvider'

const CONSULTA_MOVIMENTO = '(prefers-reduced-motion: reduce)'

/** Vale o ajuste Movimento ou o pedido do aparelho. Para efeitos e gestos, fora do render. */
export function movimentoReduzido(): boolean {
  return (
    document.body.classList.contains('menos-movimento') ||
    (window.matchMedia?.(CONSULTA_MOVIMENTO).matches ?? false)
  )
}

/** O mesmo, para o componente que muda na hora com o ajuste. */
export function useMovimentoReduzido(): boolean {
  const pedidoDoAparelho = useMediaQuery(CONSULTA_MOVIMENTO)
  return usePreferencias().movimento === 'reduzido' || pedidoDoAparelho
}
