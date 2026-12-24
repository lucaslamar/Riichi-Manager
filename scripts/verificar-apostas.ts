/**
 * Testes das apostas: arredondamento para cima, 1º com a diferença e quem paga quem.
 *
 * Uso: npm run test:apostas
 */
import assert from 'node:assert/strict'
import { acertoDoResultado, arredondarParaCima, calcularAcerto, estimarApostas, quemPagaQuem } from '../src/dominios/apostas/logica/acerto'
import {
  apostasLigadas,
  apostasValidas,
  formatarDinheiro,
  lerApostas,
  type ConfigApostas,
} from '../src/dominios/apostas/logica/apostas'
import { carregarPartidas } from '../src/dominios/centerpiece/persistencia/repositorioPartidas'
import { calcularResultado, criarPartida } from '../src/dominios/centerpiece/logica/partida'
import { configDoPreset } from '../src/dominios/centerpiece/logica/configMesa'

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

const REAL: ConfigApostas = { ativa: true, pontosPorUnidade: 1000, valorPorUnidade: 25 }
const jogadores = (...finais: number[]) => finais.map((final, indice) => ({ id: 'abcd'[indice], final }))
const soma = (valores: number[]) => valores.reduce((total, valor) => total + valor, 0)

teste('exemplo do pedido: RC 0,25 a cada 1.000 pontos', () => {
  const { linhas, transferencias } = calcularAcerto(jogadores(41.3, 8.2, -12.1, -37.4), REAL)
  assert.deepEqual(linhas.map((linha) => linha.arredondado), [40000, 9000, -12000, -37000])
  assert.deepEqual(linhas.map((linha) => linha.centavos), [1000, 225, -300, -925])
  assert.equal(soma(linhas.map((linha) => linha.centavos)), 0)
  assert.ok(transferencias.length <= 3)
  assert.equal(formatarDinheiro(225, 'pt-BR'), '2,25\u00a0RC')
  assert.equal(formatarDinheiro(-1234567, 'pt-BR'), '-12.345,67\u00a0RC')
  assert.equal(formatarDinheiro(50, 'en'), '0.50\u00a0RC')
})

teste('múltiplo exato não arredonda e negativo sobe rumo a +∞', () => {
  assert.equal(arredondarParaCima(9000, 1000), 9000)
  assert.equal(arredondarParaCima(-12000, 1000), -12000)
  assert.equal(arredondarParaCima(-12100, 1000), -12000)
  assert.equal(arredondarParaCima(-900, 1000), 0)
  assert.ok(Object.is(arredondarParaCima(-900, 1000), 0))
  assert.equal(arredondarParaCima(17300, 1000), 18000)
  assert.equal(arredondarParaCima(100, 1000), 1000)
})

teste('empate em 1º: quem vem primeiro no resultado fica com a diferença', () => {
  const { linhas } = calcularAcerto(jogadores(20.5, 20.5, -15.5, -25.5), REAL)
  assert.deepEqual(linhas.map((linha) => linha.arredondado), [19000, 21000, -15000, -25000])
  assert.equal(soma(linhas.map((linha) => linha.centavos)), 0)
})

teste('yakuman: um jogador muito negativo', () => {
  const { linhas, transferencias } = calcularAcerto(jogadores(95.2, 12.1, -14.9, -92.4), REAL)
  assert.deepEqual(linhas.map((linha) => linha.arredondado), [93000, 13000, -14000, -92000])
  assert.equal(soma(linhas.map((linha) => linha.centavos)), 0)
  assert.equal(linhas[3].centavos, -2300)
  assert.ok(transferencias.length <= 3)
  const pago = (id: string) => soma(transferencias.filter((item) => item.de === id).map((item) => item.centavos))
  assert.equal(pago('d'), 2300)
})

teste('tudo zero: nenhuma transferência', () => {
  const { linhas, transferencias } = calcularAcerto(jogadores(0, 0, 0, 0), REAL)
  assert.ok(linhas.every((linha) => Object.is(linha.centavos, 0)))
  assert.deepEqual(transferencias, [])
})

teste('outra unidade de pontos', () => {
  const iene: ConfigApostas = { ativa: true, pontosPorUnidade: 100, valorPorUnidade: 50 }
  const { linhas } = calcularAcerto(jogadores(30.55, 4.05, -10.15, -24.45), iene)
  assert.deepEqual(linhas.map((linha) => linha.arredondado), [30400, 4100, -10100, -24400])
  assert.deepEqual(linhas.map((linha) => linha.centavos), [15200, 2050, -5050, -12200])
})

teste('Sanma: três jogadores', () => {
  const { linhas, transferencias } = calcularAcerto(jogadores(30.2, -5.1, -25.1), REAL)
  assert.deepEqual(linhas.map((linha) => linha.arredondado), [30000, -5000, -25000])
  assert.ok(transferencias.length <= 2)
})

teste('quem paga quem: no máximo 3 transferências para 4 e tudo fecha', () => {
  for (let rodada = 0; rodada < 2000; rodada += 1) {
    const valores = [0, 0, 0].map(() => Math.round((Math.random() - 0.5) * 2000) * 25 + 0)
    const saldos = [...valores, -soma(valores) + 0].map((centavos, indice) => ({ id: String(indice), centavos }))
    const transferencias = quemPagaQuem(saldos)
    assert.ok(transferencias.length <= 3)
    for (const saldo of saldos) {
      const recebe = soma(transferencias.filter((item) => item.para === saldo.id).map((item) => item.centavos))
      const paga = soma(transferencias.filter((item) => item.de === saldo.id).map((item) => item.centavos))
      assert.equal(recebe - paga, saldo.centavos)
    }
    assert.ok(transferencias.every((item) => Number.isInteger(item.centavos) && item.centavos > 0))
  }
})

