/**
 * Testes do perfil do jogador: leitura do salvo, cópia de um perfil que não dá
 * para ler (nunca apagado sem cópia), o nome e os perfis fantasma (as mãos dos
 * outros jogadores na calculadora).
 *
 * Uso: npm run test:perfil
 */
import assert from 'node:assert/strict'
import { AVATARES, avatarDoId, GRUPOS_AVATAR } from '../src/dominios/perfil/logica/avatares'
import { maoDaCalculadora, resultadoDaBatida } from '../src/dominios/centro-treinamento/logica/batida'
import type { Batida } from '../src/dominios/centro-treinamento/logica/tipos'
import {
  apagarMaoSalva,
  guardarMaoSalva,
  LIMITE_MAOS_SALVAS,
  lerMaoSalva,
  maoSalvaDoResultado,
  maosDaMaisNova,
  pedrasDaNotacao,
  type MaoSalva,
} from '../src/dominios/perfil/logica/maosSalvas'
import { montarProgresso, validarProgresso } from '../src/dominios/perfil/logica/progresso'
import { eventosDaMaoSalva, seuJogo, XP_MAO_SALVA } from '../src/dominios/perfil/logica/seuJogo'
import { aplicarEventoXp, dataLocal, FONTES_XP } from '../src/dominios/gamificacao/logica/xp'
import { apagarMaoDoPerfil, salvarMaoNoPerfil } from '../src/dominios/perfil/persistencia/maosSalvasLocal'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import CartaTaro from '../src/dominios/perfil/interface/CartaTaro'
import DesenhoAvatar from '../src/dominios/perfil/interface/DesenhoAvatar'
import {
  criarPerfil,
  inicialDoNome,
  interpretarPerfil,
  limparNome,
  mesmaIdentidade,
  type MaoMinha,
} from '../src/dominios/perfil/logica/perfil'
import {
  comDonoRecente,
  guardarMaoFantasma,
  interpretarPerfisFantasma,
  LIMITE_MAOS_FANTASMA,
  tirarMaoFantasma,
} from '../src/dominios/perfil/logica/perfisFantasma'
import {
  CHAVE_COPIA_PERFIL,
  CHAVE_PERFIL,
  CHAVE_PERFIL_ANTES_DE_UNIR,
  definirNome,
  garantirPerfil,
  lerPerfil,
  marcarNomePerguntado,
  reiniciarMemoriaPerfil,
  salvarAvatar,
  salvarIdentidade,
  unirAoJogador,
} from '../src/dominios/perfil/persistencia/perfilLocal'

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

/** Um localStorage em memória, novo a cada teste. */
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

teste('perfil novo começa com 0 XP e listas vazias', () => {
  const perfil = criarPerfil('  Ana  ', AGORA)
  assert.deepEqual(perfil, {
    versao: 1,
    nome: 'Ana',
    nomePerguntado: true,
    criadoEm: AGORA.toISOString(),
    xp: 0,
    eventosXp: [],
    conquistas: [],
    maosSalvas: [],
  })
})

teste('nome: espaços juntados e no máximo 24 letras', () => {
  assert.equal(limparNome('  Mão   de  ferro '), 'Mão de ferro')
  assert.equal(limparNome('x'.repeat(40)).length, 24)
  assert.equal(inicialDoNome('ana'), 'A')
  assert.equal(inicialDoNome(''), '?')
})

teste('perfil salvo é lido e campos estranhos são descartados', () => {
  const perfil = interpretarPerfil({
    versao: 1,
    nome: 'Rin',
    criadoEm: AGORA.toISOString(),
    xp: 120,
    eventosXp: ['a', 3, 'b'],
    conquistas: [{ id: 'x', data: '2026-01-01' }, { id: 1 }],
  })
  assert.equal(perfil?.xp, 120)
  assert.deepEqual(perfil?.eventosXp, ['a', 'b'])
  assert.equal(perfil?.conquistas.length, 1)
  assert.deepEqual(perfil?.maosSalvas, [])
})

teste('versão desconhecida não é lida como perfil', () => {
  assert.equal(interpretarPerfil({ versao: 2, nome: 'Rin', criadoEm: 'x' }), null)
  assert.equal(interpretarPerfil('texto'), null)
})

