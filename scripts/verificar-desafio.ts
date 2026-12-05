/**
 * Testes do Desafio do dia: a pergunta de cada desafio, montada pelos motores
 * do Treino, bate com as respostas de esperas, shanten, pedras úteis e descarte
 * dos 60 arquivos do banco, as batidas têm Yaku e 4 pagamentos, a correção
 * (com o meio ponto da pontuação), a reserva fora do banco, o XP e o histórico.
 * As respostas das batidas no banco são conferidas por `npm run test:batidas-desafio`.
 *
 * Uso: npm run test:desafio
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { aleatorioComSemente } from '../src/compartilhado/sorteio/semente'
import {
  HAN_DO_MANGAN,
  perguntaDePontos,
  perguntaDosYaku,
  resultadoDaBatida,
} from '../src/dominios/centro-treinamento/logica/batida'
import type {
  PerguntaDescarte,
  PerguntaPontos,
  RespostaPontos,
} from '../src/dominios/centro-treinamento/logica/tipos'
import {
  corrigir,
  dataCurta,
  diaAnterior,
  eventoDaResposta,
  eventosDoFim,
  sequenciaAte,
  somarPontos,
  tempoCurto,
} from '../src/dominios/desafio-diario/logica/desafio'
import { interpretarHistorico } from '../src/dominios/desafio-diario/logica/historico'
import { perguntaDoDesafio } from '../src/dominios/desafio-diario/logica/pergunta'
import {
  calendarioDoHistorico,
  nivelDoDia,
  resumoDoHistorico,
  textoDeCompartilhar,
} from '../src/dominios/desafio-diario/logica/resumo'
import {
  COMPOSICAO,
  desafiosDaReserva,
  dificuldadeDoDia,
} from '../src/dominios/desafio-diario/logica/reserva'
import type {
  Desafio,
  DesafioBatida,
  HistoricoDesafio,
  PerguntaDesafio,
} from '../src/dominios/desafio-diario/logica/tipos'
import { FIM_BANCO, INICIO_BANCO } from '../src/dominios/desafio-diario/persistencia/desafioLocal'
import { aplicarEventoXp } from '../src/dominios/gamificacao/logica/xp'
import { criarPerfil } from '../src/dominios/perfil/logica/perfil'

const casos: [string, () => void][] = []
const caso = (nome: string, teste: () => void) => casos.push([nome, teste])

/** O banco como está no arquivo, com as respostas que o app não lê. */
type DoBanco = Desafio & {
  resposta: unknown
  total?: number
  aceitaveis?: string[]
}

const pasta = resolve(import.meta.dirname, '../public/desafios')
const arquivos = readdirSync(pasta).filter((nome) => /^\d{4}-\d{2}\.json$/.test(nome))
const meses = arquivos.map(
  (nome) =>
    JSON.parse(readFileSync(resolve(pasta, nome), 'utf8')) as { dias: Record<string, DoBanco[]> },
)
const todos = meses.flatMap((mes) => Object.values(mes.dias).flat())

const ordenadas = (pedras: readonly string[]) => [...pedras].sort()

caso('o índice do banco bate com as datas do código e há 60 meses', () => {
  const indice = JSON.parse(readFileSync(resolve(pasta, 'indice.json'), 'utf8'))
  assert.equal(indice.inicio, INICIO_BANCO)
  assert.equal(indice.fim, FIM_BANCO)
  assert.equal(arquivos.length, 60)
  assert.equal(todos.length, 18260)
})

caso('cada dia tem 10 desafios na composição da spec, sem mão repetida', () => {
  for (const mes of meses) {
    for (const [data, lista] of Object.entries(mes.dias)) {
      assert.equal(lista.length, 10, data)
      for (const [tipo, quantos] of COMPOSICAO) {
        assert.equal(
          lista.filter((desafio) => desafio.tipo === tipo).length,
          quantos,
          `${data} ${tipo}`,
        )
      }
      assert.equal(new Set(lista.map((desafio) => desafio.mao)).size, 10, data)
    }
  }
})

