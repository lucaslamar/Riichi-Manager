/**
 * Testes do Quiz: o banco (`public/quiz/pt-BR/quiz-riichi.json`) e a lógica
 * pura das rodadas.
 *
 * Uso: npm run test:quiz
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dividirTextoComPedras, parseMao } from '../src/compartilhado/mahjong/notacao'
import {
  interpretarBanco,
  opcoesNaTela,
  problemasDaPergunta,
  todasAsPerguntas,
  type PerguntaQuiz,
} from '../src/dominios/aprender-a-jogar/quiz/logica/banco'
import { porcentagem } from '../src/dominios/aprender-a-jogar/quiz/logica/rodada'

const casos: [string, () => void][] = []
const caso = (nome: string, teste: () => void) => casos.push([nome, teste])

const bruto = JSON.parse(readFileSync(new URL('../public/quiz/pt-BR/quiz-riichi.json', import.meta.url), 'utf8'))
const perguntasBrutas: PerguntaQuiz[] = bruto.capitulos.flatMap((capitulo: { niveis: { perguntas: PerguntaQuiz[] }[] }) =>
  capitulo.niveis.flatMap((nivel) => nivel.perguntas),
)
const banco = interpretarBanco(bruto)
const ROTULOS = { verdadeiro: 'V', falso: 'F', sim: 'S', nao: 'N' }

// ─── Banco ───────────────────────────────────────────────────────────────────

caso('banco: as 120 novas e as 25 do Tutorial, sem perder nenhuma na leitura', () => {
  assert.equal(perguntasBrutas.length, 145)
  assert.equal(todasAsPerguntas(banco).length, perguntasBrutas.length)
})

caso('banco: toda pergunta tem "correta" válida (índice nas opções ou verdadeiro/falso)', () => {
  for (const pergunta of perguntasBrutas) {
    if (pergunta.tipo === 'multipla') {
      assert.ok(Number.isInteger(pergunta.correta), pergunta.id)
      assert.ok(pergunta.correta >= 0 && pergunta.correta < pergunta.opcoes.length, pergunta.id)
    } else {
      assert.equal(pergunta.tipo, 'vf', pergunta.id)
      assert.equal(typeof pergunta.correta, 'boolean', pergunta.id)
    }
  }
})

caso('banco: toda mão lê e vira pedras', () => {
  for (const pergunta of perguntasBrutas) {
    if (pergunta.mao === undefined) continue
    const pedras = parseMao(pergunta.mao)
    assert.ok(pedras.length > 0, pergunta.id)
    assert.equal(pedras.length, pergunta.mao.replace(/[mpsz\s]/g, '').length, pergunta.id)
    assert.ok(pedras.every((pedra) => /^([0-9][mps]|[1-7]z)$/.test(pedra)), pergunta.id)
  }
})

caso('banco: nenhuma pergunta com problema', () => {
  const problemas = perguntasBrutas.flatMap((pergunta) =>
    problemasDaPergunta(pergunta).map((problema) => `${pergunta.id}: ${problema}`),
  )
  assert.deepEqual(problemas, [])
})

caso('banco: sem ids nem perguntas repetidas', () => {
  const ids = perguntasBrutas.map((pergunta) => pergunta.id)
  assert.equal(new Set(ids).size, ids.length)
  const textos = perguntasBrutas.map((pergunta) => `${pergunta.pergunta}|${pergunta.mao ?? ''}`)
  assert.equal(new Set(textos).size, textos.length)
  const niveis = bruto.capitulos.flatMap((capitulo: { niveis: { id: string }[] }) => capitulo.niveis.map((nivel) => nivel.id))
  assert.equal(new Set(niveis).size, niveis.length)
})

caso('banco: todo token de pedra existe', () => {
  for (const pergunta of perguntasBrutas) {
    const textos = [pergunta.pergunta, pergunta.explicacao, ...(pergunta.tipo === 'multipla' ? pergunta.opcoes : [])]
    for (const texto of textos) {
      for (const [token] of texto.matchAll(/\[[^\]]*\]/g)) {
        assert.ok(dividirTextoComPedras(token).every((trecho) => 'pedra' in trecho), `${pergunta.id}: ${token}`)
      }
    }
  }
})

caso('banco: textos sem ";" emendando frases', () => {
  for (const pergunta of perguntasBrutas) {
    assert.ok(!JSON.stringify(pergunta).includes(';'), pergunta.id)
  }
})

caso('banco: pergunta com problema fica de fora, o resto carrega', () => {
  const quebrado = {
    versao: 1,
    capitulos: [
      {
        id: 1,
        titulo: 'T',
        descricao: 'D',
        niveis: [
          {
            id: '1-1',
            titulo: 'N',
            perguntas: [
              { ...perguntasBrutas[0], id: 'boa' },
              { ...perguntasBrutas[0], id: 'ruim', correta: 9 },
              { ...perguntasBrutas[0], id: 'mao-ruim', mao: '12x' },
            ],
          },
        ],
      },
    ],
  }
  assert.deepEqual(
    todasAsPerguntas(interpretarBanco(quebrado)).map((pergunta) => pergunta.id),
    ['boa'],
  )
  assert.throws(() => interpretarBanco({ versao: 1 }))
})

// ─── Opções na tela ──────────────────────────────────────────────────────────

caso('opções: embaralhar mantém a certa certa', () => {
  for (const pergunta of perguntasBrutas) {
    if (pergunta.tipo !== 'multipla') continue
    for (let vez = 0; vez < 5; vez++) {
      const opcoes = opcoesNaTela(pergunta, ROTULOS)
      assert.equal(opcoes.length, pergunta.opcoes.length, pergunta.id)
      const certas = opcoes.filter((opcao) => opcao.certa)
      assert.equal(certas.length, 1, pergunta.id)
      assert.equal(certas[0].texto, pergunta.opcoes[pergunta.correta], pergunta.id)
    }
  }
})

caso('opções: o embaralhar muda a ordem (sorteio fixo)', () => {
  const pergunta = perguntasBrutas.find((item) => item.tipo === 'multipla' && item.opcoes.length === 4)
  assert.ok(pergunta && pergunta.tipo === 'multipla')
  const zero = opcoesNaTela(pergunta, ROTULOS, () => 0).map((opcao) => opcao.texto)
  assert.notDeepEqual(zero, pergunta.opcoes)
  assert.deepEqual([...zero].sort(), [...pergunta.opcoes].sort())
})

caso('opções: V ou F responde Sim/Não na pergunta e Verdadeiro/Falso na afirmação', () => {
  const base = { id: 'x', explicacao: 'e', dificuldade: 1 as const, tags: [] }
  const pergunta = opcoesNaTela({ ...base, tipo: 'vf', pergunta: 'Pode?', correta: false }, ROTULOS)
  assert.deepEqual(pergunta, [
    { texto: 'S', certa: false },
    { texto: 'N', certa: true },
  ])
  const afirmacao = opcoesNaTela({ ...base, tipo: 'vf', pergunta: 'Pode.', correta: true }, ROTULOS)
  assert.deepEqual(afirmacao, [
    { texto: 'V', certa: true },
    { texto: 'F', certa: false },
  ])
})

caso('rodada: porcentagem de acerto', () => {
  assert.equal(porcentagem([]), 0)
  assert.equal(porcentagem([{ id: 'a', certa: true }, { id: 'b', certa: false }, { id: 'c', certa: true }]), 67)
})

let falhas = 0
for (const [nome, teste] of casos) {
  try {
    teste()
  } catch (erro) {
    falhas++
    console.error(`✗ ${nome}\n  ${(erro as Error).message}`)
  }
}

if (falhas) {
  console.error(`Quiz: ${falhas} de ${casos.length} testes falharam.`)
  process.exit(1)
}
console.log(`Quiz ok: ${casos.length} testes.`)
