/**
 * Testes do motor de partida: batidas, ryukyoku, chombo, fim de jogo, resultado,
 * timer de vez, dados, Centerpiece simples e migração da mesa antiga.
 *
 * Uso: npm run test:partida
 */
import assert from 'node:assert/strict'
import { configDoPreset, alterarConfig, type ConfigMesa } from '../src/dominios/centerpiece/logica/configMesa'
import { criarPartidaManual } from '../src/dominios/centerpiece/logica/partidaManual'
import {
  digitarPenalidades,
  lerPenalidades,
  penalidadesDaMesa,
  penalidadesDaPartida,
  somarAoJuiz,
  valorDigitavel,
  valorDoChombo,
  type Penalidade,
} from '../src/dominios/centerpiece/logica/penalidades'
import { dividirPartida, montarPartida } from '../src/services/storage/partidaArmazenada'
import { umaFixa } from '../src/dominios/centerpiece/logica/uma'
import {
  ajustarHonba,
  giroDaMesa,
  normalizarSimples,
  proximoDealer,
  repetirDealer,
  SIMPLES_INICIAL,
} from '../src/dominios/centerpiece/logica/centerpieceSimples'
import { anotarHistorico, anotarPaarenchan, historicoDe, sequenciaPaarenchan } from '../src/dominios/centerpiece/logica/historicoAcoes'
import { jogarDados, numerosDaParede, paredeDaSoma } from '../src/dominios/centerpiece/logica/dados'
import { migrarMesaAntiga, somaPontos } from '../src/dominios/centerpiece/logica/migrarMesaAntiga'
import {
  calcularResultado,
  criarPartida,
  declararRiichi,
  desfazer,
  diferencasDePontos,
  encerrarPorAgariYame,
  finalizarPartida,
  registrarAbortivo,
  registrarChombo,
  registrarRon,
  registrarRyukyoku,
  registrarTsumo,
  variacaoDoRon,
  variacaoDoTsumo,
  ventoDaCadeira,
  type Partida,
} from '../src/dominios/centerpiece/logica/partida'
import {
  passarVezPara,
  pausarVez,
  retomarVez,
  segundosRestantes,
  tempoEsgotado,
  tocarTimer,
  vezInicial,
} from '../src/dominios/centerpiece/logica/vez'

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

const IDS = ['a', 'b', 'c', 'd'] as const
const CTX = { id: 'e', agora: '2026-11-01T12:00:00.000Z' }
/**
 * Base dos testes do motor: 25.000/30.000 (com oka), uma 15/5 e sem prorrogação.
 * Fica fixa aqui para os testes não mudarem quando o preset Clube mudar.
 */
const BASE = alterarConfig(configDoPreset('padrao'), {
  pontosRetorno: 30000,
  uma: umaFixa([15, 5, -5, -15]),
  prorrogacao: false,
})
const HANCHAN = alterarConfig(BASE, { tipoPartida: 'hanchan', timerVez: 30 })
const nova = (config: ConfigMesa = HANCHAN) => criarPartida('p', config, IDS, CTX.agora)
const pontos = (p: Partida) => [p.placar.pontos[0], p.placar.pontos[1], p.placar.pontos[2], p.placar.pontos[3]]
const soma = (p: Partida) => pontos(p).reduce((a, b) => a + b, 0) + p.placar.palitos * 1000

/** Passa o dealer com um ron pequeno de quem não é dealer. */
function passarDealer(p: Partida): Partida {
  const dealer = p.placar.cadeiraDealer
  const vencedor = ((dealer + 1) % 4) as 0 | 1 | 2 | 3
  const pagador = ((dealer + 2) % 4) as 0 | 1 | 2 | 3
  return registrarRon(p, { pagador, vencedores: [{ cadeira: vencedor, pontos: 1000 }] }, CTX)
}

teste('ron de não dealer paga, passa o dealer e zera honba', () => {
  const p = registrarRon(nova(), { pagador: 2, vencedores: [{ cadeira: 1, pontos: 3900 }] }, CTX)
  assert.deepEqual(pontos(p), [25000, 28900, 21100, 25000])
  assert.equal(p.placar.cadeiraDealer, 1)
  assert.equal(p.placar.rodadaNumero, 2)
  assert.equal(p.placar.honba, 0)
})

teste('dealer vence: fica, honba sobe e o valor da calculadora não ganha honba de novo', () => {
  let p = registrarRon(nova(), { pagador: 1, vencedores: [{ cadeira: 0, pontos: 1500 }] }, CTX)
  assert.equal(p.placar.cadeiraDealer, 0)
  assert.equal(p.placar.honba, 1)
  p = registrarRon(p, { pagador: 1, vencedores: [{ cadeira: 0, pontos: 1800 }] }, CTX)
  assert.deepEqual(pontos(p), [28300, 21700, 25000, 25000])
  assert.equal(p.placar.honba, 2)
})

