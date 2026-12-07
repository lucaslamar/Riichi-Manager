/**
 * Testes do Simulador de eficiência: a cor de cada descarte (🟩🟨🟥), o muro
 * pela semente, as pedras úteis contando as visíveis (mão, descartes e
 * indicador), a leitura da mão em MPSZ, o fim da mão (tenpai, tsumo, 18 jogadas),
 * o resumo, o XP, o código da mão e os números do Perfil.
 *
 * Uso: npm run test:simulador
 */
import assert from 'node:assert/strict'
import { parseMao } from '../src/compartilhado/mahjong/notacao'
import { indicePedra } from '../src/dominios/analisador-descarte/logica/pedras'
import {
  batidaDoTsumo,
  comecarJogo,
  COMPRAS_PARTIDA_REAL,
  corDoDescarte,
  descartar,
  maoCompleta,
  melhoresDescartes,
  opcoesDoTurno,
} from '../src/dominios/centro-treinamento/simulador/logica/jogo'
import {
  CONTEXTO_SORTEADO,
  lerMaoDigitada,
  montarMesa,
  type Mesa,
} from '../src/dominios/centro-treinamento/simulador/logica/muralha'
import { resultadoDaBatida } from '../src/dominios/centro-treinamento/logica/batida'
import { codigoDaPartida, lerCodigo } from '../src/dominios/centro-treinamento/simulador/logica/codigo'
import {
  perdidasNaJogada,
  quadradosDoResumo,
  respostaCertaDoShanten,
  resumoDaMao,
  xpDoDescarte,
} from '../src/dominios/centro-treinamento/simulador/logica/resumo'
import {
  ESTATISTICAS_VAZIAS,
  somarMao,
  somarShanten,
} from '../src/dominios/centro-treinamento/simulador/persistencia/simuladorLocal'

const indices = (mpsz: string) => parseMao(mpsz).map(indicePedra)
let passou = 0
function teste(nome: string, corpo: () => void) {
  corpo()
  passou++
  console.log(`ok - ${nome}`)
}

teste('cor do descarte: 699m444577p45666s tem o 6m como melhor, empate é verde, recuo é vermelho', () => {
  const opcoes = opcoesDoTurno(indices('699m444577p45666s'), [], indicePedra('1z'))
  assert.deepEqual(melhoresDescartes(opcoes), ['6m'])
  const porPedra = (pedra: string) => opcoes.find((opcao) => opcao.pedra === pedra)!
  assert.equal(corDoDescarte(opcoes, porPedra('6m')), 'verde')
  const recuo = opcoes.find((opcao) => opcao.shanten > opcoes[0].shanten)!
  assert.equal(corDoDescarte(opcoes, recuo), 'vermelho')
  const amarela = opcoes.find((opcao) => opcao.shanten === opcoes[0].shanten && opcao.total < opcoes[0].total)
  if (amarela) assert.equal(corDoDescarte(opcoes, amarela), 'amarelo')
  // Duas pedras iguais no topo: as duas são verdes.
  const empate = opcoesDoTurno(indices('123m456p789s1123z'), [], indicePedra('7z'))
  assert.deepEqual(melhoresDescartes(empate), ['2z', '3z'])
})

teste('pedras úteis contam as visíveis: mão, próprios descartes e indicador', () => {
  const mao = indices('123m456p789s1122z')
  const sem = opcoesDoTurno([...mao, indicePedra('9m')], [], indicePedra('7z'))
  const descarte9m = sem.find((opcao) => opcao.pedra === '9m')!
  assert.equal(descarte9m.shanten, 0)
  // Shanpon 1z e 2z: 2 + 2 restantes.
  assert.equal(descarte9m.total, 4)
  const comIndicador = opcoesDoTurno([...mao, indicePedra('9m')], [], indicePedra('1z'))
  assert.equal(comIndicador.find((opcao) => opcao.pedra === '9m')!.total, 3)
  const comDescarte = opcoesDoTurno([...mao, indicePedra('9m')], [indicePedra('2z')], indicePedra('1z'))
  assert.equal(comDescarte.find((opcao) => opcao.pedra === '9m')!.total, 2)
})

