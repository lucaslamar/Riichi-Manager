/**
 * Testes do Quiz: o banco (`public/quiz/pt-BR/quiz-riichi.json`), a lógica
 * das rodadas, a progressão (níveis, estrelas e Teste Geral), o XP, o salvo,
 * o Revisar erros, o Ver no Guia e o rótulo menzen.
 *
 * Uso: npm run test:quiz
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { dividirTextoComPedras, parseMao } from '../src/compartilhado/mahjong/notacao'
import {
  interpretarBanco,
  opcoesNaTela,
  problemasDaPergunta,
  todasAsPerguntas,
  todosOsNiveis,
  type NivelQuiz,
  type PerguntaQuiz,
} from '../src/dominios/aprender-a-jogar/quiz/logica/banco'
import {
  capituloAberto,
  estrelasDa,
  interpretarProgressoQuiz,
  nivelAberto,
  perguntasDoNivel,
  perguntasDoTeste,
  PERGUNTAS_POR_RODADA,
  perguntasParaRevisar,
  PERGUNTAS_TESTE_GERAL,
  PROGRESSO_VAZIO,
  registrarNivel,
  registrarResposta,
  registrarTeste,
  resumoDoQuiz,
  testeAberto,
  type ProgressoQuiz,
} from '../src/dominios/aprender-a-jogar/quiz/logica/progresso'
import { porcentagem, type RespostaQuiz } from '../src/dominios/aprender-a-jogar/quiz/logica/rodada'
import { lugarNoGuia } from '../src/dominios/aprender-a-jogar/quiz/logica/guia'
import { eventoDaResposta, eventoDoRevisar, eventoDoTeste, eventosDasEstrelas, jaAcertou } from '../src/dominios/aprender-a-jogar/quiz/logica/xpQuiz'
import {
  atualizarProgressoQuiz,
  CHAVE_ANTES_DE_ZERAR_QUIZ,
  CHAVE_COPIA_QUIZ,
  CHAVE_PROGRESSO_QUIZ,
  lerProgressoQuiz,
  lerProgressoQuizParaExportar,
  reiniciarMemoriaQuiz,
  zerarProgressoQuiz,
} from '../src/dominios/aprender-a-jogar/quiz/persistencia/progressoQuizLocal'
import { buscarTermoGlossario } from '../src/dominios/calculadora-mao/logica/glossario'
import { FONTES_XP, idDoEvento } from '../src/dominios/gamificacao/logica/xp'
import { criarPerfil } from '../src/dominios/perfil/logica/perfil'
import { montarProgresso, validarProgresso } from '../src/dominios/perfil/logica/progresso'

const casos: [string, () => void][] = []
const caso = (nome: string, teste: () => void) => casos.push([nome, teste])

const bruto = JSON.parse(readFileSync(new URL('../public/quiz/pt-BR/quiz-riichi.json', import.meta.url), 'utf8'))
const perguntasBrutas: PerguntaQuiz[] = bruto.capitulos.flatMap((capitulo: { niveis: { perguntas: PerguntaQuiz[] }[] }) =>
  capitulo.niveis.flatMap((nivel) => nivel.perguntas),
)
const banco = interpretarBanco(bruto)
const ROTULOS = { verdadeiro: 'V', falso: 'F', sim: 'S', nao: 'N' }

// ─── Banco ───────────────────────────────────────────────────────────────────

caso('banco: 400 perguntas, 16 em cada nível, sem perder nenhuma na leitura', () => {
  assert.equal(perguntasBrutas.length, 400)
  assert.equal(todasAsPerguntas(banco).length, perguntasBrutas.length)
  assert.ok(todosOsNiveis(banco).every((nivel) => nivel.perguntas.length === 16))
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

caso('banco: todo nível tem lição, com tokens e mão de exemplo que leem', () => {
  for (const nivel of todosOsNiveis(banco)) {
    const licao = nivel.licao
    assert.ok(licao && licao.resumo.trim() && licao.pontos.length > 0, `${nivel.id}: sem lição`)
    const textos = [licao.resumo, ...licao.pontos, ...(licao.exemplo ? [licao.exemplo.legenda] : [])]
    for (const texto of textos) {
      assert.ok(!texto.includes(';'), `${nivel.id}: ";" na lição`)
      for (const [token] of texto.matchAll(/\[[^\]]*\]/g)) {
        assert.ok(dividirTextoComPedras(token).every((trecho) => 'pedra' in trecho), `${nivel.id}: ${token}`)
      }
    }
    if (licao.exemplo) {
      const sobra = licao.exemplo.mao.replace(/\s/g, '').replace(/[0-9]+[mps]|[1-7]+z/g, '')
      assert.ok(sobra === '' && parseMao(licao.exemplo.mao).length > 0, `${nivel.id}: mão do exemplo`)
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

// ─── Progressão (passo 09) ───────────────────────────────────────────────────

const niveis = todosOsNiveis(banco)
const certas = (acertos: number, total: number): RespostaQuiz[] =>
  Array.from({ length: total }, (_, indice) => ({ id: `r${indice}`, certa: indice < acertos }))
const comNivel = (progresso: ProgressoQuiz, nivel: NivelQuiz, acertos: number, total: number) =>
  registrarNivel(progresso, nivel, certas(acertos, total))

caso('progressão: estrelas com 70%, 90% e 100%', () => {
  assert.deepEqual([0, 69, 70, 89, 90, 99, 100].map(estrelasDa), [0, 0, 1, 1, 2, 2, 3])
})

caso('progressão: só o primeiro nível abre no começo, o seguinte abre com 70% no anterior', () => {
  assert.equal(nivelAberto(banco, PROGRESSO_VAZIO, niveis[0].id), true)
  assert.equal(nivelAberto(banco, PROGRESSO_VAZIO, niveis[1].id), false)
  const quase = comNivel(PROGRESSO_VAZIO, niveis[0], 6, 10)
  assert.equal(nivelAberto(banco, quase, niveis[1].id), false)
  const passou = comNivel(quase, niveis[0], 7, 10)
  assert.equal(nivelAberto(banco, passou, niveis[1].id), true)
  assert.equal(nivelAberto(banco, passou, niveis[2].id), false)
})

caso('progressão: o último nível de um capítulo abre o primeiro do seguinte, sem o Teste Geral', () => {
  const [primeiro, segundo] = banco.capitulos
  let progresso = PROGRESSO_VAZIO
  for (const nivel of primeiro.niveis) progresso = comNivel(progresso, nivel, 7, 10)
  assert.equal(capituloAberto(banco, progresso, segundo), true)
  assert.equal(progresso.testes['1'], undefined)
})

caso('progressão: a melhor porcentagem e as estrelas nunca baixam', () => {
  const nivel = niveis[0]
  const otimo = comNivel(PROGRESSO_VAZIO, nivel, 10, 10)
  const depois = comNivel(otimo, nivel, 2, 10)
  assert.deepEqual(depois.niveis[nivel.id], { melhor: 100, estrelas: 3 })
})

caso('Teste Geral: abre com todos os níveis do capítulo passados, 8 perguntas do capítulo', () => {
  const capitulo = banco.capitulos[0]
  let progresso = PROGRESSO_VAZIO
  for (const nivel of capitulo.niveis.slice(0, -1)) progresso = comNivel(progresso, nivel, 7, 10)
  assert.equal(testeAberto(progresso, capitulo), false)
  progresso = comNivel(progresso, capitulo.niveis[capitulo.niveis.length - 1], 7, 10)
  assert.equal(testeAberto(progresso, capitulo), true)
  const doCapitulo = new Set(capitulo.niveis.flatMap((nivel) => nivel.perguntas.map((pergunta) => pergunta.id)))
  const sorteadas = perguntasDoTeste(capitulo)
  assert.equal(sorteadas.length, PERGUNTAS_TESTE_GERAL)
  assert.equal(new Set(sorteadas.map((pergunta) => pergunta.id)).size, PERGUNTAS_TESTE_GERAL)
  assert.ok(sorteadas.every((pergunta) => doCapitulo.has(pergunta.id)))
})

caso('rodada do nível: 8 perguntas sorteadas do nível, todas quando ele tem menos', () => {
  const grande: NivelQuiz = { ...niveis[0], perguntas: todasAsPerguntas(banco).slice(0, 16) }
  const sorteadas = perguntasDoNivel(grande)
  assert.equal(sorteadas.length, PERGUNTAS_POR_RODADA)
  assert.equal(new Set(sorteadas.map((pergunta) => pergunta.id)).size, PERGUNTAS_POR_RODADA)
  assert.ok(sorteadas.every((pergunta) => grande.perguntas.includes(pergunta)))
  const pequeno: NivelQuiz = { ...niveis[0], perguntas: niveis[0].perguntas.slice(0, 5) }
  assert.equal(perguntasDoNivel(pequeno).length, pequeno.perguntas.length)
})

caso('Teste Geral: passou uma vez, fica passado', () => {
  const capitulo = banco.capitulos[0]
  const passou = registrarTeste(PROGRESSO_VAZIO, capitulo, certas(6, 8))
  assert.deepEqual(passou.testes['1'], { melhor: 75, passou: true })
  assert.deepEqual(registrarTeste(passou, capitulo, certas(1, 8)).testes['1'], { melhor: 75, passou: true })
  assert.equal(registrarTeste(PROGRESSO_VAZIO, capitulo, certas(5, 8)).testes['1'].passou, false)
})

caso('progressão: resumo do Perfil (taxa de acerto, níveis e estrelas)', () => {
  assert.equal(resumoDoQuiz(banco, PROGRESSO_VAZIO).taxaDeAcerto, null)
  let progresso = comNivel(PROGRESSO_VAZIO, niveis[0], 9, 10)
  for (const [id, certa] of [['a', true], ['b', true], ['c', false]] as const) progresso = registrarResposta(progresso, { id, certa })
  assert.deepEqual(resumoDoQuiz(banco, progresso), {
    niveisConcluidos: 1,
    niveis: niveis.length,
    estrelas: 2,
    estrelasPossiveis: niveis.length * 3,
    taxaDeAcerto: 67,
  })
})

caso('progressão: leitura tolerante do salvo', () => {
  assert.equal(interpretarProgressoQuiz(null), null)
  assert.equal(interpretarProgressoQuiz({ versao: 2 }), null)
  assert.deepEqual(
    interpretarProgressoQuiz({ versao: 1, niveis: { '1-1': { melhor: 150 }, x: 3 }, respondidas: 4, acertos: 9 }),
    { versao: 1, niveis: { '1-1': { melhor: 100, estrelas: 3 } }, testes: {}, respondidas: 4, acertos: 4, erros: [] },
  )
})

// ─── XP (passo 09) ───────────────────────────────────────────────────────────

caso('XP: acerto novo 10 × dificuldade, repetição 2 XP com chave da rodada', () => {
  const pergunta = todasAsPerguntas(banco).find((item) => item.dificuldade === 2)!
  const novo = eventoDaResposta(pergunta, false, 'r1')
  assert.equal(novo.xp, 20)
  assert.equal(idDoEvento(novo), `quiz-acerto:${pergunta.id}`)
  assert.equal(jaAcertou([idDoEvento(novo)], pergunta), true)
  const repetido = eventoDaResposta(pergunta, true, 'r1')
  assert.equal(idDoEvento(repetido), `quiz-repeticao:r1:${pergunta.id}`)
  assert.equal(FONTES_XP.quizRepeticao.xp, 2)
  assert.equal(FONTES_XP.quizRepeticao.limiteDiario, 50)
})

caso('XP: estrelas 10, 20 e 30, uma vez cada, e Teste Geral 100', () => {
  const eventos = eventosDasEstrelas('1-1', 3)
  assert.deepEqual(eventos.map(idDoEvento), ['quiz-estrela:1-1:1', 'quiz-estrela:1-1:2', 'quiz-estrela:1-1:3'])
  assert.deepEqual(eventos.map((evento) => evento.xp), [10, 20, 30])
  assert.deepEqual(eventosDasEstrelas('1-1', 0), [])
  assert.equal(idDoEvento(eventoDoTeste(2)), 'quiz-teste-geral:2')
  assert.equal(FONTES_XP.quizTesteGeral.xp, 100)
})

// ─── Salvo no aparelho (passo 09) ────────────────────────────────────────────

function aparelho(inicial: Record<string, string> = {}) {
  const dados = new Map(Object.entries(inicial))
  ;(globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (chave: string) => dados.get(chave) ?? null,
      setItem: (chave: string, valor: string) => void dados.set(chave, valor),
      removeItem: (chave: string) => void dados.delete(chave),
    },
  }
  reiniciarMemoriaQuiz()
  return dados
}

caso('salvo: valor ilegível vai para a cópia antes da primeira gravação', () => {
  const dados = aparelho({ [CHAVE_PROGRESSO_QUIZ]: '{quebrado' })
  assert.deepEqual(lerProgressoQuiz(), PROGRESSO_VAZIO)
  assert.equal(dados.get(CHAVE_PROGRESSO_QUIZ), '{quebrado')
  atualizarProgressoQuiz((progresso) => registrarResposta(progresso, { id: 'q001', certa: true }))
  assert.equal(dados.get(CHAVE_COPIA_QUIZ), '{quebrado')
  assert.equal(lerProgressoQuiz().acertos, 1)
})

caso('salvo: zerar guarda o que havia e começa do zero', () => {
  const dados = aparelho()
  assert.equal(lerProgressoQuizParaExportar(), null)
  atualizarProgressoQuiz((progresso) => comNivel(progresso, niveis[0], 10, 10))
  const antes = dados.get(CHAVE_PROGRESSO_QUIZ)
  zerarProgressoQuiz()
  assert.equal(dados.get(CHAVE_ANTES_DE_ZERAR_QUIZ), antes)
  assert.deepEqual(lerProgressoQuiz(), PROGRESSO_VAZIO)
})

caso('arquivo de progresso: leva o Quiz e ignora um Quiz quebrado', () => {
  const progresso = comNivel(PROGRESSO_VAZIO, niveis[0], 8, 10)
  const perfil = criarPerfil('Teste', new Date(0))
  const arquivo = montarProgresso(perfil, null, '0.0.0', new Date(0), undefined, null, progresso)
  const lido = validarProgresso(JSON.stringify(arquivo))
  assert.ok(lido.ok)
  assert.deepEqual(lido.progresso.quiz, progresso)
  const quebrado = validarProgresso(JSON.stringify({ ...arquivo, quiz: 'x' }))
  assert.ok(quebrado.ok)
  assert.equal(quebrado.progresso.quiz, undefined)
})

// ─── Revisar erros, Ver no Guia e rótulo menzen (passo 10) ───────────────────

caso('Revisar erros: a errada entra na lista, sai quando é acertada (em qualquer rodada)', () => {
  let progresso = registrarResposta(PROGRESSO_VAZIO, { id: 'q001', certa: false })
  progresso = registrarResposta(progresso, { id: 'q002', certa: false })
  progresso = registrarResposta(progresso, { id: 'q001', certa: false })
  assert.deepEqual(progresso.erros, ['q002', 'q001'])
  progresso = registrarResposta(progresso, { id: 'q002', certa: true })
  assert.deepEqual(progresso.erros, ['q001'])
  assert.equal(progresso.respondidas, 4)
  assert.equal(progresso.acertos, 1)
})

caso('Revisar erros: só perguntas dos capítulos abertos, e id que saiu do banco fica de fora', () => {
  const doCapitulo2 = banco.capitulos[1].niveis[0].perguntas[0].id
  const progresso = { ...PROGRESSO_VAZIO, erros: ['q001', doCapitulo2, 'sumiu'] }
  assert.deepEqual(perguntasParaRevisar(banco, progresso).map((pergunta) => pergunta.id), ['q001'])
  let aberto = progresso
  for (const nivel of banco.capitulos[0].niveis) aberto = comNivel(aberto, nivel, 7, 10)
  assert.deepEqual(perguntasParaRevisar(banco, aberto).map((pergunta) => pergunta.id), ['q001', doCapitulo2])
})

caso('Revisar erros: progresso antigo sem erros e erros repetidos ou inválidos', () => {
  assert.deepEqual(interpretarProgressoQuiz({ versao: 1 })?.erros, [])
  assert.deepEqual(interpretarProgressoQuiz({ versao: 1, erros: ['a', 3, 'a', 'b'] })?.erros, ['a', 'b'])
})

caso('XP: erro corrigido no Revisar vale 5, uma vez por pergunta', () => {
  const pergunta = todasAsPerguntas(banco)[0]
  assert.equal(idDoEvento(eventoDoRevisar(pergunta)), `quiz-revisar:${pergunta.id}`)
  assert.equal(FONTES_XP.quizRevisar.xp, 5)
})

caso('Ver no Guia: furiten, a forma de espera, eficiência e esperas em geral', () => {
  const com = (tags: string[]) => lugarNoGuia({ ...todasAsPerguntas(banco)[0], tags })
  assert.deepEqual(com(['esperas', 'furiten']), { termo: 'furiten', destacar: true })
  assert.deepEqual(com(['esperas', 'kanchan']), { termo: 'kanchan', destacar: true })
  assert.deepEqual(com(['eficiencia', 'ukeire']), { termo: 'ukeire', destacar: true })
  assert.deepEqual(com(['eficiencia']), { termo: 'eficiencia', destacar: true })
  assert.deepEqual(com(['esperas']), { termo: 'ryanmen', destacar: false })
  assert.equal(com(['yaku', 'pinfu']), null)
})

caso('Ver no Guia: todo termo aberto existe no Guia de bolso, no bloco certo', () => {
  for (const pergunta of todasAsPerguntas(banco)) {
    const lugar = lugarNoGuia(pergunta)
    if (!lugar) continue
    const encontrado = buscarTermoGlossario(lugar.termo, 'pt-BR')
    assert.ok(encontrado?.item, `${pergunta.id}: ${lugar.termo}`)
    assert.equal(encontrado.secao.id, lugar.termo === 'furiten' ? 'vitoria' : 'esperas', pergunta.id)
  }
  const comGuia = todasAsPerguntas(banco).filter((pergunta) => lugarNoGuia(pergunta))
  assert.ok(comGuia.length >= 30, `só ${comGuia.length} perguntas com Ver no Guia`)
})

caso('rótulo menzen: nenhum texto do app usa 门清限定 (o selo do Riichi é "só fechada")', () => {
  const pastas = ['public/locales', 'public/quiz', 'src/dominios/aprender-a-jogar/conteudo', 'src/dominios/calculadora-mao']
  const arquivos = (pasta: string): string[] =>
    readdirSync(pasta, { withFileTypes: true }).flatMap((entrada) =>
      entrada.isDirectory() ? arquivos(join(pasta, entrada.name)) : [join(pasta, entrada.name)],
    )
  for (const arquivo of pastas.flatMap(arquivos)) {
    assert.ok(!readFileSync(arquivo, 'utf8').includes('门清限定'), arquivo)
  }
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
