/**
 * Testes do analisador de descarte: shanten, formas de espera, ukeire,
 * n-shanten perfeito (Riichi Book 1, cap. 1), alvos e ranking.
 *
 * Uso: npm run test:analisador
 */
import assert from 'node:assert/strict'
import {
  analisarDescartes,
  analisarTreze,
  dividirEmBlocos,
  aplicarDefesa,
  calcularSeguranca,
  calcularShanten,
  IMPOSSIVEL,
  forcaNoBloco,
  nivelMinimoContraRiichi,
  pedrasIsoladas,
  segurancaContra,
  formasComplexas,
  lerOpcao,
  ordenarPorFormaBoa,
} from '../src/dominios/analisador-descarte/logica'
import { parseMao } from '../src/compartilhado/mahjong/notacao'
import { classificarEspera, pedrasQueCompletam } from '../src/dominios/analisador-descarte/logica/esperas'
import { codigoPedra, contar } from '../src/dominios/analisador-descarte/logica/pedras'
import type { EntradaAnalise, MeldAnalise } from '../src/dominios/analisador-descarte/logica/tipos'
import { analisarUmShanten, doisShantenPerfeito } from '../src/dominios/analisador-descarte/logica/ukeire'
import { conselhoRiichi } from '../src/dominios/analisador-descarte/interface/conselhoRiichi'
import { desempatarPorYaku } from '../src/dominios/analisador-descarte/interface/desempateYaku'
import { configuracaoPadrao } from '../src/compartilhado/mahjong/pontuacao/configuracao'
import { MAO_VAZIA } from '../src/dominios/calculadora-mao/interface/constantes'

const pedras = parseMao

function entrada(mpsz: string, extra: Partial<EntradaAnalise> = {}): EntradaAnalise {
  return {
    mao: pedras(mpsz),
    melds: [],
    indicadoresDora: [],
    doras: [],
    descartesProprios: [],
    descartesOutros: [],
    pedrasValor: ['5z', '6z', '7z', '1z'],
    alvo: 'eficiencia',
    prioridade: 'velocidade',
    ...extra,
  }
}

const vazia = new Array<number>(34).fill(0)
let casos = 0
function caso(nome: string, teste: () => void) {
  teste()
  casos++
  console.log(`ok ${casos} - ${nome}`)
}

caso('mão do brief: 1-shanten e descarta o 6m', () => {
  const resultado = analisarDescartes(entrada('6m 99m 444p 577p 45s 666s'))
  assert.equal(resultado.shantenAtual, 1)
  assert.equal(resultado.opcoes[0].pedra, '6m')
})

caso('mão completa: −1 e sem recomendação', () => {
  const resultado = analisarDescartes(entrada('123m 456p 789s 111z 22z'))
  assert.equal(resultado.shantenAtual, -1)
  assert.equal(resultado.opcoes.length, 0)
})

caso('livro: 1-shanten aceita 4p5p8p1s4s (5 tipos, 16 pedras)', () => {
  const mao = pedras('3p5p5p8p8p2s3s6s7s8s7z7z7z')
  assert.equal(calcularShanten(mao, 0), 1)
  const resultado = analisarDescartes(entrada('3p5p5p8p8p2s3s6s7s8s7z7z7z 1z'))
  const opcao = resultado.opcoes.find((opcao) => opcao.pedra === '1z')!
  assert.deepEqual(opcao.ukeire.map((pedra) => pedra.pedra).sort(), ['1s', '4p', '4s', '5p', '8p'].sort())
  assert.equal(opcao.totalUkeire, 16 - 0)
})

caso('livro: a mesma mão com 7s no lugar do 8s é 2-shanten', () => {
  assert.equal(calcularShanten(pedras('3p5p5p8p8p2s3s6s7s7s7z7z7z'), 0), 2)
})

