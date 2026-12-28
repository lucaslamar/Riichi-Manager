/** Título da aba do navegador e da troca de página no leitor de tela: "Ranking · Riichi Manager". */
let app = ''
let tela = ''

const aplicar = () => {
  document.title = tela ? `${tela} · ${app}` : app
}

export function definirNomeDoApp(nome: string) {
  app = nome
  aplicar()
}

export function definirTelaNoTitulo(nome: string) {
  tela = nome
  aplicar()
}
