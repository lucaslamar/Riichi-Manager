import { useEffect, useState } from 'react'

/** Agora, atualizado a cada segundo enquanto algum relógio corre. */
export function useAgora(ativo: boolean) {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    if (!ativo) return
    const intervalo = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(intervalo)
  }, [ativo])
  return ativo ? agora : Date.now()
}
