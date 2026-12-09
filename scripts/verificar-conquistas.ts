/**
 * Testes das conquistas e do arquivo de progresso do Perfil: regras de
 * desbloqueio, conquista que fica depois de ganha, validação do arquivo e a
 * importação que troca o progresso guardando uma cópia do anterior.
 *
 * Uso: npm run test:conquistas
 */
import assert from 'node:assert/strict'
import {
  MODULOS_PARA_JOGAR,
  modulosDoModo,
  modulosParaConcluir,
} from '../src/dominios/aprender-a-jogar/logica/modulos'
import { MODULOS_MCR_OPCIONAIS } from '../src/dominios/aprender-a-jogar/conteudo/mcr/modulos'
import type { Cadeira, Partida } from '../src/dominios/centerpiece/logica/partida'
import type { PlacarMcr } from '../src/dominios/placar-mcr/logica/placar'
import {
  CONQUISTAS,
  CONQUISTAS_DA_PLATINA,
  desbloquearConquistas,
  ID_PLATINA,
} from '../src/dominios/gamificacao/logica/conquistas'
import {
  historicoDasPartidas,
  resumirMaoRiichi,
  YAKUS_CONQUISTA,
  yakuDoNome,
} from '../src/dominios/gamificacao/logica/partidasConquistas'
import { YAKUS_LOCAIS } from '../src/dominios/calculadora-mao/logica/yakusLocais'
import { usouDoraFlamejante } from '../src/dominios/calculadora-mao/logica/calculo-mao'
import { configuracaoPadrao, type Mao } from '../src/dominios/calculadora-mao/logica/mao'
import type { ResultadoMao } from '../src/compartilhado/mahjong/pontuacao'
import { eventosDoTutorial } from '../src/dominios/gamificacao/logica/xp'
import { criarPerfil, interpretarPerfil, type MaoMinha, type PerfilJogador } from '../src/dominios/perfil/logica/perfil'
import { montarProgresso, nomeDoArquivoProgresso, validarProgresso } from '../src/dominios/perfil/logica/progresso'
import { CHAVE_PERFIL, lerPerfil, reiniciarMemoriaPerfil } from '../src/dominios/perfil/persistencia/perfilLocal'
import {
  CHAVE_ANTES_DE_IMPORTAR,
  exportarProgresso,
  importarProgresso,
} from '../src/dominios/perfil/persistencia/progressoLocal'
import {
  assinarConquistasNovas,
  definirMaoMinha,
  ganharXp,
  maoEstaMarcada,
  registrarAcao,
  verificarConquistasDasPartidas,
} from '../src/dominios/perfil/persistencia/xpLocal'
import { yakuDoJogador } from '../src/dominios/estatisticas/logica/yakuDoJogador'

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
const DEPOIS = new Date('2026-12-10T12:00:00.000Z')
const CHAVE_TUTORIAL = 'riichi-manager-aprender-a-jogar'
const perfilNovo = (): PerfilJogador => criarPerfil('Ana', AGORA)
const ids = (perfil: PerfilJogador) => perfil.conquistas.map((conquista) => conquista.id)
const situacao = (concluidos: readonly string[], xp = 0) => ({ concluidos, xp })

teste('conquistas: ids únicos', () => {
  const lista = CONQUISTAS.map(({ id }) => id)
  assert.equal(new Set(lista).size, lista.length)
})

teste('conquistas: perfil sem progresso não ganha nada', () => {
  const perfil = perfilNovo()
  assert.equal(desbloquearConquistas(perfil, situacao([]), AGORA), perfil)
})

teste('conquistas: primeiro módulo, com a data de hoje', () => {
  const perfil = desbloquearConquistas(perfilNovo(), situacao(['pedras']), AGORA)
  assert.deepEqual(perfil.conquistas, [{ id: 'primeiro-modulo', data: AGORA.toISOString() }])
})

teste('conquistas: pronto para jogar é a Parte 1 do Riichi', () => {
  assert.ok(MODULOS_PARA_JOGAR.length > 0)
  const quase = MODULOS_PARA_JOGAR.slice(0, -1)
  assert.ok(!ids(desbloquearConquistas(perfilNovo(), situacao(quase), AGORA)).includes('pronto-para-jogar'))
  assert.ok(ids(desbloquearConquistas(perfilNovo(), situacao(MODULOS_PARA_JOGAR), AGORA)).includes('pronto-para-jogar'))
})

