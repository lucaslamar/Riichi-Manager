import { criarPerfil } from '../logica/perfil'
import { apagarMaoSalva, guardarMaoSalva, type MaoSalva } from '../logica/maosSalvas'
import { lerPerfil, salvarPerfil } from './perfilLocal'

/** Guarda a mão no Perfil. Passando de 50, a mais antiga sai. */
export function salvarMaoNoPerfil(mao: MaoSalva) {
  const atual = lerPerfil() ?? criarPerfil('', new Date())
  salvarPerfil({ ...atual, maosSalvas: guardarMaoSalva(atual.maosSalvas, mao) })
}

export function apagarMaoDoPerfil(id: string) {
  const atual = lerPerfil()
  if (!atual?.maosSalvas.some((mao) => mao.id === id)) return
  salvarPerfil({ ...atual, maosSalvas: apagarMaoSalva(atual.maosSalvas, id) })
}

export function novoIdDeMao(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}
