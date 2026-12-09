import type { ModoJogo } from '@/compartilhado/modo-jogo/tipos'
import { conteudoGuia } from '../conteudo'
import { MODULOS_MCR, MODULOS_MCR_OPCIONAIS } from '../conteudo/mcr/modulos'

/** Os ids dos módulos do Riichi são os mesmos em todos os idiomas. */
const PARTES_RIICHI = conteudoGuia('pt-BR').tutorialParts
const MODULOS_RIICHI = PARTES_RIICHI.flatMap((parte) => parte.modules.map((modulo) => modulo.id))
/** Sem a parte opcional (Sanma). */
const MODULOS_RIICHI_PARA_CONCLUIR = PARTES_RIICHI.filter((parte) => !parte.optional).flatMap((parte) =>
  parte.modules.map((modulo) => modulo.id),
)

/** Ids dos módulos do livro do modo, na ordem. */
export function modulosDoModo(modo: ModoJogo): readonly string[] {
  return modo === 'mcr' ? MODULOS_MCR : MODULOS_RIICHI
}

/** Módulos que concluem o livro do modo (sem a parte opcional). */
export function modulosParaConcluir(modo: ModoJogo): readonly string[] {
  return modo === 'mcr' ? MODULOS_MCR.filter((id) => !MODULOS_MCR_OPCIONAIS.includes(id)) : MODULOS_RIICHI_PARA_CONCLUIR
}

/** Módulos do Riichi antes do marco "Você já pode jogar!" (a Parte 1). */
export const MODULOS_PARA_JOGAR: readonly string[] = PARTES_RIICHI.slice(
  0,
  Math.max(1, PARTES_RIICHI.findIndex((parte) => parte.milestone)),
).flatMap((parte) => parte.modules.map((modulo) => modulo.id))