teste('conquistas: livro do Riichi pede todos os módulos do Riichi, menos o Sanma opcional', () => {
  const riichi = modulosParaConcluir('riichi')
  assert.deepEqual(riichi, modulosDoModo('riichi').filter((id) => id !== 'tres-jogadores'))
  const ganhas = ids(desbloquearConquistas(perfilNovo(), situacao(riichi), AGORA))
  assert.ok(ganhas.includes('livro-riichi'))
  assert.ok(!ganhas.includes('livro-mcr'))
})

teste('conquistas: livro do MCR não pede a parte opcional', () => {
  const mcr = modulosParaConcluir('mcr')
  assert.ok(MODULOS_MCR_OPCIONAIS.every((id) => modulosDoModo('mcr').includes(id)))
  assert.ok(MODULOS_MCR_OPCIONAIS.every((id) => !mcr.includes(id)))
  const ganhas = ids(desbloquearConquistas(perfilNovo(), situacao(mcr), AGORA))
  assert.ok(ganhas.includes('livro-mcr'))
  assert.ok(!ganhas.includes('livro-riichi'))
})

teste('conquistas: ranks Adepto 1 e Especialista 1', () => {
  assert.deepEqual(ids(desbloquearConquistas(perfilNovo(), situacao([], 899), AGORA)), [])
  assert.deepEqual(ids(desbloquearConquistas(perfilNovo(), situacao([], 900), AGORA)), ['rank-adepto'])
  assert.deepEqual(ids(desbloquearConquistas(perfilNovo(), situacao([], 2800), AGORA)), [
    'rank-adepto',
    'rank-especialista',
  ])
})

teste('conquistas: ganha fica com a data antiga e não repete', () => {
  const primeira = desbloquearConquistas(perfilNovo(), situacao(['pedras']), AGORA)
  const depois = desbloquearConquistas(primeira, situacao(['pedras', 'mesa']), DEPOIS)
  assert.equal(depois, primeira)
  const semProgresso = desbloquearConquistas(primeira, situacao([]), DEPOIS)
  assert.deepEqual(semProgresso.conquistas, [{ id: 'primeiro-modulo', data: AGORA.toISOString() }])
})

teste('conquistas: ganhar XP do Tutorial já desbloqueia', () => {
  const dados = armazenamento({
    [CHAVE_PERFIL]: JSON.stringify(perfilNovo()),
    [CHAVE_TUTORIAL]: JSON.stringify({ pagina: 'mesa', concluidos: ['pedras'], versao: 2 }),
  })
  ganharXp(eventosDoTutorial(['pedras']))
  const perfil = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.deepEqual(ids(perfil), ['primeiro-modulo'])
})

const arquivo = (perfil = perfilNovo(), tutorial: Record<string, unknown> | null = { concluidos: ['pedras'] }) =>
  montarProgresso(perfil, tutorial, '8.6.0', AGORA)

teste('progresso: nome do arquivo com a data local', () => {
  assert.equal(nomeDoArquivoProgresso(new Date(2026, 11, 3, 23, 30)), 'riichi-manager-progresso-2026-12-03.json')
})

teste('progresso: exportar e validar devolve o mesmo', () => {
  const original = arquivo()
  assert.deepEqual(validarProgresso(JSON.stringify(original)), { ok: true, progresso: original })
})

teste('progresso: arquivos inválidos dizem o motivo', () => {
  const erro = (texto: string) => {
    const resultado = validarProgresso(texto)
    return resultado.ok ? null : resultado.erro
  }
  assert.equal(erro('não é json'), 'naoEhJson')
  assert.equal(erro('[]'), 'naoEhProgresso')
  assert.equal(erro(JSON.stringify({ versao: 1, partidas: [] })), 'naoEhProgresso')
  assert.equal(erro(JSON.stringify({ ...arquivo(), versao: 99 })), 'versaoNova')
  assert.equal(erro(JSON.stringify({ ...arquivo(), perfil: { nome: 'x' } })), 'corrompido')
  assert.equal(erro(JSON.stringify({ ...arquivo(), tutorial: [1] })), 'corrompido')
  assert.equal(erro(JSON.stringify({ ...arquivo(), exportadoEm: 1 })), 'corrompido')
})