teste('abertura do app: cria o perfil sem nome e sem perguntar', () => {
  const dados = armazenamento()
  assert.equal(lerPerfil(), null)
  garantirPerfil()
  const salvo = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(salvo.nome, '')
  assert.equal(salvo.nomePerguntado, false)
  garantirPerfil()
  assert.equal(JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null').criadoEm, salvo.criadoEm, 'não recria')
})

teste('pular o nome no Perfil deixa o nome padrão e a pergunta não volta', () => {
  const dados = armazenamento()
  garantirPerfil()
  definirNome('')
  const salvo = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(salvo.nome, '')
  assert.equal(salvo.nomePerguntado, true)
})

teste('perfil salvo sem o campo da pergunta: com nome já respondeu, sem nome ainda não', () => {
  const salvo = { versao: 1, criadoEm: AGORA.toISOString() }
  assert.equal(interpretarPerfil({ ...salvo, nome: 'Rin' })?.nomePerguntado, true)
  assert.equal(interpretarPerfil({ ...salvo, nome: '' })?.nomePerguntado, false)
})

teste('trocar o nome mantém o resto do perfil', () => {
  const antes = { ...criarPerfil('Ana', AGORA), xp: 300, eventosXp: ['tutorial-modulo:pedras'] }
  const dados = armazenamento({ [CHAVE_PERFIL]: JSON.stringify(antes) })
  definirNome('Bia')
  const depois = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(depois.nome, 'Bia')
  assert.equal(depois.xp, 300)
  assert.deepEqual(depois.eventosXp, ['tutorial-modulo:pedras'])
  assert.equal(depois.criadoEm, AGORA.toISOString())
})

teste('perfil salvo que não dá para ler ganha cópia antes de ser trocado', () => {
  const estranho = JSON.stringify({ versao: 9, nome: 'Velho' })
  const dados = armazenamento({ [CHAVE_PERFIL]: estranho })
  assert.equal(lerPerfil(), null)
  assert.equal(dados.get(CHAVE_COPIA_PERFIL), estranho)
  definirNome('Novo')
  assert.equal(dados.get(CHAVE_COPIA_PERFIL), estranho)
})

teste('outras chaves do app não são tocadas', () => {
  const progresso = JSON.stringify({ pagina: 'mesa', concluidos: ['pedras'], versao: 2 })
  const dados = armazenamento({ 'riichi-manager-aprender-a-jogar': progresso })
  definirNome('Ana')
  assert.equal(dados.get('riichi-manager-aprender-a-jogar'), progresso)
})

teste('apelido, clube e contas: salvos limpos, e o vazio sai do perfil', () => {
  const antes = { ...criarPerfil('Ana', AGORA), xp: 120 }
  const dados = armazenamento({ [CHAVE_PERFIL]: JSON.stringify(antes) })
  salvarIdentidade({
    nome: ' Ana  Lima ',
    apelido: ' Aninha ',
    clube: 'Clube  do Leste',
    contas: { tenhou: { nick: ' ana ', id: '' }, 'mahjong-soul': { nick: '', id: '' } },
  })
  let depois = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(depois.nome, 'Ana Lima')
  assert.equal(depois.apelido, 'Aninha')
  assert.equal(depois.clube, 'Clube do Leste')
  assert.deepEqual(depois.contas, { tenhou: { nick: 'ana' } })
  assert.equal(depois.xp, 120)

  salvarIdentidade({ nome: 'Ana', apelido: '', clube: '', contas: {} })
  depois = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal('apelido' in depois, false)
  assert.equal('clube' in depois, false)
  assert.equal('contas' in depois, false)
})

teste('pular o primeiro acesso não muda o nome e a pergunta não volta', () => {
  const dados = armazenamento()
  garantirPerfil()
  unirAoJogador({ nome: 'Juliana Yamamoto', apelido: 'Ju' })
  marcarNomePerguntado()
  const salvo = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(salvo.nome, 'Juliana Yamamoto')
  assert.equal(salvo.nomePerguntado, true)
})

teste('unir ao jogador: o Perfil fica com os dados dele e o antigo ganha uma cópia', () => {
  const antes = { ...criarPerfil('Lamar', AGORA), xp: 450, avatar: 'dados', conquistas: [{ id: 'primeiro-passo', data: AGORA.toISOString() }] }
  const texto = JSON.stringify(antes)
  const dados = armazenamento({ [CHAVE_PERFIL]: texto })
  const jogador = { nome: 'Juliana Yamamoto', apelido: 'Ju', clube: 'Clube do Leste', contas: { tenhou: { nick: 'ju' } } }
  unirAoJogador(jogador)
  const depois = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(depois.nome, 'Juliana Yamamoto')
  assert.equal(depois.apelido, 'Ju')
  assert.equal(depois.clube, 'Clube do Leste')
  assert.deepEqual(depois.contas, { tenhou: { nick: 'ju' } })
  assert.equal(depois.xp, 450, 'o XP fica')
  assert.equal(depois.avatar, 'dados', 'a foto fica')
  assert.deepEqual(depois.conquistas, antes.conquistas, 'as conquistas ficam')
  assert.equal(dados.get(CHAVE_PERFIL_ANTES_DE_UNIR), texto, 'cópia do Perfil como estava')
  assert.equal(mesmaIdentidade(depois, jogador), true)

  // Trocar de jogador depois não apaga a primeira cópia.
  unirAoJogador({ nome: 'Outra' })
  assert.equal(dados.get(CHAVE_PERFIL_ANTES_DE_UNIR), texto)
  assert.equal(JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null').nome, 'Outra')
})

teste('unir ao jogador com os mesmos dados não grava nem faz cópia', () => {
  const antes = { ...criarPerfil('Ana', AGORA), apelido: 'Aninha' }
  const texto = JSON.stringify(antes)
  const dados = armazenamento({ [CHAVE_PERFIL]: texto })
  unirAoJogador({ nome: ' Ana ', apelido: 'Aninha', clube: '' })
  assert.equal(dados.get(CHAVE_PERFIL), texto)
  assert.equal(dados.has(CHAVE_PERFIL_ANTES_DE_UNIR), false)
})

teste('perfil antigo, sem os campos novos, continua igual', () => {
  const antigo = criarPerfil('Ana', AGORA)
  assert.deepEqual(interpretarPerfil(JSON.parse(JSON.stringify(antigo))), antigo)
})

teste('contas estranhas no arquivo são descartadas', () => {
  const lido = interpretarPerfil({
    ...criarPerfil('Ana', AGORA),
    contas: { tenhou: { nick: 3, id: 'ID123' }, outroSite: { nick: 'x' }, 'riichi-city': 'texto' },
  })
  assert.deepEqual(lido?.contas, { tenhou: { id: 'ID123' } })
})

teste('foto: escolher, trocar e voltar para a inicial', () => {
  const dados = armazenamento({ [CHAVE_PERFIL]: JSON.stringify(criarPerfil('Ana', AGORA)) })
  salvarAvatar('tigre')
  assert.equal(JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null').avatar, 'tigre')
  salvarAvatar(null)
  assert.equal('avatar' in JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null'), false)
})

teste('fotos: ids únicos, grupo conhecido e desenho para cada uma', () => {
  assert.equal(new Set(AVATARES.map(({ id }) => id)).size, AVATARES.length)
  assert.equal(AVATARES.filter(({ grupo }) => grupo === 'zodiaco').length, 12)
  assert.equal(AVATARES.filter(({ grupo }) => grupo === 'taro').length, 22)
  for (const avatar of AVATARES) {
    assert.ok(GRUPOS_AVATAR.includes(avatar.grupo), avatar.id)
    if (avatar.desenho.tipo === 'desenho') {
      assert.match(renderToStaticMarkup(createElement(DesenhoAvatar, { id: avatar.id })), /^<svg/, avatar.id)
    }
    if (avatar.desenho.tipo === 'carta') {
      const carta = renderToStaticMarkup(createElement(CartaTaro, { id: avatar.id, numeral: avatar.desenho.numeral }))
      assert.ok(carta.includes(`>${avatar.desenho.numeral}</text>`), avatar.id)
    }
  }
  assert.equal(avatarDoId('nao-existe'), undefined)
  assert.equal(avatarDoId('palitos')?.id, 'palito', 'os palitos de pontos saíram: fica o palito de riichi')
})

teste('fotos: todas as pedras, e as fotos salvas antes continuam valendo', () => {
  assert.equal(AVATARES.filter(({ desenho }) => desenho.tipo === 'pedra').length, 37)
  for (const id of ['chun', 'hatsu', 'haku', 'ton', 'pin1', 'sou1', 'cmc', 'flamengo', 'louco']) {
    assert.ok(avatarDoId(id), id)
  }
  assert.deepEqual(
    AVATARES.filter(({ grupo }) => grupo === 'fe').map(({ id }) => id),
    ['cruz', 'biblia', 'terco'],
  )
})

teste('fotos: dados no 6 e 1, causas novas e zodíaco no medalhão vermelho', () => {
  const dados = renderToStaticMarkup(createElement(DesenhoAvatar, { id: 'dados' }))
  assert.equal(dados.match(/<circle/g)?.length, 7, '6 pontos num dado e 1 no outro')
  assert.deepEqual(
    AVATARES.filter(({ grupo }) => grupo === 'causas').map(({ id }) => id),
    ['lgbt', 'autismo', 'pcd', 'vidasNegras', 'girlPower'],
  )
  for (const avatar of AVATARES.filter(({ grupo }) => grupo === 'zodiaco')) {
    assert.deepEqual(avatar.desenho, { tipo: 'desenho', cheio: true }, avatar.id)
    assert.ok(renderToStaticMarkup(createElement(DesenhoAvatar, { id: avatar.id })).includes('#b3121b'), avatar.id)
  }
})

const maoDe = (id: string): MaoMinha => ({ id, data: '2026-12-03T10:00:00.000Z', modo: 'riichi', yakus: ['riichi'] })

teste('perfil fantasma: guarda as mãos do jogador, sem repetir, até 100', () => {
  let perfis = guardarMaoFantasma({}, 'ana', maoDe('m1'))
  perfis = guardarMaoFantasma(perfis, 'ana', maoDe('m1'))
  assert.equal(perfis.ana.length, 1, 'a mesma mão não entra duas vezes')
  for (let numero = 2; numero <= LIMITE_MAOS_FANTASMA + 5; numero++) perfis = guardarMaoFantasma(perfis, 'ana', maoDe(`m${numero}`))
  assert.equal(perfis.ana.length, LIMITE_MAOS_FANTASMA)
  assert.equal(perfis.ana[0].id, 'm6', 'sai a mais antiga')
  assert.equal(guardarMaoFantasma(perfis, 'bia', maoDe('b1')).ana.length, LIMITE_MAOS_FANTASMA, 'cada jogador tem as suas')
})

teste('perfil fantasma: trocar a dona tira a mão e jogador sem mão some', () => {
  const perfis = guardarMaoFantasma({}, 'ana', maoDe('m1'))
  assert.deepEqual(tirarMaoFantasma(perfis, 'ana', 'm1'), {})
  assert.equal(tirarMaoFantasma(perfis, 'ana', 'outra'), perfis)
  assert.equal(tirarMaoFantasma(perfis, 'bia', 'm1'), perfis)
})

teste('perfil fantasma: lê o salvo e descarta o que não é mão', () => {
  assert.deepEqual(interpretarPerfisFantasma(null), {})
  assert.deepEqual(interpretarPerfisFantasma([1, 2]), {})
  const lido = interpretarPerfisFantasma({ ana: [maoDe('m1'), { id: 'x' }, 3], bia: 'nada', caio: [] })
  assert.deepEqual(Object.keys(lido), ['ana'])
  assert.deepEqual(lido.ana, [maoDe('m1')])
})

teste('donos recentes: o último escolhido primeiro, sem repetir, até 4', () => {
  let recentes: string[] = []
  for (const id of ['a', 'b', 'c', 'd', 'e', 'b']) recentes = comDonoRecente(recentes, id)
  assert.deepEqual(recentes, ['b', 'e', 'd', 'c'])
})

// ─── Mãos salvas (passo 26) ──────────────────────────────────────────────────

function batidaDeTeste(mao: string, pedraVencedora: string, extra: Partial<Batida> = {}): Batida {
  return {
    mao,
    pedraVencedora,
    vitoria: 'ron',
    ventoRodada: '1z',
    ventoAssento: '2z',
    riichi: true,
    indicadorDora: '1z',
    indicadorUra: null,
    honba: 0,
    ...extra,
  }
}

function salvaDe(batida: Batida, tipo: 'real' | 'estudo' = 'real', id = 'm1') {
  const mao = maoDaCalculadora(batida)
  return maoSalvaDoResultado(mao, resultadoDaBatida(batida), { tipo, nota: '  mesa   do clube ' }, AGORA, id)
}

teste('mão salva: guarda o resultado da calculadora, com as doras fora dos Yaku', () => {
  const salva = salvaDe(batidaDeTeste('234m456789p345s55p', '4m', { vitoria: 'tsumo', indicadorDora: '4p' }))
  assert.equal(salva.pedras, '23m45678955p345s')
  assert.equal(salva.pedraVencedora, '4m')
  assert.equal(salva.vitoria, 'tsumo')
  assert.equal(salva.ventoRodada, '1z')
  assert.equal(salva.ventoAssento, '2z')
  assert.equal(salva.riichi, true)
  assert.equal(salva.dora, 3)
  assert.equal(salva.espera, 'ryanmen')
  assert.equal(salva.nota, 'mesa do clube')
  assert.equal(salva.data, AGORA.toISOString())
  assert.ok(salva.yaku.length > 0)
  assert.ok(salva.yaku.every(({ nome }) => !['Dora', 'Uradora', 'Akadora'].includes(nome)))
  assert.ok(salva.pontos > 0)
})

teste('mão salva: a espera vem da conta de fu (kanchan) ou da pedra (tanki no Chiitoitsu)', () => {
  assert.equal(salvaDe(batidaDeTeste('123m456789p345s55p', '2m')).espera, 'kanchan')
  assert.equal(salvaDe(batidaDeTeste('1133m5577p2299s11z', '1z')).espera, 'tanki')
})

teste('mão salva: patamar pelo han e fu', () => {
  const salva = salvaDe(batidaDeTeste('234m456789p345s55p', '4m', { indicadorDora: '4p', indicadorUra: '4p' }))
  assert.ok(salva.han >= 8 && salva.han < 11)
  assert.equal(salva.limite, 'baiman')
})

teste('mãos salvas: no máximo 50, saindo a mais antiga, e apagar tira só a escolhida', () => {
  const base = salvaDe(batidaDeTeste('234m456789p345s55p', '4m'))
  let maos: MaoSalva[] = []
  for (let i = 1; i <= LIMITE_MAOS_SALVAS + 2; i++) maos = guardarMaoSalva(maos, { ...base, id: `m${i}` })
  assert.equal(maos.length, LIMITE_MAOS_SALVAS)
  assert.equal(maos[0].id, 'm3')
  assert.equal(maosDaMaisNova(maos)[0].id, `m${LIMITE_MAOS_SALVAS + 2}`)
  assert.equal(apagarMaoSalva(maos, 'm10').length, LIMITE_MAOS_SALVAS - 1)
})

teste('mãos salvas: o perfil lê as válidas, descarta o resto e mantém tudo no arquivo de progresso', () => {
  const salva = salvaDe(batidaDeTeste('234m456789p345s55p', '4m'), 'estudo')
  const perfil = { ...criarPerfil('Ana', AGORA), maosSalvas: [salva] }
  const lido = interpretarPerfil({ ...perfil, maosSalvas: [salva, { id: 'x' }, 3, { ...salva, tipo: 'outro' }] })
  assert.deepEqual(lido?.maosSalvas, [salva])
  const arquivo = montarProgresso(perfil, null, '8.10.0', AGORA)
  const validado = validarProgresso(JSON.stringify(arquivo))
  assert.ok(validado.ok)
  if (validado.ok) assert.deepEqual(validado.progresso.perfil.maosSalvas, [salva])
  assert.deepEqual(lerMaoSalva({ ...salva, melds: [{ tipo: 'pon', pedras: '555z' }, { tipo: 'x' }] })[0].melds, [
    { tipo: 'pon', pedras: '555z' },
  ])
})

teste('mãos salvas: notação em pedras', () => {
  assert.deepEqual(pedrasDaNotacao('230m55z'), ['2m', '3m', '0m', '5z', '5z'])
})

teste('mãos salvas: salvar e apagar no aparelho', () => {
  armazenamento()
  const salva = salvaDe(batidaDeTeste('234m456789p345s55p', '4m'))
  salvarMaoNoPerfil(salva)
  assert.deepEqual(lerPerfil()?.maosSalvas, [salva])
  apagarMaoDoPerfil(salva.id)
  assert.deepEqual(lerPerfil()?.maosSalvas, [])
})

// ─── Seu jogo e XP das mãos salvas (passo 27) ────────────────────────────────

function maoDeTeste(id: string, extra: Partial<MaoSalva> = {}): MaoSalva {
  return {
    ...salvaDe(batidaDeTeste('234m456789p345s55p', '4m')),
    id,
    yaku: [{ nome: 'Riichi', han: 1 }],
    ...extra,
  }
}

teste('seu jogo: só as mãos de partida real contam', () => {
  assert.equal(seuJogo([maoDeTeste('e', { tipo: 'estudo' })]), null)
  const jogo = seuJogo([
    maoDeTeste('a', { vitoria: 'tsumo', riichi: true, han: 2, pontos: 2000, dora: 1, espera: 'ryanmen' }),
    maoDeTeste('b', {
      vitoria: 'ron',
      riichi: false,
      han: 6,
      pontos: 12000,
      limite: 'haneman',
      melds: [{ tipo: 'pon', pedras: '555z' }],
      yaku: [
        { nome: 'Yakuhai: Haku', han: 1 },
        { nome: 'Honitsu', han: 2 },
      ],
      espera: 'kanchan',
    }),
    maoDeTeste('c', { pontos: 32000, han: 0, limite: 'yakuman', yaku: [{ nome: 'Kokushi Musou', han: 1, yakuman: true }], espera: 'tanki' }),
    maoDeTeste('d', { tipo: 'estudo', pontos: 99000 }),
  ])
  assert.ok(jogo)
  assert.equal(jogo.maos, 3)
  assert.equal(jogo.hanMedio, 4)
  assert.equal(jogo.manganOuMais, 2)
  assert.equal(jogo.hanemanOuMais, 2)
  assert.equal(jogo.yakuman, 1)
  assert.equal(jogo.maior.id, 'c')
  assert.equal(jogo.maisRaro, 'Kokushi Musou')
  assert.equal(jogo.frequentes[0].nome, 'Riichi')
  assert.equal(jogo.esperas.ryanmen, 1)
  assert.equal(jogo.esperas.kanchan, 1)
  assert.equal(jogo.esperas.tanki, 1)
  assert.equal(jogo.fechadas, 2 / 3)
  assert.equal(Math.round(jogo.pontosMedios), Math.round((2000 + 12000 + 32000) / 3))
})

teste('xp das mãos salvas: salvar, patamar, Yaku novo e ryanmen, só na partida real', () => {
  assert.deepEqual(eventosDaMaoSalva(maoDeTeste('e', { tipo: 'estudo' })), [])
  const eventos = eventosDaMaoSalva(maoDeTeste('a', { limite: 'mangan', espera: 'ryanmen' }))
  assert.deepEqual(
    eventos.map(({ xp }) => xp),
    [XP_MAO_SALVA.salva, XP_MAO_SALVA.mangan, XP_MAO_SALVA.yakuNovo, XP_MAO_SALVA.ryanmen],
  )
  assert.ok(eventos.every(({ fonte }) => fonte === FONTES_XP.maoSalva))
})

teste('xp das mãos salvas: a mesma mão no mesmo dia não paga de novo, e o dia tem até 100', () => {
  const hoje = dataLocal(AGORA)
  let perfil = criarPerfil('Ana', AGORA)
  const aplicar = (mao: MaoSalva) => {
    for (const evento of eventosDaMaoSalva(mao)) perfil = aplicarEventoXp(perfil, evento, hoje).perfil
  }
  aplicar(maoDeTeste('a'))
  assert.equal(perfil.xp, XP_MAO_SALVA.salva + XP_MAO_SALVA.yakuNovo + XP_MAO_SALVA.ryanmen)
  aplicar(maoDeTeste('outro-id'))
  assert.equal(perfil.xp, XP_MAO_SALVA.salva + XP_MAO_SALVA.yakuNovo + XP_MAO_SALVA.ryanmen)
  aplicar(maoDeTeste('b', { pedras: '11m', limite: 'yakuman', yaku: [{ nome: 'Daisangen', han: 1, yakuman: true }] }))
  assert.equal(perfil.xp, 100)
})

console.log(`Perfil: ${testes} testes ok.`)