teste('a cadeira nunca muda: só o vento gira ao passar o dealer', () => {
  const p = passarDealer(nova())
  assert.deepEqual(p.assentos[0].jogadorId, 'a')
  assert.equal(ventoDaCadeira(1, p.placar.cadeiraDealer), 'leste')
  assert.equal(ventoDaCadeira(0, p.placar.cadeiraDealer), 'norte')
})

teste('Riichi: desconta 1.000, vai para a mesa e o vencedor leva os palitos', () => {
  let p = declararRiichi(nova(), 2, CTX)
  assert.deepEqual(pontos(p), [25000, 25000, 24000, 25000])
  assert.equal(p.placar.palitos, 1)
  assert.equal(declararRiichi(p, 2, CTX), p)
  p = registrarTsumo(p, { vencedor: 1, pagamentoDealer: 2000, pagamentoNaoDealer: 1000 }, CTX)
  assert.deepEqual(pontos(p), [23000, 30000, 23000, 24000])
  assert.equal(p.placar.palitos, 0)
  assert.deepEqual(p.placar.riichi, [])
})

teste('tsumo do dealer: todos pagam o mesmo', () => {
  const p = registrarTsumo(nova(), { vencedor: 0, pagamentoDealer: 0, pagamentoNaoDealer: 2000 }, CTX)
  assert.deepEqual(pontos(p), [31000, 23000, 23000, 23000])
  assert.equal(p.placar.cadeiraDealer, 0)
})

teste('ron duplo: cada um recebe, Riichi do vencedor volta, resto para o mais próximo', () => {
  let p = declararRiichi(nova(), 3, CTX)
  p = declararRiichi(p, 1, CTX)
  p = registrarRon(p, { pagador: 0, vencedores: [{ cadeira: 3, pontos: 2000 }, { cadeira: 2, pontos: 1000 }] }, CTX)
  // Riichi da 1 (perdedor) vai para a 2, a mais próxima depois do pagador; a 3 recebe o próprio.
  assert.deepEqual(pontos(p), [22000, 24000, 27000, 27000])
  assert.equal(soma(p), 100000)
})

teste('ron duplo com dealer entre os vencedores mantém o dealer', () => {
  const p = registrarRon(nova(), { pagador: 2, vencedores: [{ cadeira: 0, pontos: 1000 }, { cadeira: 1, pontos: 1000 }] }, CTX)
  assert.equal(p.placar.cadeiraDealer, 0)
  assert.equal(p.placar.honba, 1)
})

teste('ryukyoku: noten paga, dealer tenpai fica, palitos seguem na mesa', () => {
  let p = declararRiichi(nova(), 1, CTX)
  p = registrarRyukyoku(p, { tenpai: [0, 1] }, CTX)
  assert.deepEqual(pontos(p), [26500, 25500, 23500, 23500])
  assert.equal(p.placar.cadeiraDealer, 0)
  assert.equal(p.placar.honba, 1)
  assert.equal(p.placar.palitos, 1)
  assert.deepEqual(p.placar.riichi, [])
})

teste('ryukyoku: dealer noten passa e honba sobe; 0 tenpai não troca pontos', () => {
  const p = registrarRyukyoku(nova(), { tenpai: [] }, CTX)
  assert.deepEqual(pontos(p), [25000, 25000, 25000, 25000])
  assert.equal(p.placar.cadeiraDealer, 1)
  assert.equal(p.placar.honba, 1)
})

teste('Nagashi Mangan substitui o noten', () => {
  const p = registrarRyukyoku(nova(), { tenpai: [0], nagashi: [1] }, CTX)
  assert.deepEqual(pontos(p), [21000, 33000, 23000, 23000])
})

teste('abortivo não paga e o dealer fica', () => {
  const p = registrarAbortivo(declararRiichi(nova(), 0, CTX), 'quatroVentos', CTX)
  assert.equal(p.placar.cadeiraDealer, 0)
  assert.equal(p.placar.honba, 1)
  assert.equal(p.placar.palitos, 1)
  assert.equal(p.placar.rodadaNumero, 1)
})

teste('chombo Mangan reverso paga na hora e devolve os palitos da mão', () => {
  let p = declararRiichi(nova(), 3, CTX)
  p = registrarChombo(p, 1, CTX)
  assert.deepEqual(pontos(p), [29000, 17000, 27000, 27000])
  assert.equal(p.placar.palitos, 0)
  assert.equal(p.placar.cadeiraDealer, 0)
  assert.equal(p.placar.honba, 0)
})

teste('chombo do dealer: 4.000 de cada lado', () => {
  assert.deepEqual(pontos(registrarChombo(nova(), 0, CTX)), [13000, 29000, 29000, 29000])
})

teste('chombo fixo não mexe nos pontos e sai da pontuação final', () => {
  let p = registrarChombo(nova(configDoPreset('wrc')), 1, CTX)
  assert.deepEqual(pontos(p), [30000, 30000, 30000, 30000])
  p = finalizarPartida(p, CTX.agora)
  const multado = p.resultado?.find((r) => r.cadeira === 1)
  assert.equal(multado?.multa, 30)
})