teste('progresso: exportar lê o perfil e o Tutorial deste aparelho', () => {
  armazenamento({
    [CHAVE_PERFIL]: JSON.stringify({ ...perfilNovo(), xp: 40 }),
    [CHAVE_TUTORIAL]: JSON.stringify({ pagina: 'mesa', concluidos: ['pedras'], versao: 2 }),
  })
  const exportado = exportarProgresso('8.6.0', AGORA)
  assert.equal(exportado.perfil.xp, 40)
  assert.deepEqual(exportado.tutorial, { pagina: 'mesa', concluidos: ['pedras'], versao: 2 })
})

teste('progresso: importar troca tudo e guarda uma cópia do anterior', () => {
  const perfilAntes = JSON.stringify({ ...perfilNovo(), nome: 'Antes', xp: 300 })
  const tutorialAntes = JSON.stringify({ pagina: 'mao', concluidos: ['pedras', 'mesa', 'mao'], versao: 2 })
  const dados = armazenamento({ [CHAVE_PERFIL]: perfilAntes, [CHAVE_TUTORIAL]: tutorialAntes })
  const vindo = arquivo({ ...perfilNovo(), nome: 'Outro', xp: 0, eventosXp: [] }, { concluidos: ['pedras'] })
  importarProgresso(vindo, DEPOIS)

  const copia = JSON.parse(dados.get(CHAVE_ANTES_DE_IMPORTAR) ?? 'null')
  assert.deepEqual(copia, {
    copiadoEm: DEPOIS.toISOString(),
    perfil: perfilAntes,
    tutorial: tutorialAntes,
    desafio: null,
    treino: null,
    quiz: null,
  })
  assert.equal(dados.get(CHAVE_TUTORIAL), JSON.stringify({ concluidos: ['pedras'] }))
  const perfil = lerPerfil()
  assert.equal(perfil?.nome, 'Outro')
  assert.equal(perfil?.xp, 5, 'o XP retroativo do Tutorial importado é aplicado')
})

teste('progresso: importar arquivo sem Tutorial apaga o Tutorial daqui', () => {
  const dados = armazenamento({
    [CHAVE_PERFIL]: JSON.stringify(perfilNovo()),
    [CHAVE_TUTORIAL]: JSON.stringify({ concluidos: ['pedras'] }),
  })
  importarProgresso(arquivo(perfilNovo(), null), DEPOIS)
  assert.equal(dados.get(CHAVE_TUTORIAL), undefined)
  assert.ok(dados.get(CHAVE_ANTES_DE_IMPORTAR)?.includes('pedras'))
})

// ─── Conquistas de partida ────────────────────────────────────────────────────

type Pontos = [number, number, number, number]
const porCadeira = <T,>([leste, sul, oeste, norte]: [T, T, T, T]) => ({ 0: leste, 1: sul, 2: oeste, 3: norte })
const placar = (pontos: Pontos) => ({
  pontos: porCadeira(pontos),
  cadeiraDealer: 0 as const,
  rodadaVento: 'leste' as const,
  rodadaNumero: 1 as const,
  honba: 0,
  palitos: 0,
  riichi: [],
})

interface Batida {
  tipo: 'ron' | 'tsumo'
  vencedor: Cadeira
  han?: number
  fu?: number
  yakuman?: number
  yaku?: string[]
  antes?: Pontos
}

function evento({ tipo, vencedor, han = 1, fu = 30, yakuman, yaku, antes = [25000, 25000, 25000, 25000] }: Batida) {
  return {
    id: `e${Math.random()}`,
    em: AGORA.toISOString(),
    tipo,
    rodada: { vento: 'leste', numero: 1, honba: 0 },
    variacao: porCadeira([0, 0, 0, 0]),
    placarAntes: placar(antes),
    detalhe: {
      vencedores: [vencedor],
      pagador: tipo === 'ron' ? ((vencedor + 1) % 4) : undefined,
      han,
      fu,
      yakuman,
      maosMontadas: yaku
        ? [{ cadeira: vencedor, montada: { resultado: { yaku: yaku.map((nome) => [nome, 1, false]), han, fu, yakuman: 0 } } }]
        : undefined,
    },
  }
}

