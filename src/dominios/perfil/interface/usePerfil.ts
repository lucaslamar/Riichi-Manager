import { useSyncExternalStore } from 'react'
import { assinarPerfil, lerPerfil } from '../persistencia/perfilLocal'

/** O perfil deste aparelho, atualizado a cada gravação (nome, XP). */
export function usePerfil() {
  return useSyncExternalStore(assinarPerfil, lerPerfil)
}
