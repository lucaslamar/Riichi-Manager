import {
  criarPerfil,
  definirAvatar,
  definirIdentidade,
  interpretarPerfil,
  limparNome,
  type IdentidadePerfil,
  type PerfilJogador,
} from '../logica/perfil'

/**
 * O perfil mora numa chave versionada do localStorage. As telas leem pela
 * memória (`lerPerfil`) e são avisadas de cada gravação (`assinarPerfil`).
 * Sem armazenamento (janela anônima, dados bloqueados), o perfil vale só
 * enquanto o app está aberto.
 */
export const CHAVE_PERFIL = 'riichi-perfil-v1'
/** Cópia de um perfil salvo que não deu para ler, guardada antes de gravar outro. */
export const CHAVE_COPIA_PERFIL = 'riichi-perfil-v1-copia'

let memoria: PerfilJogador | null | undefined
const ouvintes = new Set<() => void>()

function lerDoArmazenamento(): PerfilJogador | null {
  try {
    const texto = window.localStorage.getItem(CHAVE_PERFIL)
    if (texto === null) return null
    const perfil = interpretarPerfil(JSON.parse(texto))
    if (!perfil) window.localStorage.setItem(CHAVE_COPIA_PERFIL, texto)
    return perfil
  } catch {
    return null
  }
}

/** O perfil deste aparelho, ou `null` se ainda não foi criado. */
export function lerPerfil(): PerfilJogador | null {
  if (memoria === undefined) memoria = lerDoArmazenamento()
  return memoria
}

export function salvarPerfil(perfil: PerfilJogador) {
  memoria = perfil
  try {
    window.localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfil))
  } catch {
    // Sem armazenamento: fica só na memória.
  }
  ouvintes.forEach((ouvinte) => ouvinte())
}

/**
 * Cria o perfil sem nome na abertura do app, para o XP contar desde o
 * começo. O nome é perguntado depois, no primeiro acesso ao Perfil.
 */
export function garantirPerfil() {
  if (!lerPerfil()) salvarPerfil(criarPerfil('', new Date()))
}

/** Troca o nome (vazio = nome padrão) e marca a pergunta como respondida. */
export function definirNome(nome: string) {
  const atual = lerPerfil() ?? criarPerfil('', new Date())
  salvarPerfil({ ...atual, nome: limparNome(nome), nomePerguntado: true })
}

/** Nome, apelido, clube e contas, pelo lápis do Perfil. */
export function salvarIdentidade(dados: IdentidadePerfil) {
  salvarPerfil(definirIdentidade(lerPerfil() ?? criarPerfil('', new Date()), dados))
}

/** A foto do Perfil (`null` volta para a inicial do nome). */
export function salvarAvatar(avatar: string | null) {
  salvarPerfil(definirAvatar(lerPerfil() ?? criarPerfil('', new Date()), avatar))
}

export function assinarPerfil(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

/** Só para os testes: esquece a memória e lê o armazenamento de novo. */
export function reiniciarMemoriaPerfil() {
  memoria = undefined
}