function partidaTeste({
  id,
  data,
  eventos = [],
  colocacaoDoEu = 2,
  eclipse = false,
  status = 'finalizada',
  euNaCadeira = 0,
}: {
  id: string
  data: string
  eventos?: unknown[]
  colocacaoDoEu?: number
  eclipse?: boolean
  status?: 'finalizada' | 'em_andamento'
  euNaCadeira?: Cadeira
}): Partida {
  const ids = ['outro-1', 'outro-2', 'outro-3']
  ids.splice(euNaCadeira, 0, 'eu')
  return {
    id,
    config: { regrasCalculo: { eclipse } },
    assentos: porCadeira(ids.map((jogadorId) => ({ jogadorId, ventoInicial: 'leste' })) as never),
    placar: placar([25000, 25000, 25000, 25000]),
    eventos,
    status,
    criadaEm: data,
    finalizadaEm: data,
    resultado: [{ cadeira: euNaCadeira, jogadorId: 'eu', colocacao: colocacaoDoEu }],
  } as unknown as Partida
}

teste('conquistas: 69 mais uma por Yaku local, com uma Platina', () => {
  assert.equal(CONQUISTAS.length, 69 + YAKUS_LOCAIS.length)
  assert.equal(CONQUISTAS.filter(({ grupo }) => grupo === 'yakuLocal').length, YAKUS_LOCAIS.length)
  assert.equal(CONQUISTAS.filter(({ grupo }) => grupo === 'maos').length, 6)
  assert.deepEqual(
    CONQUISTAS.filter(({ nivel }) => nivel === 'platina').map(({ id }) => id),
    [ID_PLATINA],
  )
  assert.equal(CONQUISTAS.filter(({ grupo }) => grupo === 'yaku').length, YAKUS_CONQUISTA.length)
})

teste('partidas: sem "eu" marcado, nada conta', () => {
  const partidas = [partidaTeste({ id: 'p1', data: '2026-11-01T10:00:00Z', colocacaoDoEu: 1 })]
  assert.deepEqual(historicoDasPartidas(partidas, null), [])
})

teste('partidas: nomes da mão montada viram Yaku', () => {
  assert.equal(yakuDoNome('Riichi'), 'riichi')
  assert.equal(yakuDoNome('Yakuhai Haku'), 'yakuhai')
  assert.equal(yakuDoNome('Bakaze Ton'), 'yakuhai')
  assert.equal(yakuDoNome('Jikaze Nan'), 'yakuhai')
  assert.equal(yakuDoNome('Toitoihou'), 'toitoi')
  assert.equal(yakuDoNome('Dora'), null)
  assert.equal(yakuDoNome('Sombra'), null)
})

teste('partidas: ron, tsumo, patamar e Yaku só do "eu"', () => {
  const partida = partidaTeste({
    id: 'p1',
    data: '2026-11-01T10:00:00Z',
    eventos: [
      evento({ tipo: 'ron', vencedor: 0, han: 6, yaku: ['Riichi', 'Yakuhai Chun', 'Tanyao'] }),
      evento({ tipo: 'tsumo', vencedor: 0, han: 2 }),
      evento({ tipo: 'ron', vencedor: 1, yakuman: 1, yaku: ['Pinfu'] }),
    ],
  })
  const [marco] = historicoDasPartidas([partida], 'eu')
  assert.equal(marco.partidas.ron, 1)
  assert.equal(marco.partidas.tsumo, 1)
  assert.equal(marco.partidas.vitorias, 2)
  assert.equal(marco.partidas.maiorPatamar, 'haneman')
  assert.deepEqual(marco.partidas.yakus, ['riichi', 'tanyao', 'yakuhai'])
})

teste('partidas: em andamento e W.O. não contam, e o "eu" pode estar em qualquer cadeira', () => {
  const partidas = [
    partidaTeste({ id: 'p1', data: '2026-11-01T10:00:00Z', status: 'em_andamento', colocacaoDoEu: 1 }),
    { ...partidaTeste({ id: 'p2', data: '2026-11-02T10:00:00Z', colocacaoDoEu: 1 }), wo: { ausentes: [1] } } as Partida,
    partidaTeste({
      id: 'p3',
      data: '2026-11-03T10:00:00Z',
      euNaCadeira: 2,
      colocacaoDoEu: 1,
      eventos: [evento({ tipo: 'ron', vencedor: 2 })],
    }),
  ]
  const historico = historicoDasPartidas(partidas, 'eu')
  assert.equal(historico.length, 1)
  assert.equal(historico[0].partidas.primeiros, 1)
  assert.equal(historico[0].partidas.ron, 1)
})