teste('Leste apenas acaba no Leste 4, sem voltar ao Leste 1', () => {
  const config = alterarConfig(BASE, { tipoPartida: 'leste', agariYame: false })
  let p = nova(config)
  for (let i = 0; i < 3; i += 1) p = passarDealer(p)
  assert.equal(p.placar.rodadaNumero, 4)
  assert.equal(p.fim, undefined)
  p = passarDealer(p)
  assert.equal(p.fim, 'ultimaMao')
  assert.equal(p.placar.rodadaVento, 'leste')
  assert.equal(p.placar.rodadaNumero, 4)
})

teste('Hanchan acaba no Sul 4', () => {
  let p = nova()
  for (let i = 0; i < 7; i += 1) p = passarDealer(p)
  assert.equal(p.placar.rodadaVento, 'sul')
  assert.equal(p.placar.rodadaNumero, 4)
  assert.equal(p.fim, undefined)
  assert.equal(passarDealer(p).fim, 'ultimaMao')
})

teste('tobi encerra; sem a regra, segue com negativo', () => {
  const ron = { pagador: 2 as const, vencedores: [{ cadeira: 1 as const, pontos: 32000 }] }
  assert.equal(registrarRon(nova(), ron, CTX).fim, 'tobi')
  const semTobi = nova(alterarConfig(HANCHAN, { tobi: false }))
  assert.equal(registrarRon(semTobi, ron, CTX).fim, undefined)
})

teste('agari-yame: dealer em 1º na última mão pode encerrar, ou seguir', () => {
  const config = alterarConfig(BASE, { tipoPartida: 'leste' })
  let p = nova(config)
  for (let i = 0; i < 3; i += 1) p = passarDealer(p)
  p = registrarRon(p, { pagador: 0, vencedores: [{ cadeira: 3, pontos: 12000 }] }, CTX)
  assert.equal(p.agariYameDisponivel, true)
  assert.equal(p.fim, undefined)
  assert.equal(encerrarPorAgariYame(p).fim, 'agariYame')
  // Sem encerrar, o dealer repete a mão.
  assert.equal(p.placar.honba, 1)
  assert.equal(p.placar.rodadaNumero, 4)
})

teste('agari-yame desligado: dealer repete sem oferecer o fim', () => {
  const config = alterarConfig(BASE, { tipoPartida: 'leste', agariYame: false })
  let p = nova(config)
  for (let i = 0; i < 3; i += 1) p = passarDealer(p)
  p = registrarRon(p, { pagador: 0, vencedores: [{ cadeira: 3, pontos: 12000 }] }, CTX)
  assert.equal(p.agariYameDisponivel, undefined)
})

teste('prorrogação: sem ninguém no retorno, entra na rodada seguinte e acaba ao chegar', () => {
  const config = alterarConfig(BASE, { tipoPartida: 'leste', prorrogacao: true, agariYame: false })
  let p = nova(config)
  for (let i = 0; i < 4; i += 1) p = passarDealer(p)
  assert.equal(p.fim, undefined)
  assert.equal(p.placar.rodadaVento, 'sul')
  assert.equal(p.placar.rodadaNumero, 1)
  p = registrarRon(p, { pagador: 2, vencedores: [{ cadeira: 3, pontos: 8000 }] }, CTX)
  assert.equal(p.fim, 'retorno')
})

teste('prorrogação sem oka: a meta é separada do retorno', () => {
  // Clube: retorno 25.000 (sem oka), meta 30.000. Todos com 25.000 não fecham a meta.
  const config = alterarConfig(configDoPreset('padrao'), { agariYame: false })
  assert.equal(config.pontosRetorno, 25000)
  assert.equal(config.metaProrrogacao, 30000)
  let p = nova(config)
  for (let i = 0; i < 4; i += 1) p = passarDealer(p)
  assert.equal(p.fim, undefined)
  assert.equal(p.placar.rodadaVento, 'sul')
  p = registrarRon(p, { pagador: 2, vencedores: [{ cadeira: 3, pontos: 8000 }] }, CTX)
  assert.equal(p.fim, 'retorno')
})

teste('prorrogação: alguém já no retorno encerra na última mão', () => {
  const config = alterarConfig(BASE, { tipoPartida: 'leste', prorrogacao: true, agariYame: false })
  let p = registrarRon(nova(config), { pagador: 2, vencedores: [{ cadeira: 1, pontos: 12000 }] }, CTX)
  for (let i = 0; i < 2; i += 1) p = passarDealer(p)
  assert.equal(passarDealer(p).fim, 'ultimaMao')
})