caso(
  'pergunta do Treino = banco: esperas, shanten, pedras úteis e descarte em todos os arquivos',
  () => {
    let conferidos = 0
    for (const desafio of todos) {
      if (desafio.tipo === 'yaku' || desafio.tipo === 'pontuacao') continue
      const pergunta = perguntaDoDesafio(desafio)
      assert.equal(pergunta.dificuldade, desafio.dificuldade, desafio.id)
      if (pergunta.tipo === 'esperas' || pergunta.tipo === 'ukeire') {
        assert.deepEqual(
          ordenadas(pergunta.resposta),
          ordenadas(desafio.resposta as string[]),
          desafio.id,
        )
        if (pergunta.tipo === 'ukeire') assert.equal(pergunta.total, desafio.total, desafio.id)
      } else if (pergunta.tipo === 'shanten') {
        assert.equal(pergunta.resposta, desafio.resposta, desafio.id)
      } else if (pergunta.tipo === 'descarte') {
        assert.ok(pergunta.resposta.includes(desafio.resposta as string), desafio.id)
        for (const aceitavel of desafio.aceitaveis ?? []) {
          assert.ok(
            pergunta.aceitaveis.includes(aceitavel) || pergunta.resposta.includes(aceitavel),
            `${desafio.id} ${aceitavel}`,
          )
        }
        assert.equal(corrigir(pergunta, desafio.resposta as string), 'certa', desafio.id)
      } else assert.fail(`${desafio.id} virou ${pergunta.tipo}`)
      conferidos++
    }
    assert.equal(conferidos, 10956)
  },
)

const perguntasDasBatidas = todos
  .filter((desafio) => desafio.tipo === 'yaku' || desafio.tipo === 'pontuacao')
  .map((desafio) => [desafio, perguntaDoDesafio(desafio)] as const)

caso('batidas: 7.304, a de Yaku tem a lista com os certos, a de pontuação 4 pagamentos', () => {
  assert.equal(perguntasDasBatidas.length, 7304)
  for (const [desafio, pergunta] of perguntasDasBatidas) {
    if (pergunta.tipo === 'yaku') {
      const { opcoes, resposta } = pergunta.yaku
      assert.ok(resposta.yaku.length > 0, desafio.id)
      for (const nome of resposta.yaku) assert.ok(opcoes.includes(nome), `${desafio.id} ${nome}`)
      assert.equal(corrigir(pergunta, resposta), 'certa', desafio.id)
      assert.equal(
        corrigir(pergunta, { ...resposta, doras: resposta.doras + 1 }),
        'errada',
        desafio.id,
      )
    } else {
      assert.equal(pergunta.tipo, 'pontos', desafio.id)
      const pontos = pergunta as PerguntaPontos
      assert.equal(pontos.opcoes.length, 4, desafio.id)
      assert.equal(
        new Set(pontos.opcoes.map((opcao) => JSON.stringify(opcao.pagamento))).size,
        4,
        desafio.id,
      )
      assert.ok(pontos.resposta >= 0, desafio.id)
    }
  }
})

caso('a lista de Yaku e os pagamentos saem iguais para todos (semente da id)', () => {
  for (const [desafio, pergunta] of perguntasDasBatidas.slice(0, 200)) {
    const calculada = {
      batida: desafio as DesafioBatida,
      resultado: resultadoDaBatida(desafio as DesafioBatida),
    }
    const outra =
      desafio.tipo === 'yaku'
        ? perguntaDosYaku(calculada, aleatorioComSemente(desafio.id))
        : perguntaDePontos(calculada, aleatorioComSemente(desafio.id)).opcoes
    assert.deepEqual(
      outra,
      pergunta.tipo === 'yaku' ? pergunta.yaku : (pergunta as PerguntaPontos).opcoes,
      desafio.id,
    )
  }
})

