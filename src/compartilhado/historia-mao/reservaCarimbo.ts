import { useLayoutEffect, useState, type RefObject } from 'react'

/** No empilhado, a foto nunca fica abaixo de 36% da altura útil. */
const FOTO_MINIMA = 0.36
const RESERVA = 76

/**
 * Se o empilhado reserva os 76px do carimbo embaixo dos yaku. A reserva sai
 * quando não cabe mais nada (o painel transborda com a foto já no mínimo) e
 * só volta se a foto puder perder os 76px e continuar com 36% ou mais: assim a
 * foto é a última a encolher e a decisão não fica oscilando.
 */
export function useReservaCarimbo(
  painelRef: RefObject<HTMLDivElement>,
  colunaFotoRef: RefObject<HTMLDivElement>,
  ativo: boolean,
): boolean {
  const [reservar, setReservar] = useState(true)

  useLayoutEffect(() => {
    const painel = painelRef.current
    const coluna = colunaFotoRef.current
    const corpo = coluna?.closest<HTMLElement>('.historia-mao-previa-corpo')
    if (!ativo || !painel || !coluna || !corpo) return
    const medir = () => {
      const minimo = corpo.clientHeight * FOTO_MINIMA
      const transborda = painel.scrollHeight > painel.clientHeight + 1
      setReservar((atual) => {
        if (atual && transborda) return false
        if (!atual && coluna.offsetHeight - RESERVA >= minimo) return true
        return atual
      })
    }
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(painel)
    observador.observe(coluna)
    observador.observe(corpo)
    return () => observador.disconnect()
  }, [painelRef, colunaFotoRef, ativo])

  return reservar
}