teste('desfazer volta o placar e limpa o fim', () => {
  const inicial = nova()
  const p = registrarRon(inicial, { pagador: 2, vencedores: [{ cadeira: 1, pontos: 32000 }] }, CTX)
  const desfeita = desfazer(p)
  assert.deepEqual(desfeita.placar, inicial.placar)
  assert.equal(desfeita.fim, undefined)
  assert.equal(desfeita.eventos.length, 0)
  assert.equal(desfazer(inicial), inicial)
})

teste('resultado com uma e oka: soma das finais fecha em zero', () => {
  let p = nova()
  p = registrarRon(p, { pagador: 2, vencedores: [{ cadeira: 1, pontos: 12000 }] }, CTX)
  const r = calcularResultado(p)
  assert.deepEqual(r.map((l) => l.cadeira), [1, 0, 3, 2])
  assert.equal(r[0].colocacao, 1)
  assert.equal(r[0].uma, 15)
  assert.equal(r[0].oka, 20)
  assert.equal(r[0].final, 42)
  assert.equal(r.reduce((total, l) => total + l.final, 0), 0)
})

teste('empate divide a uma e a oka e dá a mesma colocação', () => {
  const r = calcularResultado(nova())
  assert.deepEqual(r.map((l) => l.colocacao), [1, 1, 1, 1])
  assert.ok(r.every((l) => l.uma === 0 && l.oka === 5 && l.final === 0))
})

teste('palitos que sobram: 1º leva ou se perdem', () => {
  const p = declararRiichi(nova(), 1, CTX)
  const r = calcularResultado(p)
  // Três empatados em 1º dividem o palito, arredondado para baixo em centenas.
  assert.equal(r.filter((l) => l.pontosBrutos === 25300).length, 3)
  const wrc = calcularResultado(declararRiichi(nova(configDoPreset('wrc')), 1, CTX))
  assert.deepEqual(wrc.map((l) => l.pontosBrutos).sort((a, b) => a - b), [29000, 30000, 30000, 30000])
  const unico = registrarRon(nova(), { pagador: 2, vencedores: [{ cadeira: 1, pontos: 1000 }] }, CTX)
  const comPalito = calcularResultado(declararRiichi(unico, 3, CTX))
  assert.equal(comPalito[0].pontosBrutos, 27000)
})

teste('diferença de pontos em relação a cada um', () => {
  const p = registrarRon(nova(), { pagador: 2, vencedores: [{ cadeira: 1, pontos: 1000 }] }, CTX)
  assert.deepEqual(diferencasDePontos(p.placar, 2), [
    { cadeira: 0, diferenca: -1000 },
    { cadeira: 1, diferenca: -2000 },
    { cadeira: 3, diferenca: -1000 },
  ])
})

teste('timer: primeiro toque conta, próximo passa, zera e continua sinalizando', () => {
  let vez = vezInicial(2, 30)
  assert.equal(segundosRestantes(vez, 99999), 30)
  vez = tocarTimer(vez, 30, 1000)
  assert.equal(vez.cadeira, 2)
  assert.equal(segundosRestantes(vez, 11000), 20)
  assert.equal(tempoEsgotado(vez, 11000), false)
  assert.equal(segundosRestantes(vez, 99000), 0)
  assert.equal(tempoEsgotado(vez, 99000), true)
  const passada = tocarTimer(vez, 30, 99000)
  assert.equal(passada.cadeira, 3)
  assert.equal(segundosRestantes(passada, 99000), 30)
  assert.equal(tocarTimer(passada, 30, 100000).cadeira, 0)
})

teste('timer: pausa guarda o que faltava; "é a vez dele" pula direto', () => {
  let vez = tocarTimer(vezInicial(0, 60), 60, 0)
  vez = pausarVez(vez, 10000)
  assert.equal(segundosRestantes(vez, 500000), 50)
  vez = retomarVez(vez, 500000)
  assert.equal(segundosRestantes(vez, 505000), 45)
  assert.equal(passarVezPara(2, 60, 0).cadeira, 2)
})

teste('toda mão nova começa no dealer, parada', () => {
  const p = registrarTsumo(nova(), { vencedor: 1, pagamentoDealer: 1000, pagamentoNaoDealer: 500 }, CTX)
  assert.equal(p.vez.cadeira, 1)
  assert.equal(p.vez.comecou, false)
  assert.equal(p.vez.contandoDesde, null)
})

teste('dados: parede pela soma e valores de 1 a 6', () => {
  assert.deepEqual([1, 5, 9].map(paredeDaSoma), ['dealer', 'dealer', 'dealer'])
  assert.deepEqual([2, 6, 10].map(paredeDaSoma), ['direita', 'direita', 'direita'])
  assert.deepEqual([3, 7, 11].map(paredeDaSoma), ['frente', 'frente', 'frente'])
  assert.deepEqual([4, 8, 12].map(paredeDaSoma), ['esquerda', 'esquerda', 'esquerda'])
  const sequencia = [0.34, 0.7]
  const r = jogarDados(() => sequencia.shift() ?? 0)
  assert.deepEqual(r, { dado1: 3, dado2: 5, soma: 8, parede: 'esquerda' })
  assert.equal(jogarDados(() => 0.9999).soma, 12)
  assert.equal(jogarDados(() => 0).soma, 2)
})