caso('livro: 1-shanten perfeito', () => {
  const contagem = contar(pedras('2m3m3m1p2p3p6p6p6s7s5z5z5z'))
  assert.equal(calcularShanten(pedras('2m3m3m1p2p3p6p6p6s7s5z5z5z'), 0), 1)
  assert.equal(analisarUmShanten(contagem, 0, vazia).perfeito, true)
})

caso('1-shanten sem dois pares não é perfeito', () => {
  const contagem = contar(pedras('23m 45p 67s 123p 11z 9m'))
  assert.equal(analisarUmShanten(contagem, 0, vazia).perfeito, false)
})

caso('livro: 2-shanten perfeito', () => {
  const mao = pedras('2m3m3m2p3p6p6p6s7s7s5z5z5z')
  assert.equal(calcularShanten(mao, 0), 2)
  assert.equal(doisShantenPerfeito(contar(mao), 0), true)
})

caso('Chiitoitsu em tenpai', () => {
  assert.equal(calcularShanten(pedras('1122m 3344p 5566s 7z'), 0), 0)
})

caso('Kokushi em tenpai e completo', () => {
  assert.equal(calcularShanten(pedras('19m 19p 19s 1234567z'), 0), 0)
  assert.equal(calcularShanten(pedras('119m 19p 19s 1234567z'), 0), -1)
})

caso('mão aberta ignora Chiitoitsu e Kokushi', () => {
  assert.equal(calcularShanten(pedras('1122m 3344p 55s'), 1), 2)
  const resultado = analisarDescartes(
    entrada('1122m 3344p 55s 9m', { melds: [{ pedras: ['7z', '7z', '7z'], sequencia: false }], alvo: 'chiitoitsu' }),
  )
  assert.equal(resultado.opcoes[0].shanten, IMPOSSIVEL)
})

caso('formas de espera', () => {
  const forma = (mpsz: string) => classificarEspera(contar(pedras(mpsz)), 0)
  assert.deepEqual(forma('123m 456p 789s 11z 45s'), { forma: 'ryanmen', pedras: ['3s', '6s'] })
  assert.deepEqual(forma('123m 456m 789s 11z 57p'), { forma: 'kanchan', pedras: ['6p'] })
  assert.deepEqual(forma('123m 456p 789s 11z 12m'), { forma: 'penchan', pedras: ['3m'] })
  assert.equal(forma('123m 456p 789s 77p 99m')?.forma, 'shanpon')
  assert.deepEqual(forma('123m 456p 789s 111z 5z'), { forma: 'tanki', pedras: ['5z'] })
  assert.deepEqual(forma('23456m 456p 789s 11z'), { forma: 'multipla', pedras: ['1m', '4m', '7m'] })
})

caso('pedras visíveis diminuem as restantes', () => {
  const resultado = analisarDescartes(
    entrada('123m 456p 789s 11z 45s 9p', { descartesOutros: ['3s', '3s'], indicadoresDora: ['6s'] }),
  )
  const melhor = resultado.opcoes[0]
  assert.equal(melhor.pedra, '9p')
  assert.equal(melhor.espera?.forma, 'ryanmen')
  assert.deepEqual(melhor.ukeire, [
    { pedra: '3s', restantes: 2 },
    { pedra: '6s', restantes: 3 },
  ])
  assert.equal(melhor.totalUkeire, 5)
})

caso('furiten: a espera está nos próprios descartes', () => {
  const resultado = analisarDescartes(entrada('123m 456p 789s 11z 45s 9p', { descartesProprios: ['6s'] }))
  assert.ok(resultado.opcoes[0].avisos.includes('furiten'))
})

caso('alvo Hon\'itsu muda o descarte e escolhe Sou', () => {
  const mao = '123s 456s 7s 11z 22z 34m 9s'
  const eficiencia = analisarDescartes(entrada(mao))
  const honitsu = analisarDescartes(entrada(mao, { alvo: 'honitsu' }))
  assert.ok(!eficiencia.opcoes[0].pedra.endsWith('m'))
  assert.ok(honitsu.opcoes[0].pedra.endsWith('m'))
  assert.equal(honitsu.comparacaoAlvo?.naipe, 's')
  assert.ok(honitsu.comparacaoAlvo!.shanten >= honitsu.shantenEficiencia)
})

