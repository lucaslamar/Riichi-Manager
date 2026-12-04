import { useEffect, useState } from 'react'

/** Quanto tempo o aviso fica na tela. */
const DURACAO = 1800

/**
 * Aviso rápido no topo com os pontos de uma etapa ("+3 Han e fu certos!"). Cada
 * texto novo (com outra `chave`) aparece de novo e some sozinho.
 */
export function AvisoPontos({ texto, chave }: { texto: string | null; chave: number }) {
  const [visivel, setVisivel] = useState(false)
  useEffect(() => {
    if (!texto) return
    setVisivel(true)
    const tempo = window.setTimeout(() => setVisivel(false), DURACAO)
    return () => window.clearTimeout(tempo)
  }, [texto, chave])

  return (
    <div className="treino-aviso-pontos" role="status" aria-live="polite">
      {visivel && texto && <span>{texto}</span>}
    </div>
  )
}