const pontuacao = (pergunta: PerguntaDesafio) => pergunta as PerguntaPontos
const respostaPontos = (
  pergunta: PerguntaPontos,
  han: number,
  fu: number | null,
  opcao: number,
): RespostaPontos => ({
  yaku: pergunta.yaku.resposta,
  han,
  fu,
  opcao,
})

caso(
  'pontuação: han e fu e pagamento certos = certa, só um deles = meio ponto, nenhum = errada',
  () => {
    const abaixo = pontuacao(
      perguntasDasBatidas.find(
        ([, pergunta]) =>
          pergunta.tipo === 'pontos' && (pergunta as PerguntaPontos).han < HAN_DO_MANGAN,
      )![1],
    )
    const errada = (abaixo.resposta + 1) % 4
    assert.equal(
      corrigir(abaixo, respostaPontos(abaixo, abaixo.han, abaixo.fu, abaixo.resposta)),
      'certa',
    )
    assert.equal(
      corrigir(abaixo, respostaPontos(abaixo, abaixo.han, abaixo.fu, errada)),
      'aceitavel',
    )
    assert.equal(
      corrigir(abaixo, respostaPontos(abaixo, abaixo.han + 1, abaixo.fu, abaixo.resposta)),
      'aceitavel',
    )
    assert.equal(
      corrigir(abaixo, respostaPontos(abaixo, abaixo.han, abaixo.fu + 10, abaixo.resposta)),
      'aceitavel',
    )
    assert.equal(
      corrigir(abaixo, respostaPontos(abaixo, abaixo.han + 1, abaixo.fu, errada)),
      'errada',
    )
    const mangan = pontuacao(
      perguntasDasBatidas.find(
        ([, pergunta]) =>
          pergunta.tipo === 'pontos' && (pergunta as PerguntaPontos).han >= HAN_DO_MANGAN,
      )![1],
    )
    assert.equal(
      corrigir(mangan, respostaPontos(mangan, mangan.han, null, mangan.resposta)),
      'certa',
    )
  },
)

const exemplo = (tipo: Desafio['tipo']) => todos.find((desafio) => desafio.tipo === tipo)!

caso('correção: conjunto exato, shanten, descarte certo, aceitável e errado', () => {
  const esperas = perguntaDoDesafio(exemplo('esperas'))
  assert.equal(esperas.tipo, 'esperas')
  const certas = esperas.resposta as string[]
  assert.equal(corrigir(esperas, [...certas].reverse()), 'certa')
  assert.equal(corrigir(esperas, [...certas, '9z']), 'errada')
  const shanten = perguntaDoDesafio(exemplo('shanten'))
  assert.equal(corrigir(shanten, shanten.resposta as number), 'certa')
  assert.equal(corrigir(shanten, (shanten.resposta as number) + 1), 'errada')
  const descarte = todos
    .filter((desafio) => desafio.tipo === 'descarte')
    .map((desafio) => perguntaDoDesafio(desafio) as PerguntaDescarte)
    .find((pergunta) => pergunta.aceitaveis.length > 0)!
  assert.equal(corrigir(descarte, descarte.resposta[0]), 'certa')
  assert.equal(corrigir(descarte, descarte.aceitaveis[0]), 'aceitavel')
  assert.equal(somarPontos(['certa', 'aceitavel', 'errada']), 1.5)
})

caso(
  'reserva fora do banco: mesmo dia para a mesma data, composição certa, perguntas montam',
  () => {
    for (const data of ['2031-12-01', '2026-11-30', '2032-02-29']) {
      const dia = desafiosDaReserva(data)
      assert.deepEqual(desafiosDaReserva(data), dia)
      assert.equal(dia.length, 10)
      assert.equal(new Set(dia.map(({ mao }) => mao)).size, 10)
      for (const [tipo, quantos] of COMPOSICAO)
        assert.equal(dia.filter((desafio) => desafio.tipo === tipo).length, quantos)
      for (const desafio of dia) {
        const pergunta = perguntaDoDesafio(desafio)
        if (desafio.tipo === 'pontuacao')
          assert.equal((pergunta as PerguntaPontos).opcoes.length, 4)
        if (desafio.tipo === 'descarte') assert.equal(pergunta.tipo, 'descarte')
      }
    }
    assert.notDeepEqual(desafiosDaReserva('2031-12-01'), desafiosDaReserva('2031-12-02'))
  },
)