teste('números de cada parede: Leste 1, 5 e 9; Norte 4, 8 e 12', () => {
  assert.deepEqual(numerosDaParede(0), [1, 5, 9])
  assert.deepEqual(numerosDaParede(1), [2, 6, 10])
  assert.deepEqual(numerosDaParede(2), [3, 7, 11])
  assert.deepEqual(numerosDaParede(3), [4, 8, 12])
})

teste('Centerpiece simples: dealer, renchan, honba e virada de rodada', () => {
  let e = repetirDealer(SIMPLES_INICIAL)
  assert.equal(e.honba, 1)
  assert.equal(e.cadeiraDealer, 0)
  e = proximoDealer(e)
  assert.deepEqual(e, { cadeiraDealer: 1, rodadaVento: 'leste', rodadaNumero: 2, honba: 0, timerVez: 30 })
  assert.equal(ajustarHonba(e, -1).honba, 0)
  for (let i = 0; i < 3; i += 1) e = proximoDealer(e)
  assert.equal(e.rodadaVento, 'sul')
  assert.equal(e.rodadaNumero, 1)
  assert.equal(e.cadeiraDealer, 0)
  assert.deepEqual(normalizarSimples({ cadeiraDealer: 9 }), SIMPLES_INICIAL)
})

teste('Centerpiece simples: timer de 30 s por padrão, também no estado salvo antes dele', () => {
  const antigo = { cadeiraDealer: 2, rodadaVento: 'sul', rodadaNumero: 3, honba: 1 }
  assert.deepEqual(normalizarSimples(antigo), { ...antigo, timerVez: 30 })
  assert.equal(normalizarSimples({ ...antigo, timerVez: 60 }).timerVez, 60)
  assert.equal(normalizarSimples({ ...antigo, timerVez: 45 }).timerVez, 30)
  // Quem desligou o timer continua com ele desligado.
  assert.equal(normalizarSimples({ ...antigo, timerVez: 0 }).timerVez, 0)
  assert.equal(proximoDealer({ ...SIMPLES_INICIAL, timerVez: 30 }).timerVez, 30)
  assert.equal(repetirDealer({ ...SIMPLES_INICIAL, timerVez: 90 }).timerVez, 90)
})

const mesaAntiga = {
  iniciada: true,
  jogadores: [
    { id: '1', nome: 'Ana', pontos: 22500, vento: 'norte', riichi: false, posicao: 'direita' },
    { id: '2', nome: 'Bia', pontos: 31700, vento: 'leste', riichi: false, posicao: 'topo' },
    { id: '3', nome: 'Caio', pontos: 22900, vento: 'sul', riichi: false, posicao: 'esquerda' },
    { id: '4', nome: 'Dani', pontos: 22900, vento: 'oeste', riichi: false, posicao: 'baixo' },
  ],
  rodadaVento: 'leste',
  rodadaNumero: 2,
  honba: 0,
  riichiSticks: 0,
  pontosIniciais: 25000,
  historico: [
    {
      descricao: 'Tsumo',
      jogadores: [
        { nome: 'Ana', pontos: 26500, vento: 'leste' },
        { nome: 'Bia', pontos: 23500, vento: 'sul' },
        { nome: 'Caio', pontos: 25000, vento: 'oeste' },
        { nome: 'Dani', pontos: 25000, vento: 'norte' },
      ],
      rodadaVento: 'leste',
      rodadaNumero: 1,
      honba: 1,
      riichiSticks: 0,
    },
  ],
}

function migrar(mesa: unknown) {
  let n = 0
  return migrarMesaAntiga(
    JSON.stringify(mesa),
    (nomes) => nomes.map((nome) => `id-${nome}`),
    { gerarId: () => `g${(n += 1)}`, agora: CTX.agora },
  )
}

teste('migração: mesa antiga vira partida sem perder pontos, e o Desfazer funciona', () => {
  const p = migrar(mesaAntiga)
  assert.ok(p)
  assert.equal(p.assentos[0].jogadorId, 'id-Bia')
  assert.equal(p.assentos[1].jogadorId, 'id-Caio')
  assert.equal(p.placar.cadeiraDealer, 0)
  assert.equal(p.placar.pontos[0], 31700)
  assert.equal(somaPontos(p.placar), 100000)
  assert.equal(p.eventos.length, 1)
  assert.equal(p.eventos[0].tipo, 'legado')
  assert.equal(p.eventos[0].variacao[0], 8200)
  const desfeita = desfazer(p)
  assert.equal(desfeita.placar.pontos[3], 26500)
  assert.equal(desfeita.placar.cadeiraDealer, 3)
  assert.equal(desfeita.placar.honba, 1)
})