teste('base é a pontuação final com uma e oka, na ordem do resultado', () => {
  const partida = criarPartida('p', configDoPreset('padrao'), ['a', 'b', 'c', 'd'], '2026-12-18T10:00:00.000Z')
  const comPontos = { ...partida, placar: { ...partida.placar, pontos: { 0: 15000, 1: 47300, 2: 30000, 3: 7700 } } }
  const resultado = calcularResultado(comPontos)
  const { linhas } = acertoDoResultado([...resultado].reverse(), REAL)
  assert.equal(linhas[0].id, '1')
  assert.deepEqual(linhas.map((linha) => linha.pontos), resultado.map((linha) => Math.round(linha.final * 1000)))
  assert.notEqual(linhas[0].pontos, 47300 - 25000)
  assert.equal(soma(linhas.map((linha) => linha.centavos)), 0)
})

teste('empate em 1º no resultado: vale a ordem da cadeira', () => {
  const partida = criarPartida('p', configDoPreset('padrao'), ['a', 'b', 'c', 'd'], '2026-12-18T10:00:00.000Z')
  const empate = { ...partida, placar: { ...partida.placar, pontos: { 0: 20000, 1: 20000, 2: 40000, 3: 20000 } } }
  const resultado = calcularResultado(empate)
  const { linhas } = acertoDoResultado(resultado, REAL)
  assert.equal(linhas[0].id, '2')
  assert.deepEqual(linhas.slice(1).map((linha) => linha.id), ['0', '1', '3'])
  assert.equal(soma(linhas.map((linha) => linha.centavos)), 0)
})

teste('estimativa: 4º negativado paga e 1º com 40.000 a mais recebe', () => {
  // Clube sem oka: 25.000, uma 15/5. 4º com 0 = −25 −15 = −40 → RC 10,00. 1º com 65.000 = +40 +15 = +55 → RC 13,75.
  const semOka = { pontosPartida: 25000, pontosRetorno: 25000, umaPrimeiro: 15, umaQuarto: -15, oka: 0 }
  // Double yakuman: 25.000 − 64.000 = −39.000, menos o retorno 25.000 = −64, −15 de uma = −79 → RC 19,75.
  assert.deepEqual(estimarApostas(semOka, REAL), { pagaQuarto: 1000, recebePrimeiro: 1375, pagaDoubleYakuman: 1975 })
  // Com oka (retorno 30.000): 4º = −30 −15 = −45. 1º = (65.000 − 30.000) + 15 + 20 = +70.
  const comOka = { pontosPartida: 25000, pontosRetorno: 30000, umaPrimeiro: 15, umaQuarto: -15, oka: 20 }
  // Double yakuman com retorno 30.000: −39.000 − 30.000 = −69 −15 = −84 → RC 21,00.
  assert.deepEqual(estimarApostas(comOka, REAL), { pagaQuarto: 1125, recebePrimeiro: 1750, pagaDoubleYakuman: 2100 })
  // Quebrado arredonda para cima: −40,5 vira −40.
  assert.equal(estimarApostas({ ...semOka, umaQuarto: -15.5 }, REAL).pagaQuarto, 1000)
})

teste('validação: valor e unidade maiores que zero', () => {
  assert.ok(apostasValidas(REAL))
  assert.ok(!apostasValidas({ ...REAL, valorPorUnidade: 0 }))
  assert.ok(!apostasValidas({ ...REAL, valorPorUnidade: -25 }))
  assert.ok(!apostasValidas({ ...REAL, pontosPorUnidade: 0 }))
  assert.ok(!apostasValidas({ ...REAL, pontosPorUnidade: Number.NaN }))
})

teste('leitura: sem o campo ou com problema = desligadas', () => {
  assert.equal(lerApostas(undefined), undefined)
  assert.equal(lerApostas({ ativa: true, valorPorUnidade: -1, pontosPorUnidade: 1000 }), undefined)
  // Moeda antiga salva antes da Riichi Coin é ignorada: tudo vira RC.
  assert.deepEqual(lerApostas({ ...REAL, moeda: 'BRL' }), REAL)
  assert.deepEqual(lerApostas(REAL), REAL)
  assert.ok(!apostasLigadas(undefined))
  assert.ok(!apostasLigadas({ ...REAL, ativa: false }))
  assert.ok(apostasLigadas(REAL))
})

teste('partidas salvas: antigas sem apostas e novas com apostas', () => {
  const antiga = criarPartida('p1', configDoPreset('padrao'), ['a', 'b', 'c', 'd'], '2026-12-18T10:00:00.000Z')
  const nova = { ...criarPartida('p2', configDoPreset('padrao'), ['a', 'b', 'c', 'd'], '2026-12-18T10:00:00.000Z'), apostas: REAL }
  const quebrada = { ...antiga, id: 'p3', apostas: { ativa: true, valorPorUnidade: 'x' } }
  const guardado: Record<string, string> = {
    'riichi-manager-partidas': JSON.stringify({ versao: 1, partidas: [antiga, nova, quebrada] }),
  }
  const lidas = carregarPartidas(
    { ler: (chave) => guardado[chave] ?? null, gravar: (chave, valor) => (guardado[chave] = valor) },
    { idDoNome: (nomes) => nomes, gerarId: () => 'x', agora: Date.now() },
  )
  assert.equal('apostas' in lidas[0], false)
  assert.deepEqual(lidas[1].apostas, REAL)
  assert.equal('apostas' in lidas[2], false)
})

console.log(`Apostas: ${testes} testes ok.`)
