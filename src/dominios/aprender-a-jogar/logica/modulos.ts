import type { ModoJogo } from '@/compartilhado/modo-jogo/tipos'
import { conteudoGuia } from '../conteudo'
import { MODULOS_MCR } from '../conteudo/mcr/modulos'

/** Os ids dos módulos do Riichi são os mesmos em todos os idiomas. */
const MODULOS_RIICHI = conteudoGuia('pt-BR').tutorialParts.flatMap((parte) =>
  parte.modules.map((modulo) => modulo.id),
)

/** Ids dos módulos do livro do modo, na ordem. */
export function modulosDoModo(modo: ModoJogo): readonly string[] {
  return modo === 'mcr' ? MODULOS_MCR : MODULOS_RIICHI
}