teste('migração: mesa não iniciada, inválida ou ilegível não vira partida', () => {
  assert.equal(migrar({ iniciada: false }), null)
  assert.equal(migrar({ iniciada: true, jogadores: [] }), null)
  assert.equal(migrarMesaAntiga('{quebrado', () => [], { gerarId: () => '', agora: '' }), null)
  assert.equal(migrarMesaAntiga(null, () => [], { gerarId: () => '', agora: '' }), null)
})

teste('migração: pontos iniciais diferentes viram Personalizado', () => {
  assert.equal(migrar({ ...mesaAntiga, pontosIniciais: 30000 })?.config.preset, 'personalizado')
  assert.equal(migrar(mesaAntiga)?.config.tipoPartida, 'hanchan')
})

teste('a mesa gira ao contrário da tela e começa reta', () => {
  assert.equal(giroDaMesa(0, 0), 0)
  assert.equal(giroDaMesa(0, 90), 270)
  assert.equal(giroDaMesa(0, 270), 90)
  assert.equal(giroDaMesa(90, 90), 0)
  assert.equal(giroDaMesa(90, 0), 90)
  assert.equal(giroDaMesa(90, 270), 180)
})


teste('histórico de ações guarda o desfeito riscado e o próprio desfazer', () => {
  let p = nova()
  const ron = registrarRon(p, { pagador: 2, vencedores: [{ cadeira: 1, pontos: 7700 }] }, { id: 'e1', agora: 'a' })
  p = anotarHistorico(p, ron, 'a')
  assert.equal(historicoDe(p).length, 1)
  assert.equal(historicoDe(p)[0].variacao?.[1], 7700)
  p = anotarHistorico(p, desfazer(p), 'b')
  const linhas = historicoDe(p)
  assert.deepEqual(linhas.map((linha) => linha.tipo), ['ron', 'desfazer'])
  assert.equal(linhas[0].desfeita, true)
  assert.equal(linhas[1].alvo, 'ron')
  assert.equal(p.eventos.length, 0)
})


teste('Paarenchan: conta as vitórias seguidas do mesmo jogador e anota no histórico', () => {
  let p = nova()
  for (let mao = 1; mao <= 8; mao += 1) {
    const depois = registrarTsumo(p, { vencedor: 0, pagamentoDealer: 0, pagamentoNaoDealer: 500 }, { id: `t${mao}`, agora: 'a' })
    p = anotarPaarenchan(p, anotarHistorico(p, depois, 'a'), 1, 'a')
    assert.equal(sequenciaPaarenchan(p, 1)?.quantas, mao)
  }
  assert.equal(historicoDe(p).at(-1)?.tipo, 'paarenchan')
  assert.equal(sequenciaPaarenchan(p, 3)?.quantas, 8)
})

// ─── Pao ─────────────────────────────────────────────────────────────────────

/** Leva a mesa ao dealer 0 com o honba pedido, sem mexer nos pontos. */
const comHonba = (honba: number, palitos = 0): Partida => {
  const p = nova()
  return { ...p, placar: { ...p.placar, honba, palitos } }
}
const ganhos = (antes: Partida, depois: Partida) => pontos(depois).map((valor, indice) => valor - pontos(antes)[indice])

teste('pao no tsumo do dealer: o responsável paga tudo, com o honba', () => {
  const antes = comHonba(1)
  const dados = { vencedor: 0, pagamentoDealer: 0, pagamentoNaoDealer: 16100, yakuman: 1, pao: { responsavel: 2, yakuman: 1 } } as const
  const depois = registrarTsumo(antes, dados, CTX)
  assert.deepEqual(ganhos(antes, depois), [48300, 0, -48300, 0])
  assert.deepEqual(depois.eventos.at(-1)?.detalhe?.pao, [{ vencedor: 0, responsavel: 2, yakuman: 1 }])
  assert.equal(depois.placar.honba, 2)
  assert.equal(depois.placar.cadeiraDealer, 0)
})

teste('pao no ron do dealer em outra pessoa: metade cada, honba de quem descartou', () => {
  const antes = comHonba(1)
  const vencedores = [{ cadeira: 0, pontos: 48300, yakuman: 1, pao: { responsavel: 2, yakuman: 1 } }] as const
  const depois = registrarRon(antes, { pagador: 1, vencedores: [...vencedores] }, CTX)
  assert.deepEqual(ganhos(antes, depois), [48300, -24300, -24000, 0])
  // Deal-in continua só de quem descartou.
  assert.equal(depois.eventos.at(-1)?.detalhe?.pagador, 1)
})

teste('pao com dois yakuman e um alimentado: o outro é pago normalmente', () => {
  const antes = comHonba(1)
  const pao = { responsavel: 2, yakuman: 1 } as const
  const tsumo = registrarTsumo(antes, { vencedor: 0, pagamentoDealer: 0, pagamentoNaoDealer: 32100, yakuman: 2, pao }, CTX)
  assert.deepEqual(ganhos(antes, tsumo), [96300, -16100, -64100, -16100])
  const ron = registrarRon(antes, { pagador: 1, vencedores: [{ cadeira: 0, pontos: 96300, yakuman: 2, pao }] }, CTX)
  assert.deepEqual(ganhos(antes, ron), [96300, -72300, -24000, 0])
})