teste('muro pela semente: mesma semente, mesmas compras, e 136 pedras no total', () => {
  const primeira = montarMesa('abc12345', null, CONTEXTO_SORTEADO)!
  const segunda = montarMesa('abc12345', null, CONTEXTO_SORTEADO)!
  assert.deepEqual(primeira, segunda)
  assert.notDeepEqual(montarMesa('outra', null, CONTEXTO_SORTEADO)!.muralha, primeira.muralha)
  assert.equal(primeira.mao.length, 13)
  assert.equal(primeira.muralha.length, 136 - 13 - 14)
  const dada = indices('124458m268p488s44z')
  const mesa = montarMesa('abc12345', dada, { ventoRodada: '2z', ventoAssento: '4z', indicador: '3m' })!
  assert.deepEqual(mesa.mao, [...dada].sort((a, b) => a - b))
  assert.equal(mesa.indicador, indicePedra('3m'))
  assert.equal(mesa.ventoRodada, '2z')
  const contagem = new Array(34).fill(0)
  for (const pedra of [...mesa.mao, ...mesa.muralha, mesa.indicador]) contagem[pedra]++
  assert.ok(contagem.every((quantas) => quantas <= 4))
  // Indicador sem cópias sobrando: não monta.
  assert.equal(montarMesa('x', indices('1111m234p567s999s'), { ...CONTEXTO_SORTEADO, indicador: '1m' }), null)
})

teste('mão digitada: 13 ou 14 pedras, no máximo 4 de cada, aka vira 5', () => {
  assert.deepEqual(lerMaoDigitada('124458m268p488s44z'), { pedras: indices('124458m268p488s44z') })
  assert.ok('pedras' in lerMaoDigitada('123m 406p 789s 1122z 5z'))
  assert.deepEqual(lerMaoDigitada('123m'), { erro: 'quantidade', n: 3 })
  assert.deepEqual(lerMaoDigitada('11111m234p567s99s'), { erro: 'copias', pedra: '1m' })
  assert.deepEqual(lerMaoDigitada('123x'), { erro: 'formato' })
  assert.deepEqual(lerMaoDigitada('123m456p789s1188z'), { erro: 'formato' })
})

const mesaFixa = (mao: string, muralha: string, indicador = '1z'): Mesa => ({
  mao: indices(mao),
  muralha: indices(muralha),
  indicador: indicePedra(indicador),
  ventoRodada: '1z',
  ventoAssento: '2z',
})

teste('jogo: compra a 14ª, tenpai acaba o "Até tenpai", tsumo acaba a mão', () => {
  const mesa = mesaFixa('123m456p789s1112z', '9p2z')
  const inicio = comecarJogo(mesa)
  assert.equal(inicio.compra, indicePedra('9p'))
  assert.equal(maoCompleta(inicio).length, 14)
  const ateTenpai = descartar(inicio, mesa, 'tenpai', indicePedra('9p'))
  assert.equal(ateTenpai.fim, 'tenpai')
  assert.equal(ateTenpai.jogadas[0].espera?.forma, 'tanki')
  const real = descartar(inicio, mesa, 'real', indicePedra('9p'))
  assert.equal(real.fim, 'tsumo')
  const batida = batidaDoTsumo(real, mesa)!
  assert.equal(batida.pedraVencedora, '2z')
  assert.equal(resultadoDaBatida(batida).agari, 'tsumo')
})

teste('jogo: furiten avisa as esperas da melhor linha em tenpai que já estão nos descartes', () => {
  const mesa = mesaFixa('239m456p789s11155z', '9p')
  const comDescarte = { ...comecarJogo(mesa), descartes: [indicePedra('1m')] }
  const jogada = descartar(comDescarte, mesa, 'real', indicePedra('9m')).jogadas[0]
  assert.equal(jogada.melhor.shanten, 0)
  assert.deepEqual(jogada.furiten, ['1m'])
  // Longe do tenpai, as pedras úteis nos descartes não são furiten.
  const longe = mesaFixa('147m258p369s12345z', '9p')
  const semAviso = descartar({ ...comecarJogo(longe), descartes: indices('1m2m3m4m5m6m7m8m9m') }, longe, 'real', indicePedra('5z'))
  assert.deepEqual(semAviso.jogadas[0].furiten, [])
})

teste('partida real: acaba depois da 18ª jogada, com tenpai ou noten', () => {
  const mesa = montarMesa('semente-fixa', null, CONTEXTO_SORTEADO)!
  let estado = comecarJogo(mesa)
  while (!estado.fim) {
    const opcoes = opcoesDoTurno(maoCompleta(estado), estado.descartes, mesa.indicador)
    estado = descartar(estado, mesa, 'real', indicePedra(opcoes[opcoes.length - 1].pedra))
  }
  assert.ok(estado.jogadas.length <= COMPRAS_PARTIDA_REAL)
  if (estado.fim !== 'tsumo') assert.equal(estado.jogadas.length, COMPRAS_PARTIDA_REAL)
})