caso('alvo Tan\'yao descarta o terminal', () => {
  const resultado = analisarDescartes(entrada('234m 567p 345s 66s 78p 1m', { alvo: 'tanyao' }))
  assert.equal(resultado.opcoes[0].pedra, '1m')
  assert.equal(resultado.opcoes[0].shanten, 0)
})

caso('mão aberta com meld conta como grupo pronto', () => {
  const melds: MeldAnalise[] = [{ pedras: ['1s', '2s', '3s'], sequencia: true }]
  assert.equal(calcularShanten(pedras('456p 789s 11z 45s'), 1), 0)
  assert.equal(analisarDescartes(entrada('456p 789s 11z 45s 9p', { melds, alvo: 'toitoi' })).opcoes[0].shanten, IMPOSSIVEL)
})

caso('Valor guarda a dora quando a diferença é pequena', () => {
  const mao = '234m 567p 78s 99s 13p 1z'
  const velocidade = analisarDescartes(entrada(mao, { doras: ['1z'], pedrasValor: [] }))
  const valor = analisarDescartes(entrada(mao, { doras: ['1z'], pedrasValor: [], prioridade: 'valor' }))
  assert.equal(velocidade.opcoes[0].pedra, '1z')
  assert.notEqual(valor.opcoes[0].pedra, '1z')
  assert.ok(velocidade.opcoes[0].avisos.includes('descarta-dora'))
})

caso('tempo: abaixo de 50 ms por análise', () => {
  const maos = [
    '6m 99m 444p 577p 45s 666s',
    '2m3m3m2p3p6p6p6s7s7s5z5z5z 1m',
    '1122334455667s',
    '19m 19p 19s 1234567z 5p',
    '13579m 2468p 135s 7z',
  ]
  for (const mao of maos) analisarDescartes(entrada(mao))
  const inicio = performance.now()
  for (const mao of maos) analisarDescartes(entrada(mao))
  const media = (performance.now() - inicio) / maos.length
  console.log(`   média ${media.toFixed(1)} ms`)
  assert.ok(media < 50)
})

console.log(`\n${casos} casos passaram`)
caso('Ryankan do livro: com 19 pedras dos dois lados, descarta o 5m para garantir yaku', () => {
  const mao = ['4m', '0m', '5m', '7m', '8m', '9m', '2p', '4p', '5p', '6p', '6p', '7p', '7s', '7s']
  const resultado = analisarDescartes({ ...entrada(''), mao })
  const opcoes = desempatarPorYaku(resultado.opcoes, { ...MAO_VAZIA, pedras: mao }, configuracaoPadrao)
  assert.equal(opcoes[0].pedra, '5m')
})

caso('Forma boa (só na Calculadora): no empate de pedras úteis, sobe o descarte com mais pedras para bater', () => {
  // Riichi Book 1, cap. 1.3.1: com o ryankan 246p, soltar o 5m em vez do 2p.
  const dados = entrada('455789m45667p77s 2p')
  const analise = analisarDescartes(dados)
  assert.equal(analise.opcoes[0].pedra, '2p')
  const { opcoes, mudou } = ordenarPorFormaBoa(dados, analise.opcoes)
  assert.equal(mudou, true)
  assert.equal(opcoes[0].pedra, '5m')
  assert.equal(opcoes[0].leitura?.pedrasBoas, 19)
  assert.equal(opcoes.length, analise.opcoes.length)
})