teste('partidas: de virada é começar a última mão em último e terminar em 1º', () => {
  const ultimaEmUltimo = evento({ tipo: 'ron', vencedor: 0, antes: [8000, 30000, 31000, 31000] })
  const virou = partidaTeste({ id: 'p1', data: '2026-11-01T10:00:00Z', colocacaoDoEu: 1, eventos: [ultimaEmUltimo] })
  assert.equal(historicoDasPartidas([virou], 'eu')[0].partidas.viradas, 1)
  const empatado = evento({ tipo: 'ron', vencedor: 0, antes: [8000, 8000, 42000, 42000] })
  const naoVirou = partidaTeste({ id: 'p2', data: '2026-11-01T10:00:00Z', colocacaoDoEu: 1, eventos: [empatado] })
  assert.equal(historicoDasPartidas([naoVirou], 'eu')[0].partidas.viradas, 0)
  const segundo = partidaTeste({ id: 'p3', data: '2026-11-01T10:00:00Z', colocacaoDoEu: 2, eventos: [ultimaEmUltimo] })
  assert.equal(historicoDasPartidas([segundo], 'eu')[0].partidas.viradas, 0)
})

teste('partidas: Eclipse conta partida, 1º lugar e Sombra só com o Eclipse ligado', () => {
  const comSombra = evento({ tipo: 'ron', vencedor: 0, yaku: ['Riichi', 'Sombra'] })
  const eclipse = partidaTeste({ id: 'p1', data: '2026-11-01T10:00:00Z', eclipse: true, colocacaoDoEu: 1, eventos: [comSombra] })
  const comum = partidaTeste({ id: 'p2', data: '2026-11-02T10:00:00Z', colocacaoDoEu: 1, eventos: [comSombra] })
  const [, depois] = historicoDasPartidas([eclipse, comum], 'eu')
  assert.deepEqual(depois.partidas.eclipse, { partidas: 1, primeiros: 1, sombras: 1 })
  assert.equal(depois.partidas.primeiros, 2)
})

teste('partidas: a conquista fica com a data da partida em que saiu', () => {
  const rons = (quantos: number) => Array.from({ length: quantos }, () => evento({ tipo: 'ron', vencedor: 0 }))
  const partidas = [
    partidaTeste({ id: 'b', data: '2026-11-05T10:00:00Z', eventos: rons(6) }),
    partidaTeste({ id: 'a', data: '2026-11-01T10:00:00Z', eventos: rons(5) }),
  ]
  const perfil = desbloquearConquistas(perfilNovo(), situacao([]), AGORA, historicoDasPartidas(partidas, 'eu'))
  const dataDe = (id: string) => perfil.conquistas.find((conquista) => conquista.id === id)?.data
  assert.equal(dataDe('primeira-vitoria'), '2026-11-01T10:00:00Z')
  assert.equal(dataDe('ron-10'), '2026-11-05T10:00:00Z')
  assert.equal(dataDe('ron-20'), undefined)
})

teste('Platina: sai quando todas as outras estão ganhas', () => {
  const quaseTudo = CONQUISTAS.filter(({ id }) => id !== ID_PLATINA && id !== 'yaku-chinitsu').map(({ id }) => ({
    id,
    data: AGORA.toISOString(),
  }))
  const semUma = desbloquearConquistas({ ...perfilNovo(), conquistas: quaseTudo }, situacao([]), DEPOIS)
  assert.ok(!ids(semUma).includes(ID_PLATINA))
  const comChinitsu = { ...perfilNovo(), conquistas: [...quaseTudo, { id: 'yaku-chinitsu', data: AGORA.toISOString() }] }
  const tudo = desbloquearConquistas(comChinitsu, situacao([]), DEPOIS)
  assert.equal(tudo.conquistas.at(-1)?.id, ID_PLATINA)
  assert.equal(tudo.conquistas.at(-1)?.data, DEPOIS.toISOString())
})