teste('cada turno responde em menos de 50 ms', () => {
  const mao = indices('124458m268p488s44z')
  const inicio = performance.now()
  for (let vez = 0; vez < 20; vez++) opcoesDoTurno(mao, [], 0)
  assert.ok((performance.now() - inicio) / 20 < 50)
})

teste('resumo: cores, precisão, perdidas (o vermelho perde todas as da melhor), pior jogada e turno do tenpai', () => {
  const mesa = mesaFixa('123m456p789s1112z', '9p1z5z')
  const estado = descartar(comecarJogo(mesa), mesa, 'real', indicePedra('1z'))
  assert.equal(estado.jogadas[0].cor, 'vermelho')
  assert.equal(perdidasNaJogada(estado.jogadas[0]), estado.jogadas[0].melhor.total)
  const resumo = resumoDaMao(estado)
  assert.deepEqual([resumo.verdes, resumo.amarelos, resumo.vermelhos], [0, 0, 1])
  assert.equal(resumo.precisao, 0)
  assert.equal(resumo.pior, 0)
  assert.equal(quadradosDoResumo(resumo), '🟩0 🟨0 🟥1')
  const tenpai = descartar(comecarJogo(mesa), mesa, 'tenpai', indicePedra('9p'))
  assert.equal(resumoDaMao(tenpai).turnoFinal, 1)
  assert.equal(resumoDaMao(tenpai).precisao, 1)
  assert.equal(resumoDaMao(tenpai).pior, null)
})

teste('XP: verde 2, primeiro tenpai +10, tsumo +20 e precisão de 80% +15, e o 5 vale 5 ou mais', () => {
  const mesa = mesaFixa('123m456p789s1112z', '9p2z')
  const inicio = comecarJogo(mesa)
  const depois = descartar(inicio, mesa, 'real', indicePedra('9p'))
  assert.deepEqual(xpDoDescarte(inicio, depois), [
    { chave: 't1', xp: 2 },
    { chave: 'tenpai', xp: 10 },
    { chave: 'tsumo', xp: 20 },
    { chave: 'precisao', xp: 15 },
  ])
  const vermelho = descartar(inicio, mesa, 'real', indicePedra('1z'))
  assert.deepEqual(xpDoDescarte(inicio, vermelho), [])
  assert.equal(respostaCertaDoShanten(7), 5)
  assert.equal(respostaCertaDoShanten(2), 2)
})

teste('código da mão: ida e volta, com mão e contexto, e código inválido', () => {
  const partida = {
    semente: 'ab12cd34',
    mao: indices('124458m268p488s44z'),
    contexto: { ventoRodada: '2z', ventoAssento: null, indicador: '3m' },
  }
  const codigo = codigoDaPartida(partida)
  assert.equal(codigo, 'ab12cd34-124458m268p488s44z-2z--3m')
  assert.deepEqual(lerCodigo(codigo), partida)
  assert.equal(codigoDaPartida({ semente: 'ab12cd34', mao: null, contexto: CONTEXTO_SORTEADO }), 'ab12cd34')
  assert.deepEqual(lerCodigo('ab12cd34'), { semente: 'ab12cd34', mao: null, contexto: CONTEXTO_SORTEADO })
  assert.equal(lerCodigo('ab12cd34-123m'), null)
  assert.equal(lerCodigo('AB!'), null)
  assert.equal(lerCodigo('ab12cd34--9z'), null)
  const lido = lerCodigo(codigo)!
  assert.deepEqual(montarMesa(lido.semente, lido.mao, lido.contexto), montarMesa(partida.semente, partida.mao, partida.contexto))
})

teste('números do Perfil: mãos, precisão média e melhor, tenpais e precisão de shanten', () => {
  let numeros = somarMao(ESTATISTICAS_VAZIAS, 0.5, true)
  numeros = somarMao(numeros, 1, false)
  assert.deepEqual([numeros.jogadas, numeros.precisaoMedia, numeros.melhorPrecisao, numeros.tenpais], [2, 0.75, 1, 1])
  numeros = somarShanten(somarShanten(numeros, true), false)
  assert.deepEqual([numeros.shantenRespondidas, numeros.shantenCertas], [2, 1])
})

console.log(`\n${passou} testes do Simulador passaram.`)