caso('Forma boa: espera ruim vale meia pedra e não mexe fora do 1-shanten ou com alvo de yaku', () => {
  const dados = entrada('1m1m3m4m5m6p7p8p2s4s6s7z7z2m')
  const opcoes = ordenarPorFormaBoa(dados, analisarDescartes(dados).opcoes).opcoes
  const leitura = opcoes.find((opcao) => opcao.pedra === '2s')?.leitura
  assert.equal(leitura?.pedrasBoas, 4)
  assert.equal(leitura?.aceitacaoPesada, 4 + 0.5 * 11)
  const tenpai = entrada('11112222333m5m1s3s')
  assert.equal(ordenarPorFormaBoa(tenpai, analisarDescartes(tenpai).opcoes).mudou, false)
  const honitsu = entrada('455789m45667p77s 2p', { alvo: 'honitsu' })
  assert.equal(ordenarPorFormaBoa(honitsu, analisarDescartes(honitsu).opcoes).mudou, false)
})

caso('Blocos complexos (cap. 1.3 e 1.4) pelo formato de cada pedaço do naipe', () => {
  const nomes = (mpsz: string) => formasComplexas(contar(pedras(mpsz))).map(({ forma }) => forma)
  assert.deepEqual(nomes('246p'), ['ryankan'])
  assert.deepEqual(nomes('334m 889s'), ['ryanmenMaisUm', 'penchanMaisUm'])
  assert.deepEqual(nomes('224p 3445s'), ['kanchanMaisUm', 'nakabukure'])
  assert.deepEqual(nomes('2345m 3457p 3345s'), ['nobetan', 'sequenciaSalto', 'aryanmen'])
  assert.deepEqual(nomes('34567m 123p 79s'), ['sanmenchan'])
})

caso('Valor à vista: dora, aka, tanyao, par de valor e honitsu', () => {
  const dados = entrada('234m 0p55p 678s 3s 77z 2s', { doras: ['5p'], pedrasValor: ['7z'] })
  const leitura = lerOpcao(dados, { pedra: '7z', shanten: 1, perfeito: false, ukeire: [], totalUkeire: 0, avisos: [] })
  assert.equal(leitura.doras, 4)
  assert.ok(!leitura.caminhos.includes('tanyao'))
  const semHonra = lerOpcao(entrada('234m 0p55p 678s 3s 77z 2s', { pedrasValor: ['7z'] }), {
    pedra: '7z', shanten: 1, perfeito: false, ukeire: [], totalUkeire: 0, avisos: [],
  })
  assert.ok(semHonra.caminhos.includes('yakuhaiPar') === false)
  const comPar = lerOpcao(entrada('234m 0p55p 678s 3s 77z 2s', { pedrasValor: ['7z'] }), {
    pedra: '3s', shanten: 1, perfeito: false, ukeire: [], totalUkeire: 0, avisos: [],
  })
  assert.ok(comPar.caminhos.includes('yakuhaiPar'))
  const mesmoNaipe = lerOpcao(entrada('1123455789m 11z 3p 9m'), { pedra: '3p', shanten: 1, perfeito: false, ukeire: [], totalUkeire: 0, avisos: [] })
  assert.ok(mesmoNaipe.caminhos.includes('honitsu'))
})

console.log(`
${casos} casos passaram`)
caso('Sanshoku (livro, cap. 3): mira a sequência certa e desempata pela eficiência', () => {
  const melhor = (mao: string) => analisarDescartes(entrada(mao, { alvo: 'sanshoku' })).opcoes[0]
  assert.equal(melhor('356m 345p 113478s 4z').pedra, '4z')
  assert.equal(melhor('23466m 788p 23445s 3p').pedra, '8p')
  assert.equal(melhor('45678m 33p 67p 34567s').pedra, '4m')
  const aureo = melhor('2345789p 556789s 8m')
  assert.equal(aureo.pedra, '6s')
  assert.equal(aureo.sequencia, '789')
})