teste('aviso: conquista nova de partida avisa, a da abertura não', () => {
  armazenamento({ [CHAVE_PERFIL]: JSON.stringify(perfilNovo()) })
  const avisos: string[][] = []
  const parar = assinarConquistasNovas((novas) => avisos.push(novas))
  const primeira = [partidaTeste({ id: 'p1', data: '2026-11-01T10:00:00Z', eventos: [evento({ tipo: 'tsumo', vencedor: 0 })] })]
  verificarConquistasDasPartidas(primeira, [], 'eu', { silencioso: true })
  const segunda = [...primeira, partidaTeste({ id: 'p2', data: '2026-11-02T10:00:00Z', colocacaoDoEu: 1 })]
  verificarConquistasDasPartidas(segunda, [], 'eu')
  verificarConquistasDasPartidas(segunda, [], 'eu')
  parar()
  assert.deepEqual(avisos, [['primeiro-lugar']])
  assert.deepEqual(ids(lerPerfil()!), ['primeira-vitoria', 'primeiro-lugar'])
})

const placarMcr = (id: string, finalizadoEm: string | null, jogadorIds = ['eu', 'a', 'b', 'c']) =>
  ({ id, criadoEm: '2026-11-01T09:00:00Z', jogadorIds, maos: [], finalizadoEm }) as unknown as PlacarMcr

teste('MCR: placar finalizado com o "eu" dá Mesa chinesa, com a data do placar', () => {
  const placares = [
    placarMcr('aberto', null),
    placarMcr('sem-eu', '2026-11-02T10:00:00Z', ['a', 'b', 'c', 'd']),
    placarMcr('meu', '2026-11-03T10:00:00Z'),
  ]
  const historico = historicoDasPartidas([], 'eu', placares)
  assert.equal(historico.length, 1)
  assert.equal(historico[0].partidas.mcr, 1)
  const perfil = desbloquearConquistas(perfilNovo(), situacao([]), AGORA, historico)
  assert.deepEqual(perfil.conquistas, [{ id: 'mcr-partida', data: '2026-11-03T10:00:00Z' }])
})

teste('MCR: placares e partidas do Riichi entram juntos, em ordem de data', () => {
  const partidas = [partidaTeste({ id: 'p1', data: '2026-11-05T10:00:00Z', colocacaoDoEu: 1 })]
  const historico = historicoDasPartidas(partidas, 'eu', [placarMcr('m1', '2026-11-04T10:00:00Z')])
  assert.deepEqual(
    historico.map(({ data, partidas: situacao }) => [data, situacao.mcr, situacao.primeiros]),
    [
      ['2026-11-04T10:00:00Z', 1, 0],
      ['2026-11-05T10:00:00Z', 1, 1],
    ],
  )
})

teste('ação: calculadora chinesa e foto da mão saem na hora, uma vez só, com aviso', () => {
  armazenamento({ [CHAVE_PERFIL]: JSON.stringify(perfilNovo()) })
  const avisos: string[][] = []
  const parar = assinarConquistasNovas((novas) => avisos.push(novas))
  registrarAcao('mcr-calculadora')
  registrarAcao('mcr-calculadora')
  registrarAcao('foto-mao', 'postar-redes')
  registrarAcao('nao-existe')
  parar()
  assert.deepEqual(avisos, [['mcr-calculadora'], ['foto-mao', 'postar-redes']])
  assert.deepEqual(ids(lerPerfil()!), ['mcr-calculadora', 'foto-mao', 'postar-redes'])
})

teste('ação: só a conquista de ação pedida, não as de partida', () => {
  const perfil = desbloquearConquistas(perfilNovo(), situacao([]), AGORA, [], ['primeiro-lugar', 'foto-mao'])
  assert.deepEqual(ids(perfil), ['foto-mao'])
})

// ─── Mãos marcadas como minhas, honba, Dora flamejante e fan do MCR ──────────

const maoMinha = (id: string, data: string, extra: Partial<MaoMinha> = {}): MaoMinha => ({ id, data, modo: 'riichi', ...extra })

teste('mãos minhas: 50 mãos marcadas dão a primeira, com a data da 50ª', () => {
  const maos = Array.from({ length: 50 }, (_, indice) =>
    maoMinha(`m${indice}`, `2026-11-${String(1 + Math.floor(indice / 2)).padStart(2, '0')}T10:${String(indice).padStart(2, '0')}:00Z`),
  )
  const quase = desbloquearConquistas(perfilNovo(), situacao([]), AGORA, historicoDasPartidas([], null, [], maos.slice(1)))
  assert.ok(!ids(quase).includes('maos-50'))
  const perfil = desbloquearConquistas(perfilNovo(), situacao([]), AGORA, historicoDasPartidas([], null, [], maos))
  assert.equal(perfil.conquistas.find(({ id }) => id === 'maos-50')?.data, maos[49].data)
  assert.ok(!ids(perfil).includes('maos-100'))
})

