/**
 * Testes do XP e dos ranks: tabela de ranks, eventos idempotentes, limite
 * diário, XP retroativo do Tutorial (uma vez só, sem aviso) e o aviso de
 * subida de rank.
 *
 * Uso: npm run test:xp
 */
import assert from 'node:assert/strict'
import { fracaoAteProximo, RANKS, rankDoXp } from '../src/dominios/gamificacao/logica/ranks'
import {
  aplicarEventoXp,
  dataLocal,
  eventosDoTutorial,
  FONTES_XP,
  type FonteXp,
} from '../src/dominios/gamificacao/logica/xp'
import { criarPerfil, interpretarPerfil } from '../src/dominios/perfil/logica/perfil'
import { CHAVE_PERFIL, reiniciarMemoriaPerfil } from '../src/dominios/perfil/persistencia/perfilLocal'
import { aplicarXpRetroativo, assinarSubidaRank, ganharXp, iniciarPerfil } from '../src/dominios/perfil/persistencia/xpLocal'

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

function armazenamento(inicial: Record<string, string> = {}) {
  const dados = new Map(Object.entries(inicial))
  const localStorage = {
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void dados.set(chave, valor),
    removeItem: (chave: string) => void dados.delete(chave),
  }
  ;(globalThis as { window?: unknown }).window = { localStorage }
  reiniciarMemoriaPerfil()
  return dados
}

const AGORA = new Date('2026-12-03T12:00:00.000Z')
const HOJE = '2026-12-03'
const perfilNovo = () => criarPerfil('Ana', AGORA)
const CHAVE_TUTORIAL = 'riichi-manager-aprender-a-jogar'
const progresso = (concluidos: string[]) =>
  JSON.stringify({ pagina: 'mesa', concluidos, versao: 2 })

teste('ranks: tabela da spec, de Novato 1 a Celestial', () => {
  assert.deepEqual(
    RANKS.map((rank) => rank.xp),
    [0, 200, 500, 900, 1400, 2000, 2800, 3700, 4800, 6000, 7500, 9200, 11000, 13500, 16000, 20000],
  )
  assert.deepEqual(rankDoXp(0).rank, { familia: 'novato', subnivel: 1, xp: 0 })
  assert.deepEqual(rankDoXp(199).rank, { familia: 'novato', subnivel: 1, xp: 0 })
  assert.deepEqual(rankDoXp(200).rank, { familia: 'novato', subnivel: 2, xp: 200 })
  assert.deepEqual(rankDoXp(1640).rank, { familia: 'adepto', subnivel: 2, xp: 1400 })
  assert.deepEqual(rankDoXp(1640).proximo, { familia: 'adepto', subnivel: 3, xp: 2000 })
  assert.equal(rankDoXp(20000).rank.familia, 'celestial')
  assert.equal(rankDoXp(99999).proximo, undefined)
})

teste('ranks: fração da barra até o próximo', () => {
  assert.equal(fracaoAteProximo(0), 0)
  assert.equal(fracaoAteProximo(100), 0.5)
  assert.equal(fracaoAteProximo(1700), 0.5)
  assert.equal(fracaoAteProximo(25000), 1)
})

teste('xp: tabela do Tutorial (5 por módulo, 10 por pergunta acertada)', () => {
  assert.equal(FONTES_XP.tutorialModulo.xp, 5)
  assert.equal(FONTES_XP.tutorialPergunta.xp, 10)
  const { perfil, ganho } = aplicarEventoXp(
    perfilNovo(),
    { fonte: FONTES_XP.tutorialPergunta, chave: 'mesa-quiz' },
    HOJE,
  )
  assert.equal(ganho, 10)
  assert.equal(perfil.xp, 10)
  assert.deepEqual(perfil.eventosXp, ['tutorial-pergunta:mesa-quiz'])
})

