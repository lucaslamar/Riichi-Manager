/**
 * O livro do Tutorial sem quiz (decisão do usuário em 03/12/2026): nenhuma tela
 * nem bloco de pergunta, o módulo conclui na última página e quem parou numa
 * tela de quiz antiga segue para depois do módulo.
 *
 * Uso: npm run test:livro
 */
import assert from 'node:assert/strict'
import { IDIOMAS_SUPORTADOS } from '../src/compartilhado/i18n/idiomas'
import { conteudoGuia } from '../src/dominios/aprender-a-jogar/conteudo'
import {
  fimDoModulo,
  indiceDaPaginaSalva,
  montarLivro,
  moduloDaPagina,
} from '../src/dominios/aprender-a-jogar/logica/livro'

const conteudo = conteudoGuia('pt-BR')
const livro = montarLivro(conteudo)
const modulos = conteudo.tutorialParts.flatMap((parte) => parte.modules)

let testes = 0
function teste(nome: string, corpo: () => void) {
  try {
    corpo()
    testes += 1
  } catch (erro) {
    console.error(`Falhou: ${nome}`)
    throw erro
  }
}

teste('o livro não tem tela nem bloco de quiz', () => {
  for (const pagina of livro) {
    assert.equal(/-quiz(-\d+)?$/.test(pagina.id), false, pagina.id)
    if (pagina.tipo === 'pagina') assert.equal(pagina.pagina.blocks.some(({ type }) => type === 'quiz'), false, pagina.id)
  }
})

teste('as perguntas continuam guardadas no conteúdo', () => {
  assert.ok(modulos.some((modulo) => (modulo.quiz?.length ?? 0) > 0))
})

teste('cada módulo conclui na sua última página, e só nela', () => {
  for (const modulo of modulos) {
    const doModulo = livro.filter((pagina) => moduloDaPagina(pagina)?.id === modulo.id)
    const fins = doModulo.filter(fimDoModulo)
    assert.equal(fins.length, 1, modulo.id)
    assert.equal(fins[0].id, modulo.pages[modulo.pages.length - 1].id, modulo.id)
  }
})

teste('página salva num quiz antigo abre a tela depois do módulo', () => {
  const [primeiro, segundo] = modulos
  const capaDoSegundo = livro.findIndex((pagina) => pagina.id === `capa-${segundo.id}`)
  assert.equal(indiceDaPaginaSalva(livro, `${primeiro.id}-quiz`), capaDoSegundo)
  assert.equal(indiceDaPaginaSalva(livro, `${primeiro.id}-quiz-3`), capaDoSegundo)
  const ultimo = modulos[modulos.length - 1]
  const depoisDoUltimo = indiceDaPaginaSalva(livro, `${ultimo.id}-quiz`)
  assert.ok(depoisDoUltimo > livro.findIndex((pagina) => pagina.id === ultimo.pages[0].id))
  assert.ok(depoisDoUltimo < livro.length)
})

teste('página salva que existe abre nela, e a que sumiu não abre', () => {
  assert.equal(indiceDaPaginaSalva(livro, modulos[0].pages[0].id), livro.findIndex(({ id }) => id === modulos[0].pages[0].id))
  assert.equal(indiceDaPaginaSalva(livro, 'nao-existe'), -1)
  assert.equal(indiceDaPaginaSalva(livro, 'nao-existe-quiz'), -1)
  assert.equal(indiceDaPaginaSalva(livro, undefined), -1)
})

teste('Furiten, chombo e honba é o 11.5, na Parte 4, depois do 11, em todos os idiomas', () => {
  for (const idioma of IDIOMAS_SUPORTADOS) {
    const parte4 = conteudoGuia(idioma).tutorialParts.find((parte) => parte.number === 4)
    assert.ok(parte4, idioma)
    assert.deepEqual(parte4.modules.map(({ id, number }) => [id, number]), [['regras', 11], ['chombo-honba', 11.5]], idioma)
    const modulo = parte4.modules[1]
    assert.deepEqual(modulo.pages.map(({ id, number }) => [id, number]), [['furiten', '11.5.1'], ['chombo', '11.5.2'], ['honba', '11.5.3']], idioma)
  }
  assert.ok(indiceDaPaginaSalva(livro, 'honba') > livro.findIndex(({ id }) => id === 'capa-regras'))
})

console.log(`Livro do Tutorial: ${testes} testes ok.`)
