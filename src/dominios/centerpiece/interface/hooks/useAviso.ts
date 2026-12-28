import { useCallback, useEffect, useRef, useState } from 'react'
import { agendarFimDoAviso } from '@/compartilhado/preferencias/tempoDosAvisos'

const DURACAO_MS = 2500

/** Aviso curto no rodapé (toast), que some sozinho. Usa a classe `.ptd-aviso` e o `BotaoFecharAviso`. */
export function useAviso() {
  const [aviso, setAviso] = useState<string | null>(null)
  const temporizador = useRef<number | undefined>(undefined)

  const mostrar = useCallback((texto: string) => {
    window.clearTimeout(temporizador.current)
    setAviso(texto)
    temporizador.current = agendarFimDoAviso(() => setAviso(null), DURACAO_MS)
  }, [])
  const fechar = useCallback(() => setAviso(null), [])

  useEffect(() => () => window.clearTimeout(temporizador.current), [])

  return { aviso, mostrar, fechar }
}