teste('mãos minhas: contam para Yaku, patamar, Yaku locais, honba e Dora flamejante', () => {
  const historico = historicoDasPartidas([], null, [], [
    maoMinha('a', '2026-11-01T10:00:00Z', { yakus: ['chinitsu'], patamar: 'haneman', locais: ['paarenchan'], honba: 8 }),
    maoMinha('b', '2026-11-02T10:00:00Z', { flamejante: true }),
    maoMinha('c', '2026-11-03T10:00:00Z', { modo: 'mcr', fan: 24 }),
  ])
  const perfil = desbloquearConquistas(perfilNovo(), situacao([]), AGORA, historico)
  for (const id of ['yaku-chinitsu', 'mangan', 'haneman', 'local-paarenchan', 'honba-8', 'dora-flamejante', 'mcr-fan-8', 'mcr-fan-16', 'mcr-fan-24']) {
    assert.ok(ids(perfil).includes(id), id)
  }
  for (const id of ['baiman', 'mcr-fan-32', 'primeira-vitoria']) assert.ok(!ids(perfil).includes(id), id)
})

teste('mãos minhas: o resumo da mão do Riichi tira Yaku, Yaku locais, patamar e honba', () => {
  const resultado = {
    yaku: [
      ['Riichi', 1, false],
      ['Tsubame gaeshi', 1, false],
      ['Dora', 2, false],
    ],
    han: 5,
    fu: 30,
    yakuman: 0,
  } as unknown as ResultadoMao
  const resumo = resumirMaoRiichi({ honba: 3 } as Mao, resultado)
  assert.deepEqual(resumo, { yakus: ['riichi'], locais: ['tsubameGaeshi'], patamar: 'mangan', honba: 3, flamejante: false })
})

teste('Dora flamejante: só com a regra, o Aka dora, o indicador 5 vermelho e a dora na mão', () => {
  const mao = { pedras: ['6p', '6p', '6p'], melds: [], dora: ['0p'], uradora: [], riichi: null } as unknown as Mao
  const regras = { ...configuracaoPadrao, akadora: true, doraFlamejante: true, eclipse: false }
  assert.equal(usouDoraFlamejante(mao, regras), true)
  assert.equal(usouDoraFlamejante(mao, { ...regras, doraFlamejante: false }), false)
  assert.equal(usouDoraFlamejante(mao, { ...regras, akadora: false }), false)
  assert.equal(usouDoraFlamejante({ ...mao, dora: ['5p'] } as Mao, regras), false)
  assert.equal(usouDoraFlamejante({ ...mao, pedras: ['7p', '7p', '7p'] } as unknown as Mao, regras), false)
})

teste('partidas: vencer com 8 honba dá Oito honba, com 7 não', () => {
  const comHonba = (honba: number) => ({ ...evento({ tipo: 'ron', vencedor: 0 }), rodada: { vento: 'leste', numero: 1, honba } })
  const sete = historicoDasPartidas([partidaTeste({ id: 'p1', data: '2026-11-01T10:00:00Z', eventos: [comHonba(7)] })], 'eu')
  assert.ok(!ids(desbloquearConquistas(perfilNovo(), situacao([]), AGORA, sete)).includes('honba-8'))
  const oito = historicoDasPartidas([partidaTeste({ id: 'p1', data: '2026-11-01T10:00:00Z', eventos: [comHonba(8)] })], 'eu')
  assert.ok(ids(desbloquearConquistas(perfilNovo(), situacao([]), AGORA, oito)).includes('honba-8'))
})

teste('MCR: o maior fan vencido pelo "eu" no placar conta, o dos outros não', () => {
  const placar = {
    ...placarMcr('m1', '2026-11-04T10:00:00Z'),
    maos: [
      { tipo: 'vitoria', vencedor: 1, forma: 'ron', descartador: 0, fan: 88 },
      { tipo: 'vitoria', vencedor: 0, forma: 'tsumo', fan: 32 },
      { tipo: 'empate' },
    ],
  } as unknown as PlacarMcr
  const historico = historicoDasPartidas([], 'eu', [placar])
  assert.equal(historico[0].partidas.maiorFanMcr, 32)
})