caso('Sanshoku e Ittsu: tenpai do yaku é 0 e mostra a sequência ou o naipe', () => {
  assert.equal(analisarDescartes(entrada('123m 123p 12s 456s 11z 9p', { alvo: 'sanshoku' })).comparacaoAlvo?.shanten, 0)
  const ittsu = analisarDescartes(entrada('123456789m 45p 11z 9s', { alvo: 'ittsu' }))
  assert.equal(ittsu.comparacaoAlvo?.naipe, 'm')
  assert.equal(ittsu.comparacaoAlvo?.shanten, 0)
})

caso('Cinco blocos (livro, cap. 2): exercícios de peça redundante e o motivo da escolha', () => {
  const exercicios: [string, string, string?][] = [
    ['55m 78m 2455p 133s 777z', '2p'],
    ['357m 45667p 4668s 55z', '8s', '5p'],
    ['3346m 2245667p 777z', '6m'],
    ['3466m 345p 335677s 4s', '3s'],
    ['57m 1123445p 7p 355s 4p', '1p'],
    ['446678m 23p 34667s 3m', '6m'],
    // Exercício 4: o livro solta o 9p e guarda a honra como pedra segura. Pela ordem do usuário
    // (1 e 9 > honras), sai a honra.
    ['2356m 44689p 345s 4z 4m', '4z'],
    ['23577m 2468p 4578s 8s', '8p', '4p'],
    ['2344m 3456p 45566s 4p', '4m'],
    ['347m 234778p 4579s 6s', '7m'],
  ]
  for (const [mao, livro, dora] of exercicios) {
    const resultado = analisarDescartes(entrada(mao, { doras: dora ? [dora] : [] }))
    assert.equal(resultado.opcoes[0].pedra, livro, mao)
  }
  assert.equal(analisarDescartes(entrada('357m 45667p 4668s 55z', { doras: ['5p'] })).motivo, 'bloco')
  assert.equal(analisarDescartes(entrada('2344m 3456p 45566s 4p')).motivo, 'aceita-mais')
})

caso('Riichi ou dama (livro, cap. 5): exemplos de insta-riichi, mão valiosa e Chiitoitsu', () => {
  // [mão de 14, dora, indicador, descarte, declarar riichi?] — jogador Sul no Leste-1.
  const exemplos: [string, string, string, string, boolean][] = [
    ['789m 345p 88p 233s 678s', '4z', '3z', '3s', true],
    ['34568m 789p 11s 444z 3z', '9p', '8p', '3z', true],
    ['789m 345p 23s 6789s 55z', '4z', '3z', '9s', true],
    ['345m 333p 468p 234s 66s', '3p', '2p', '8p', false],
    ['345m 333p 468p 123s 66s', '3p', '2p', '4p', true],
    ['22m 11p 4p 99p 22s 4s 77z 66z', '4p', '3p', '4s', true],
    ['11s 22s 44s 7s 88s 9s 66z 55z', '4z', '3z', '7s', false],
  ]
  for (const [mpsz, dora, indicador, descarte, riichi] of exemplos) {
    const mao = pedras(mpsz)
    const resultado = analisarDescartes(entrada(mpsz, { doras: [dora], pedrasValor: ['5z', '6z', '7z', '1z', '2z'] }))
    const opcao = resultado.opcoes.find((candidata) => candidata.pedra === descarte)
    assert.ok(opcao, mpsz)
    const conselho = conselhoRiichi({ ...MAO_VAZIA, pedras: mao, ventoAssento: '2', ventoRodada: '1', dora: [indicador] }, opcao, configuracaoPadrao, [dora])
    assert.equal(conselho?.riichi, riichi, mpsz)
  }
  // Chiitoitsu 6: entre 7s e 9s, espera única no 9s (terminal) é melhor.
  assert.equal(analisarDescartes(entrada('11s 22s 44s 7s 88s 9s 66z 55z')).opcoes[0].pedra, '7s')
})