teste('pao de quem não é dealer: 32.000 no tsumo e 16.000 cada no ron', () => {
  const antes = nova()
  const pao = { responsavel: 3, yakuman: 1 } as const
  const tsumo = registrarTsumo(antes, { vencedor: 1, pagamentoDealer: 16000, pagamentoNaoDealer: 8000, yakuman: 1, pao }, CTX)
  assert.deepEqual(ganhos(antes, tsumo), [0, 32000, 0, -32000])
  const ron = registrarRon(antes, { pagador: 2, vencedores: [{ cadeira: 1, pontos: 32000, yakuman: 1, pao }] }, CTX)
  assert.deepEqual(ganhos(antes, ron), [0, 32000, -16000, -16000])
})

teste('pao que não vale: responsável é quem descartou, ou a mão não é yakuman', () => {
  const antes = comHonba(1)
  const ron = (extra: object) =>
    registrarRon(antes, { pagador: 1, vencedores: [{ cadeira: 0, pontos: 48300, yakuman: 1, ...extra }] }, CTX)
  assert.deepEqual(ron({ pao: { responsavel: 1, yakuman: 1 } }), ron({}))
  assert.deepEqual(ron({ yakuman: 0, pao: { responsavel: 2, yakuman: 1 } }), ron({ yakuman: 0 }))
  assert.equal('pao' in (ron({}).eventos.at(-1)?.detalhe ?? {}), false)
})

teste('pao com varetas na mesa e ron duplo: só a mão com pao divide', () => {
  const antes = comHonba(1, 2)
  const depois = registrarRon(
    antes,
    {
      pagador: 1,
      vencedores: [
        { cadeira: 0, pontos: 48300, yakuman: 1, pao: { responsavel: 2, yakuman: 1 } },
        { cadeira: 3, pontos: 8300 },
      ],
    },
    CTX,
  )
  assert.equal(ganhos(antes, depois)[1], -24300 - 8300)
  assert.equal(ganhos(antes, depois)[2], -24000)
  assert.equal(ganhos(antes, depois).reduce((a, b) => a + b, 0), 2000)
  assert.equal(soma(depois), soma(antes))
  assert.deepEqual(depois.eventos.at(-1)?.detalhe?.pao?.map(({ vencedor }) => vencedor), [0])
  assert.deepEqual(pontos(desfazer(depois)), pontos(antes))
})

teste('pao: a conta da confirmação é a do registro, e o honba mudado na calculadora vale', () => {
  const antes = comHonba(1)
  const pao = { responsavel: 2, yakuman: 1 } as const
  const tsumo = { vencedor: 0, pagamentoDealer: 0, pagamentoNaoDealer: 16100, yakuman: 1, pao } as const
  assert.deepEqual(Object.values(variacaoDoTsumo(antes, tsumo)), ganhos(antes, registrarTsumo(antes, tsumo, CTX)))
  const ron = variacaoDoRon(antes, 1, { cadeira: 0, pontos: 48900, yakuman: 1, honba: 3, pao })
  assert.deepEqual(Object.values(ron), [48900, -24900, -24000, 0])
})

teste('pao aparece no histórico de ações e sobrevive ao JSON', () => {
  const antes = nova()
  const depois = registrarRon(
    antes,
    { pagador: 2, vencedores: [{ cadeira: 1, pontos: 32000, yakuman: 1, pao: { responsavel: 3, yakuman: 1 } }] },
    CTX,
  )
  assert.deepEqual(historicoDe(anotarHistorico(antes, depois, 'a')).at(-1)?.pao, [3])
  assert.deepEqual(JSON.parse(JSON.stringify(depois)).eventos.at(-1).detalhe.pao, [{ vencedor: 1, responsavel: 3, yakuman: 1 }])
})

// ─── Chombo e penalidade do juiz no resultado final ──────────────────────────

const EMA = configDoPreset('ema')
function manual(penalidades: Penalidade[], extra: { config?: ConfigMesa; saidas?: (0 | 1 | 2 | 3)[] } = {}) {
  const config = extra.config ?? EMA
  return criarPartidaManual(
    'm',
    config,
    {
      jogadorIds: IDS,
      nomes: IDS,
      pontos: [45000, 35000, 25000, 15000],
      pontosPartida: 30000,
      pontosRetorno: 30000,
      uma: config.uma,
      saidas: extra.saidas,
      penalidades,
    },
    CTX.agora,
  )
}
const finaisDe = (p: Partida) => [...p.resultado!].sort((a, b) => a.cadeira - b.cadeira).map(({ final }) => final)
const chombo = (cadeira: 0 | 1 | 2 | 3, valor = 20): Penalidade => ({ cadeira, tipo: 'chombo', valor })