caso('rampa da semana: segunda fácil, quarta médio, domingo difícil', () => {
  assert.equal(dificuldadeDoDia('2026-12-07'), 1)
  assert.equal(dificuldadeDoDia('2026-12-09'), 2)
  assert.equal(dificuldadeDoDia('2026-12-06'), 3)
})

caso('datas: dia anterior na virada do mês e do ano, data curta e tempo', () => {
  assert.equal(diaAnterior('2027-03-01'), '2027-02-28')
  assert.equal(diaAnterior('2027-01-01'), '2026-12-31')
  assert.equal(dataCurta('2026-12-03'), '03/12/2026')
  assert.equal(tempoCurto(222_000), '3:42')
  assert.equal(tempoCurto(3_725_000), '1:02:05')
})

const feito = (acertos: number, tempoMs = 400_000) => ({
  acertos,
  tempoMs,
  respostas: [],
  concluido: true,
})

caso('sequência: dias seguidos concluídos até a data', () => {
  const historico: HistoricoDesafio = {
    '2026-12-01': feito(5),
    '2026-12-02': feito(5),
    '2026-12-03': feito(5),
    '2026-12-05': { ...feito(5), concluido: false },
  }
  assert.equal(sequenciaAte(historico, '2026-12-03'), 3)
  assert.equal(sequenciaAte(historico, '2026-12-05'), 0)
})

caso('XP: 5 × dificuldade a certa, 2 × a aceitável, bônus do fim e sequência até 70', () => {
  const desafio: Desafio = { ...exemplo('esperas'), dificuldade: 3 }
  assert.equal(eventoDaResposta('2026-12-03', desafio, 'certa')?.xp, 15)
  assert.equal(eventoDaResposta('2026-12-03', desafio, 'aceitavel')?.xp, 6)
  assert.equal(eventoDaResposta('2026-12-03', desafio, 'errada'), null)
  const historico: HistoricoDesafio = {}
  for (let dia = 1; dia <= 9; dia++) historico[`2026-12-0${dia}`] = feito(10, 200_000)
  const eventos = eventosDoFim('2026-12-09', feito(10, 200_000), 10, historico)
  assert.deepEqual(
    eventos.map(({ fonte }) => fonte.id),
    ['desafio-perfeito', 'desafio-rapido', 'desafio-sequencia'],
  )
  assert.equal(eventos[2].xp, 70)
  assert.deepEqual(
    eventosDoFim('2026-12-01', feito(8, 200_000), 10, { '2026-12-01': feito(8) }).map(
      ({ fonte }) => fonte.id,
    ),
    ['desafio-rapido', 'desafio-sequencia'],
  )
  assert.deepEqual(
    eventosDoFim('2026-12-01', feito(7.5, 100_000), 10, {}).map(({ fonte }) => fonte.id),
    [],
  )
})

caso('XP do desafio conta uma vez só (mesma data e mesmo desafio)', () => {
  const desafio = exemplo('shanten')
  const evento = eventoDaResposta('2026-12-03', desafio, 'certa')!
  let perfil = criarPerfil('', new Date())
  perfil = aplicarEventoXp(perfil, evento, '2026-12-03').perfil
  const depois = aplicarEventoXp(perfil, evento, '2026-12-03')
  assert.equal(depois.ganho, 0)
  assert.equal(perfil.xp, 5 * desafio.dificuldade)
})