caso('Defesa (livro, cap. 6): genbutsu, suji, kabe e honras pela tabela de segurança', () => {
  // Descartes do riichi do exemplo do livro: 4z 6z 9m 4m 2p 6p 5s.
  const rio = pedras('4z 6z 9m 4m 2p 6p 5s')
  const genbutsu = new Set(rio.map((pedra) => contar([pedra]).indexOf(1)))
  const fora = contar(rio)
  const ranque = (pedra: string, visiveis = fora) => segurancaContra(pedra, genbutsu, fora, visiveis).ranque
  assert.equal(ranque('4m'), '100%')
  assert.equal(ranque('1m'), 'A+')
  assert.equal(ranque('7m'), 'BB-')
  assert.equal(ranque('2s'), 'BB+')
  assert.equal(ranque('9p'), 'A+')
  assert.equal(ranque('5m'), 'D')
  assert.equal(ranque('8s'), 'BB+')
  assert.equal(ranque('1z'), 'B')
  // Kabe: as quatro 2p visíveis deixam o 1p sem chance.
  const comKabe = contar([...rio, '2p', '2p', '2p'])
  assert.equal(segurancaContra('1p', genbutsu, comKabe, comKabe).ranque, 'BBB')
})

caso('Defesa contra riichi (cap. 6.3): longe do tenpai só sai pedra B ou mais segura, em tenpai segue atacando', () => {
  const mao = '13579m 2468p 135s 7z'
  const resultado = analisarDescartes(entrada(mao))
  const descartes = { shimocha: pedras('1m'), toimen: [], kamicha: [] }
  calcularSeguranca(resultado.opcoes, { mao: pedras(mao), foraDaMao: descartes.shimocha, descartes, emRiichi: ['shimocha'] })
  const defesa = aplicarDefesa(resultado.opcoes, ['shimocha'])
  assert.ok((defesa.opcoes[0].seguranca?.shimocha?.nivel ?? 0) >= nivelMinimoContraRiichi(2))
  const semHonra = analisarDescartes(entrada('13579m 2468p 13578s'))
  calcularSeguranca(semHonra.opcoes, { mao: pedras('13579m 2468p 13578s'), foraDaMao: descartes.shimocha, descartes, emRiichi: ['shimocha'] })
  const desistindo = aplicarDefesa(semHonra.opcoes, ['shimocha'])
  assert.equal(desistindo.opcoes[0].pedra, '1m')
  const tenpai = analisarDescartes(entrada('123m 456p 789s 11z 23s 9m'))
  calcularSeguranca(tenpai.opcoes, { mao: pedras('123m 456p 789s 11z 23s 9m'), foraDaMao: [], descartes, emRiichi: ['shimocha'] })
  assert.equal(aplicarDefesa(tenpai.opcoes, ['shimocha']).modo, 'atacar')
})

caso('Pedras isoladas: sem vizinha a até duas casas no naipe, ou honra sozinha', () => {
  assert.deepEqual(pedrasIsoladas(pedras('12445m 8m 1p 6p 9p 3s 88s 44z')), ['8m', '1p', '6p', '9p', '3s'])
  assert.deepEqual(pedrasIsoladas(pedras('135m 7z')), ['7z'])
})

caso('Prioridades de bloco: valor da pedra, ryanmen > ryankan > kanchan do meio > da ponta, pares', () => {
  const forca = (mpsz: string, pedra: string) => forcaNoBloco(contar(pedras(mpsz)), contar([pedra]).indexOf(1), new Set())
  // Valor solto: 3 a 7 > 2 e 8 > 1 e 9 > honras.
  assert.ok(forca('5m 2p 9s 1z', '5m') > forca('5m 2p 9s 1z', '2p'))
  assert.ok(forca('5m 2p 9s 1z', '2p') > forca('5m 2p 9s 1z', '9s'))
  assert.ok(forca('5m 2p 9s 1z', '9s') > forca('5m 2p 9s 1z', '1z'))
  // Ryanmen > ryankan > kanchan do meio > kanchan da ponta.
  assert.ok(forca('34m', '3m') > forca('246m', '2m'))
  assert.ok(forca('246m', '2m') > forca('35m', '3m'))
  assert.ok(forca('35m', '3m') > forca('13m', '3m'))
  // 2 pares > 1 par e 4 pares > 3 pares: com 3 pares, o par vale pouco.
  assert.ok(forca('55m 77p', '5m') > forca('55m 77p 22s', '5m'))
  assert.ok(forca('55m 77p 22s 11z', '5m') > forca('55m 77p 22s', '5m'))
})