teste('penalidade: sem nenhuma, a partida é a mesma de antes', () => {
  assert.deepEqual(finaisDe(manual([])), [30, 10, -10, -30])
  assert.equal('penalidades' in manual([]), false)
})

teste('penalidade: chombo fixo ×1 e ×2 e juiz saem do final, sem mudar a colocação', () => {
  assert.deepEqual(finaisDe(manual([chombo(0)])), [10, 10, -10, -30])
  const duas = manual([chombo(0), chombo(0), { cadeira: 1, tipo: 'juiz', valor: 7.5, motivo: 'x' }])
  assert.deepEqual(finaisDe(duas), [-10, 2.5, -10, -30])
  assert.deepEqual(duas.resultado!.map(({ cadeira, colocacao }) => [cadeira, colocacao]), [[0, 1], [1, 2], [2, 3], [3, 4]])
  assert.deepEqual(duas.resultado!.map(({ multa }) => multa), [40, 7.5, 0, 0])
})

teste('penalidade: soma com a do W.O.', () => {
  const config = { ...EMA, saida: { ficaEmUltimo: true, penalidade: 5 } }
  const linha = manual([chombo(3), { cadeira: 3, tipo: 'juiz', valor: 10 }], { config, saidas: [3] }).resultado!.at(-1)!
  assert.equal(linha.multa, 35)
  assert.equal(linha.final, -65)
})

teste('penalidade: do formulário para a partida e de volta', () => {
  const digitadas = { a: { chombos: 2, juiz: '', motivo: '' }, c: { chombos: 0, juiz: '7,5', motivo: ' demora ' } }
  const lista = penalidadesDaMesa(digitadas, IDS, valorDoChombo(EMA))
  assert.deepEqual(lista, [chombo(0), chombo(0), { cadeira: 2, tipo: 'juiz', valor: 7.5, motivo: 'demora' }])
  const escrever = (valor: number) => String(valor).replace('.', ',')
  assert.deepEqual(digitarPenalidades(lista, IDS, escrever).a, digitadas.a)
  assert.deepEqual(digitarPenalidades(lista, IDS, escrever).c, { chombos: 0, juiz: '7,5', motivo: 'demora' })
  // Trocar de lugar leva a penalidade junto.
  assert.deepEqual(penalidadesDaMesa(digitadas, ['c', 'b', 'a', 'd'], 20).map(({ cadeira }) => cadeira), [0, 2, 2])
  // Quem saiu da mesa não leva penalidade para a partida.
  assert.deepEqual(penalidadesDaMesa(digitadas, ['b', 'd', null, null], 20), [])
})

teste('penalidade: Mangan reverso não desconta o chombo, só o juiz', () => {
  const clube = configDoPreset('padrao')
  assert.equal(valorDoChombo(clube), null)
  const digitadas = { a: { chombos: 3, juiz: '10', motivo: '' } }
  assert.deepEqual(penalidadesDaMesa(digitadas, IDS, valorDoChombo(clube)), [{ cadeira: 0, tipo: 'juiz', valor: 10 }])
})

teste('penalidade: o campo aceita até 999 com uma casa', () => {
  for (const bom of ['', '5', '20', '999', '7,', '7,5', '7.5']) assert.ok(valorDigitavel(bom), bom)
  for (const ruim of ['-5', '1000', '7,55', 'a', ',5']) assert.ok(!valorDigitavel(ruim), ruim)
})

teste('penalidade: − e + do juiz vão de 0 a 999 e aceitam o valor digitado', () => {
  assert.equal(somarAoJuiz('', 5, String), '5')
  assert.equal(somarAoJuiz('7,5', 5, String), '12.5')
  assert.equal(somarAoJuiz('5', -5, String), '')
  assert.equal(somarAoJuiz('2', -5, String), '')
  assert.equal(somarAoJuiz('998', 5, String), '999')
})

teste('penalidade: lista salva inválida não derruba nada', () => {
  assert.deepEqual(lerPenalidades(undefined), [])
  assert.deepEqual(lerPenalidades([null, { cadeira: 7, tipo: 'juiz', valor: 1 }, { cadeira: 1, tipo: 'x', valor: 1 }, chombo(1)]), [chombo(1)])
})

teste('penalidade: fica quando o mão a mão é podado, e corrigir traz o chombo da mesa', () => {
  const partida = manual([chombo(0)])
  assert.deepEqual(montarPartida(dividirPartida(partida).resumo).penalidades, [chombo(0)])
  const aoVivo = registrarChombo(criarPartida('p', EMA, IDS, CTX.agora), 2, CTX)
  assert.deepEqual(penalidadesDaPartida(aoVivo), [chombo(2)])
  assert.equal(calcularResultado(aoVivo).find(({ cadeira }) => cadeira === 2)?.multa, 20)
})

console.log(`Partida ok: ${testes} testes.`)
