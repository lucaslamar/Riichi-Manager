import { useDeferredValue, useMemo } from 'react'
import type { Mao } from '@/dominios/calculadora-mao/logica/tipos'
import { analisarTreze, type ResultadoTreze } from '../logica'

/** Shanten da mão de 13 pedras, antes da compra (só leitura da calculadora). */
export function useShantenTreze(mao: Mao, ativo: boolean): ResultadoTreze | null {
  const maoAdiada = useDeferredValue(mao)
  return useMemo(() => {
    if (!ativo || maoAdiada.pedras.length !== 13 - 3 * maoAdiada.melds.length) return null
    return analisarTreze({
      mao: maoAdiada.pedras,
      melds: maoAdiada.melds.map((meld) => ({ pedras: meld.pedras, sequencia: meld.tipo === 'chii' })),
      visiveis: [...maoAdiada.dora, ...maoAdiada.descartes],
      sanma: !!maoAdiada.sanma,
    })
  }, [ativo, maoAdiada])
}