caso('Mão completa: sem opções, e o conselho de riichi não quebra', () => {
  const resultado = analisarDescartes(entrada('123m 456p 789s 11z 234m'))
  assert.equal(resultado.opcoes.length, 0)
  assert.equal(conselhoRiichi({ ...MAO_VAZIA, pedras: pedras('123m 456p 789s 11z 234m') }, resultado.opcoes[0], configuracaoPadrao, []), null)
})

caso('13 pedras, antes da compra: shanten, perfeito, pedras aceitas e espera', () => {
  const treze = (mpsz: string) => analisarTreze({ mao: pedras(mpsz), melds: [], visiveis: [] })
  const tenpai = treze('123m 456p 789s 11z 23s')
  assert.equal(tenpai.shanten, 0)
  assert.equal(tenpai.espera?.forma, 'ryanmen')
  assert.equal(tenpai.totalUkeire, 8)
  const perfeito = treze('123p 789s 445m 67p 22z')
  assert.equal(perfeito.shanten, 1)
  assert.equal(perfeito.perfeito, true)
  assert.equal(treze('13579m 2468p 1357s').espera, undefined)
})

caso('Segurança no desempate (cap. 2.3): entre soltas iguais, sai a mais segura pelos descartes marcados', () => {
  const mao = '123m 456p 78s 11z 9m 9p 23s'
  assert.equal(analisarDescartes(entrada(mao)).opcoes[0].pedra, '9m')
  const comRio = analisarDescartes(entrada(mao, { descartesPorJogador: [pedras('6p')], descartesOutros: pedras('6p') }))
  assert.equal(comRio.opcoes[0].pedra, '9p')
  assert.equal(comRio.motivo, 'seguranca')
})

caso('Cinco blocos: divide a mão em grupos, pares, incompletos e soltas', () => {
  const resumo = (mpsz: string) => dividirEmBlocos(pedras(mpsz)).map((bloco) => `${bloco.tipo}:${bloco.pedras.join('')}`)
  assert.deepEqual(resumo('123p 789s 445m 67p 22z'), ['par:4m4m', 'solta:5m', 'sequencia:1p2p3p', 'ryanmen:6p7p', 'sequencia:7s8s9s', 'par:2z2z'])
  assert.deepEqual(resumo('12m 0p'), ['penchan:1m2m', 'solta:0p'])
})

caso('Motor (motor.py): shanten, melhor descarte e esperas pela notação mpsz', () => {
  const mao = parseMao('699m444577p45666s')
  assert.equal(calcularShanten(mao, 0), 1)
  assert.equal(analisarDescartes(entrada('699m444577p45666s')).opcoes[0].pedra, '6m')
  assert.deepEqual(pedrasQueCompletam(contar(parseMao('11123m456p789s55z')), 0).map(codigoPedra), ['1m', '4m', '5z'])
  assert.equal(pedrasQueCompletam(contar(parseMao('1112345678999p')), 0).length, 9)
  assert.deepEqual(parseMao('12m 0p 7z'), ['1m', '2m', '0p', '7z'])
})