teste('Platina: dos Yaku locais, pede só um', () => {
  assert.ok(CONQUISTAS_DA_PLATINA.every(({ grupo }) => grupo !== 'yakuLocal'))
  const semLocais = CONQUISTAS_DA_PLATINA.map(({ id }) => ({ id, data: AGORA.toISOString() }))
  const semNenhum = desbloquearConquistas({ ...perfilNovo(), conquistas: semLocais }, situacao([]), DEPOIS)
  assert.ok(!ids(semNenhum).includes(ID_PLATINA))
  const comUm = [...semLocais, { id: 'local-kanburi', data: AGORA.toISOString() }]
  const perfil = desbloquearConquistas({ ...perfilNovo(), conquistas: comUm }, situacao([]), DEPOIS)
  assert.equal(perfil.conquistas.at(-1)?.id, ID_PLATINA)
})

teste('mãos minhas: marcar avisa, marcar de novo não conta duas vezes, desmarcar tira a mão e deixa a conquista', () => {
  armazenamento({ [CHAVE_PERFIL]: JSON.stringify(perfilNovo()) })
  const avisos: string[][] = []
  const parar = assinarConquistasNovas((novas) => avisos.push(novas))
  const mao = maoMinha('x', '2026-12-03T12:00:00Z', { modo: 'mcr', fan: 8 })
  definirMaoMinha(mao, true)
  definirMaoMinha(mao, true)
  parar()
  assert.deepEqual(avisos, [['mcr-fan-8']])
  assert.equal(lerPerfil()!.maosMinhas?.length, 1)
  assert.equal(maoEstaMarcada('x'), true)
  definirMaoMinha(mao, false)
  assert.equal(maoEstaMarcada('x'), false)
  assert.equal(lerPerfil()!.maosMinhas, undefined)
  assert.ok(ids(lerPerfil()!).includes('mcr-fan-8'))
})

teste('mãos minhas: o perfil salvo limpa as mãos estranhas', () => {
  const salvo = {
    ...perfilNovo(),
    maosMinhas: [maoMinha('a', '2026-11-01T10:00:00Z', { honba: 2 }), { id: 1 }, { id: 'b', data: 'x', modo: 'outro' }, null],
  }
  assert.deepEqual(interpretarPerfil(salvo)?.maosMinhas, [maoMinha('a', '2026-11-01T10:00:00Z', { honba: 2 })])
  assert.equal('maosMinhas' in interpretarPerfil(perfilNovo())!, false)
})

teste('como costuma vencer: Yaku e patamares das mãos montadas nas partidas e em De quem é a mão', () => {
  const partidas = [
    partidaTeste({
      id: 'p1',
      data: '2026-11-01T10:00:00Z',
      eventos: [
        evento({ tipo: 'ron', vencedor: 0, han: 2, yaku: ['Tanyao', 'Riichi'] }),
        evento({ tipo: 'tsumo', vencedor: 0, han: 6, yaku: ['Tanyao', 'Honitsu'] }),
        evento({ tipo: 'ron', vencedor: 1, han: 1, yaku: ['Pinfu'] }),
        evento({ tipo: 'ron', vencedor: 0, han: 1 }),
      ],
    }),
    partidaTeste({ id: 'p2', data: '2026-11-02T10:00:00Z', status: 'em_andamento', eventos: [evento({ tipo: 'ron', vencedor: 0, yaku: ['Chinitsu'] })] }),
  ]
  const numeros = yakuDoJogador(partidas, 'eu', [
    maoMinha('a', '2026-11-03T10:00:00Z', { yakus: ['tanyao'], patamar: 'mangan' }),
    maoMinha('b', '2026-11-03T10:00:00Z', { modo: 'mcr', fan: 8 }),
  ])
  assert.ok(numeros)
  assert.equal(numeros.maos, 3)
  assert.deepEqual(numeros.frequentes[0], { yaku: 'tanyao', vezes: 3 })
  assert.equal(numeros.manganOuMais, 2)
  assert.equal(numeros.hanemanOuMais, 1)
  assert.equal(numeros.yakuman, 0)
  assert.equal(yakuDoJogador(partidas, 'ninguem', []), null)
})

console.log(`Conquistas e progresso: ${testes} testes ok.`)