teste('xp: o mesmo evento nunca conta duas vezes', () => {
  const evento = { fonte: FONTES_XP.tutorialModulo, chave: 'pedras' }
  const primeira = aplicarEventoXp(perfilNovo(), evento, HOJE)
  const segunda = aplicarEventoXp(primeira.perfil, evento, HOJE)
  assert.equal(segunda.ganho, 0)
  assert.equal(segunda.perfil, primeira.perfil)
  assert.equal(segunda.perfil.xp, 5)
})

teste('xp: XP do evento pode vir da dificuldade', () => {
  const { ganho } = aplicarEventoXp(
    perfilNovo(),
    { fonte: FONTES_XP.quizAcerto, chave: 'q1', xp: FONTES_XP.quizAcerto.xp * 3 },
    HOJE,
  )
  assert.equal(ganho, 30)
})

teste('xp: limite diário corta o excesso e volta no dia seguinte', () => {
  const fonte: FonteXp = { id: 'teste', xp: 40, limiteDiario: 100 }
  let perfil = perfilNovo()
  const ganhos = ['a', 'b', 'c', 'd'].map((chave) => {
    const resultado = aplicarEventoXp(perfil, { fonte, chave }, HOJE)
    perfil = resultado.perfil
    return resultado.ganho
  })
  assert.deepEqual(ganhos, [40, 40, 20, 0])
  assert.equal(perfil.xp, 100)
  assert.ok(!perfil.eventosXp.includes('teste:d'), 'evento sem XP não é marcado')
  const amanha = aplicarEventoXp(perfil, { fonte, chave: 'd' }, '2026-12-04')
  assert.equal(amanha.ganho, 40)
  assert.deepEqual(amanha.perfil.xpDoDia, { data: '2026-12-04', porFonte: { teste: 40 } })
})

teste('xp: data local para o limite diário', () => {
  assert.equal(dataLocal(new Date(2026, 0, 5, 23, 59)), '2026-01-05')
})

teste('perfil salvo sem xpDoDia (passo 12) continua valendo', () => {
  const salvo = JSON.parse(JSON.stringify(perfilNovo()))
  assert.deepEqual(interpretarPerfil(salvo), perfilNovo())
})

teste('retroativo: módulos já concluídos dão XP uma vez só, sem aviso', () => {
  const concluidos = ['pedras', 'mesa', 'mao', 'mcr-o-que-e']
  const dados = armazenamento({
    [CHAVE_PERFIL]: JSON.stringify(perfilNovo()),
    [CHAVE_TUTORIAL]: progresso(concluidos),
  })
  const avisos: string[] = []
  const parar = assinarSubidaRank((rank) => avisos.push(rank.familia))
  aplicarXpRetroativo()
  aplicarXpRetroativo()
  parar()
  const perfil = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(perfil.xp, 20)
  assert.equal(perfil.eventosXp.length, 4)
  assert.deepEqual(avisos, [])
  assert.equal(dados.get(CHAVE_TUTORIAL), progresso(concluidos), 'o progresso do Tutorial não muda')
})

teste('retroativo: sem perfil ainda, nada é criado', () => {
  const dados = armazenamento({ [CHAVE_TUTORIAL]: progresso(['pedras']) })
  aplicarXpRetroativo()
  assert.equal(dados.get(CHAVE_PERFIL), undefined)
})

teste('abertura do app: perfil novo já recebe o XP do Tutorial concluído', () => {
  const dados = armazenamento({ [CHAVE_TUTORIAL]: progresso(['pedras', 'mesa']) })
  iniciarPerfil()
  const perfil = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(perfil.xp, 10)
  assert.equal(perfil.nomePerguntado, false)
})

teste('subida de rank avisa uma vez, com o rank novo', () => {
  armazenamento({ [CHAVE_PERFIL]: JSON.stringify({ ...perfilNovo(), xp: 195 }) })
  const avisos: string[] = []
  const parar = assinarSubidaRank((rank) => avisos.push(`${rank.familia} ${rank.subnivel}`))
  ganharXp(eventosDoTutorial(['pedras']))
  ganharXp(eventosDoTutorial(['pedras', 'mesa']))
  parar()
  assert.deepEqual(avisos, ['novato 2'])
})

console.log(`XP e ranks: ${testes} testes ok.`)