caso('histórico salvo: lê o que é válido e ignora o resto', () => {
  const lido = interpretarHistorico({
    '2026-12-03': {
      acertos: 8.5,
      tempoMs: 1000,
      respostas: [{ id: 'a', resposta: 1, resultado: 'certa' }, { id: 1 }],
      concluido: true,
    },
    'outra-coisa': { acertos: 1 },
    '2026-12-04': { acertos: 'x' },
  })
  assert.deepEqual(Object.keys(lido), ['2026-12-03'])
  assert.equal(lido['2026-12-03'].respostas.length, 1)
  assert.deepEqual(interpretarHistorico(null), {})
})

caso('histórico: dias, médias, melhores e sequências (a atual vale até ontem)', () => {
  const historico: HistoricoDesafio = {
    '2026-12-01': feito(6, 300_000),
    '2026-12-02': feito(8, 200_000),
    '2026-12-03': feito(10, 400_000),
    '2026-12-05': feito(7, 100_000),
    '2026-12-06': feito(9, 500_000),
    '2026-12-07': { ...feito(3), concluido: false },
  }
  const resumo = resumoDoHistorico(historico, '2026-12-07')
  assert.equal(resumo.dias, 5)
  assert.equal(resumo.mediaPontos, 8)
  assert.equal(resumo.melhorNota, 10)
  assert.equal(resumo.melhorTempoMs, 100_000)
  assert.equal(resumo.tempoMedioMs, 300_000)
  assert.equal(resumo.melhorSequencia, 3)
  assert.equal(resumo.sequenciaAtual, 2, 'hoje começado conta até ontem')
  assert.equal(resumoDoHistorico(historico, '2026-12-09').sequenciaAtual, 0)
  assert.deepEqual(resumoDoHistorico({}, '2026-12-07'), {
    dias: 0,
    mediaPontos: null,
    melhorNota: null,
    melhorTempoMs: null,
    tempoMedioMs: null,
    sequenciaAtual: 0,
    melhorSequencia: 0,
  })
})

caso('calendário: 12 semanas de segunda a domingo, a última termina hoje, nível pela nota', () => {
  const historico: HistoricoDesafio = { '2026-12-02': feito(9), '2026-12-03': { ...feito(1), concluido: false } }
  const colunas = calendarioDoHistorico(historico, '2026-12-03')
  assert.equal(colunas.length, 12)
  assert.equal(colunas[0][0].data, '2026-09-14', 'começa numa segunda')
  assert.ok(colunas.slice(0, -1).every((semana) => semana.length === 7))
  const ultima = colunas[colunas.length - 1]
  assert.deepEqual(ultima.map(({ data }) => data), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'])
  assert.deepEqual(ultima.map(({ nivel }) => nivel), [0, 0, 5, 1])
  assert.equal(nivelDoDia(feito(2)), 2)
  assert.equal(nivelDoDia(feito(5)), 3)
  assert.equal(nivelDoDia(feito(7.5)), 4)
})

caso('texto de compartilhar: título, nota e tempo, e um quadrado por desafio', () => {
  const registro = {
    ...feito(1.5, 222_000),
    respostas: [
      { id: 'a', resposta: 1, resultado: 'certa' as const },
      { id: 'b', resposta: 1, resultado: 'aceitavel' as const },
      { id: 'c', resposta: 1, resultado: 'errada' as const },
    ],
  }
  assert.equal(
    textoDeCompartilhar('Riichi Manager · Desafio 01/12/2026', '1,5 / 3', '3:42', registro),
    ['Riichi Manager · Desafio 01/12/2026', '1,5 / 3 · 3:42', '🟩🟨🟥'].join('\n'),
  )
})

let falhas = 0
for (const [nome, teste] of casos) {
  try {
    teste()
    console.log(`ok - ${nome}`)
  } catch (erro) {
    falhas++
    console.error(`FALHOU - ${nome}`)
    console.error(erro)
  }
}
if (falhas) process.exit(1)
console.log(`\n${casos.length} testes do Desafio do dia passaram.`)
