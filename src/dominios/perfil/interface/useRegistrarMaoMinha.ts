import { useEffect } from 'react'
import type { MaoMinha } from '../logica/perfil'
import { definirMaoMinha, maoEstaMarcada } from '../persistencia/xpLocal'

/** Um id por mão (pela assinatura): calcular de novo a mesma mão não conta duas vezes. */
const IDS_DAS_MAOS = new Map<string, string>()

function idDaMao(assinatura: string): string {
  const salvo = IDS_DAS_MAOS.get(assinatura)
  if (salvo) return salvo
  const novo = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  IDS_DAS_MAOS.set(assinatura, novo)
  return novo
}

/**
 * Ao abrir o resultado: com "Essa mão é minha" ligado, a mão entra nas conquistas
 * do Perfil. Desligado depois, a mesma mão calculada de novo sai da lista (as
 * conquistas que ela deu ficam).
 */
export function useRegistrarMaoMinha(
  assinatura: string,
  minha: boolean,
  resumo: () => Omit<MaoMinha, 'id' | 'data'>,
) {
  useEffect(() => {
    const id = idDaMao(assinatura)
    if (minha === maoEstaMarcada(id)) return
    definirMaoMinha({ id, data: new Date().toISOString(), ...resumo() }, minha)
    // O resumo sai da mesma mão da assinatura: só ela e a marca mudam o registro.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assinatura, minha])
}