caso('Forma boa (só na Calculadora): no empate de pedras úteis, sobe o descarte com mais pedras para bater', () => {
  // Riichi Book 1, cap. 1.3.1: com o ryankan 246p, soltar o 5m em vez do 2p.
  const dados = entrada('455789m45667p77s 2p')
  const analise = analisarDescartes(dados)
  assert.equal(analise.opcoes[0].pedra, '2p')
  const { opcoes, mudou } = ordenarPorFormaBoa(dados, analise.opcoes)
  assert.equal(mudou, true)
  assert.equal(opcoes[0].pedra, '5m')
  assert.equal(opcoes[0].leitura?.pedrasBoas, 19)
  assert.equal(opcoes.length, analise.opcoes.length)
})

caso('Forma boa: espera ruim vale meia pedra e não mexe fora do 1-shanten ou com alvo de yaku', () => {
  const dados = entrada('1m1m3m4m5m6p7p8p2s4s6s7z7z2m')
  const opcoes = ordenarPorFormaBoa(dados, analisarDescartes(dados).opcoes).opcoes
  const leitura = opcoes.find((opcao) => opcao.pedra === '2s')?.leitura
  assert.equal(leitura?.pedrasBoas, 4)
  assert.equal(leitura?.aceitacaoPesada, 4 + 0.5 * 11)
  const tenpai = entrada('11112222333m5m1s3s')
  assert.equal(ordenarPorFormaBoa(tenpai, analisarDescartes(tenpai).opcoes).mudou, false)
  const honitsu = entrada('455789m45667p77s 2p', { alvo: 'honitsu' })
  assert.equal(ordenarPorFormaBoa(honitsu, analisarDescartes(honitsu).opcoes).mudou, false)
})

caso('Blocos complexos (cap. 1.3 e 1.4) pelo formato de cada pedaço do naipe', () => {
  const nomes = (mpsz: string) => formasComplexas(contar(pedras(mpsz))).map(({ forma }) => forma)
  assert.deepEqual(nomes('246p'), ['ryankan'])
  assert.deepEqual(nomes('334m 889s'), ['ryanmenMaisUm', 'penchanMaisUm'])
  assert.deepEqual(nomes('224p 3445s'), ['kanchanMaisUm', 'nakabukure'])
  assert.deepEqual(nomes('2345m 3457p 3345s'), ['nobetan', 'sequenciaSalto', 'aryanmen'])
  assert.deepEqual(nomes('34567m 123p 79s'), ['sanmenchan'])
})

caso('Valor à vista: dora, aka, tanyao, par de valor e honitsu', () => {
  const dados = entrada('234m 0p55p 678s 3s 77z 2s', { doras: ['5p'], pedrasValor: ['7z'] })
  const leitura = lerOpcao(dados, { pedra: '7z', shanten: 1, perfeito: false, ukeire: [], totalUkeire: 0, avisos: [] })
  assert.equal(leitura.doras, 4)
  assert.ok(!leitura.caminhos.includes('tanyao'))
  const semHonra = lerOpcao(entrada('234m 0p55p 678s 3s 77z 2s', { pedrasValor: ['7z'] }), {
    pedra: '7z', shanten: 1, perfeito: false, ukeire: [], totalUkeire: 0, avisos: [],
  })
  assert.ok(semHonra.caminhos.includes('yakuhaiPar') === false)
  const comPar = lerOpcao(entrada('234m 0p55p 678s 3s 77z 2s', { pedrasValor: ['7z'] }), {
    pedra: '3s', shanten: 1, perfeito: false, ukeire: [], totalUkeire: 0, avisos: [],
  })
  assert.ok(comPar.caminhos.includes('yakuhaiPar'))
  const mesmoNaipe = lerOpcao(entrada('1123455789m 11z 3p 9m'), { pedra: '3p', shanten: 1, perfeito: false, ukeire: [], totalUkeire: 0, avisos: [] })
  assert.ok(mesmoNaipe.caminhos.includes('honitsu'))
})

console.log(`
${casos} casos passaram`)
