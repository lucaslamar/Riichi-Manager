/**
 * Aviso de que a imagem da mão saiu do app, salva ou pela folha de
 * compartilhar. Quem quiser saber (as conquistas do Perfil) assina, sem a
 * tela da foto depender de outro domínio.
 */
export type ImagemSalva = 'baixado' | 'compartilhado'

const ouvintes = new Set<(resultado: ImagemSalva) => void>()

export function assinarImagemSalva(ouvinte: (resultado: ImagemSalva) => void): () => void {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

export function avisarImagemSalva(resultado: ImagemSalva) {
  ouvintes.forEach((ouvinte) => ouvinte(resultado))
}
