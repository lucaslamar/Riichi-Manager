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
import { modulosDoModo, modulosParaConcluir } from '../src/dominios/aprender-a-jogar/logica/modulos'
import { rankPorConcluidos } from '../src/dominios/aprender-a-jogar/logica/rank'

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

teste('Furiten, chombo e honba são o 11.5 a 11.7 e o Sanma é a Parte 6 opcional, em todos os idiomas', () => {
  for (const idioma of IDIOMAS_SUPORTADOS) {
    const partes = conteudoGuia(idioma).tutorialParts
    const parte4 = partes.find((parte) => parte.number === 4)
    assert.ok(parte4, idioma)
    assert.deepEqual(parte4.modules.map(({ id }) => id), ['regras'], idioma)
    assert.deepEqual(
      parte4.modules[0].pages.map(({ id, number }) => [id, number]).slice(4),
      [['furiten', '11.5'], ['chombo', '11.6'], ['honba', '11.7']],
      idioma,
    )
    assert.equal(parte4.modules[0].quiz?.length, 3, idioma)
    const parte6 = partes[partes.length - 1]
    assert.equal(parte6.number, 6, idioma)
    assert.ok(parte6.optional, idioma)
    assert.deepEqual(parte6.modules.map(({ id, number, pages }) => [id, number, pages.map((pagina) => pagina.number)]), [['tres-jogadores', 13, ['13.1']]], idioma)
    assert.equal(parte6.modules[0].pages[0].id, 'sanma', idioma)
  }
})

teste('quem parou na capa do antigo módulo Furiten, chombo e honba abre no Furiten', () => {
  assert.equal(indiceDaPaginaSalva(livro, 'capa-chombo-honba'), livro.findIndex(({ id }) => id === 'furiten'))
})

teste('o livro do Riichi se conclui sem a parte opcional, e o rank também', () => {
  assert.equal(modulosParaConcluir('riichi').includes('tres-jogadores'), false)
  assert.ok(modulosDoModo('riichi').includes('tres-jogadores'))
  const semSanma = modulosParaConcluir('riichi') as string[]
  assert.equal(rankPorConcluidos(semSanma, conteudo.tutorialParts).nivel, conteudo.ranks.length)
})

console.log(`Livro do Tutorial: ${testes} testes ok.`)
