import { classificarEspera, esperaBoa } from './esperas'
import { contar, ehTerminalOuHonra, existeNaVariante, indicePedra, TOTAL_TIPOS } from './pedras'
import { shantenContagem } from './shanten'
import type { CaminhoYaku, EntradaAnalise, FormaComplexa, LeituraDescarte, OpcaoDescarte, Pedra } from './tipos'

/**
 * Leitura da mão depois de cada descarte (Riichi Book 1, caps. 1 a 4, com texto
 * próprio): vai além de contar pedras úteis e diz que tenpai elas trazem, que
 * blocos complexos a mão guarda e que valor ela já tem. Camada só de leitura:
 * não muda o `analisarDescartes`.
 */

/** Compra que leva a espera ruim (kanchan, penchan, shanpon, tanki) vale meia pedra: o ryanmen aceita o dobro. */
const PESO_ESPERA_RUIM = 0.5

/** Assinaturas de contagem (do menor ao maior número, num naipe) de cada bloco complexo. */
const ASSINATURAS: Record<string, FormaComplexa> = {
  '10101': 'ryankan',
  '21': 'ryanmenMaisUm',
  '12': 'ryanmenMaisUm',
  '201': 'kanchanMaisUm',
  '102': 'kanchanMaisUm',
  '1111': 'nobetan',
  '121': 'nakabukure',
  '11101': 'sequenciaSalto',
  '10111': 'sequenciaSalto',
  '211': 'aryanmen',
  '112': 'aryanmen',
  '11111': 'sanmenchan',
}

/**
 * Blocos complexos da mão (cap. 1.3 e 1.4): cada pedaço de um naipe em que as
 * pedras ficam a até duas casas umas das outras. Só os pedaços cuja forma
 * inteira é um bloco conhecido ganham nome, para não inventar leitura.
 */
export function formasComplexas(contagem: number[]): { forma: FormaComplexa; pedras: Pedra[] }[] {
  const achadas: { forma: FormaComplexa; pedras: Pedra[] }[] = []
  for (let naipe = 0; naipe < 3; naipe++) {
    let numero = 0
    while (numero < 9) {
      if (contagem[naipe * 9 + numero] === 0) {
        numero++
        continue
      }
      const inicio = numero
      let fim = numero
      let proximo = numero + 1
      while (proximo < 9 && proximo - fim <= 2) {
        if (contagem[naipe * 9 + proximo] > 0) fim = proximo
        proximo++
      }
      const assinatura = contagem.slice(naipe * 9 + inicio, naipe * 9 + fim + 1).join('')
      let forma: FormaComplexa | undefined = ASSINATURAS[assinatura]
      // 112 e 889 não aceitam dos dois lados: é penchan mais um, não ryanmen mais um.
      if (forma === 'ryanmenMaisUm' && (inicio === 0 || fim === 8)) forma = 'penchanMaisUm'
      if (forma) {
        const pedras: Pedra[] = []
        for (let casa = inicio; casa <= fim; casa++) {
          for (let copia = 0; copia < contagem[naipe * 9 + casa]; copia++) pedras.push(`${casa + 1}${'mps'[naipe]}`)
        }
        achadas.push({ forma, pedras })
      }
      numero = fim + 1
    }
  }
  return achadas
}

/**
 * 1-shanten: para cada compra útil, o melhor tenpai que ela deixa (o descarte
 * que guarda mais pedras para bater, e no empate a espera boa). Devolve quantas
 * compras levam a espera boa, a média de pedras para bater e a aceitação pesada.
 */
function compraPorCompra(contagem: number[], melds: number, visiveis: number[], sanma: boolean) {
  let total = 0
  let boas = 0
  let somaVencedoras = 0
  let ponderada = 0
  for (let compra = 0; compra < TOTAL_TIPOS; compra++) {
    if (contagem[compra] >= 4 || !existeNaVariante(compra, sanma)) continue
    contagem[compra]++
    if (shantenContagem(contagem, melds) === 0) {
      const restantes = Math.max(0, 4 - visiveis[compra])
      // A pedra comprada sai do muro: conta como visível nas pedras para bater.
      visiveis[compra]++
      let melhorVencedoras = -1
      let melhorBoa = false
      for (let descarte = 0; descarte < TOTAL_TIPOS; descarte++) {
        if (contagem[descarte] === 0) continue
        contagem[descarte]--
        if (shantenContagem(contagem, melds) === 0) {
          const espera = classificarEspera(contagem, melds, sanma)
          if (espera) {
            const vencedoras = espera.pedras.reduce((soma, pedra) => soma + Math.max(0, 4 - visiveis[indicePedra(pedra)]), 0)
            const boa = esperaBoa(espera)
            if (vencedoras > melhorVencedoras || (vencedoras === melhorVencedoras && boa && !melhorBoa)) {
              melhorVencedoras = vencedoras
              melhorBoa = boa
            }
          }
        }
        contagem[descarte]++
      }
      visiveis[compra]--
      total += restantes
      if (melhorBoa) boas += restantes
      somaVencedoras += restantes * Math.max(0, melhorVencedoras)
      ponderada += restantes * (melhorBoa ? 1 : PESO_ESPERA_RUIM)
    }
    contagem[compra]--
  }
  return { total, boas, ponderada, esperaMedia: total > 0 ? somaVencedoras / total : 0 }
}

/** Yaku que a mão já mostra depois do descarte (cap. 3 e 4). Só o que dá para ver sem adivinhar. */
function caminhosDeYaku(contagem: number[], entrada: EntradaAnalise): CaminhoYaku[] {
  const pedrasMelds = entrada.melds.flatMap((meld) => meld.pedras.map(indicePedra))
  const todas = [...contagem]
  for (const indice of pedrasMelds) todas[indice]++
  const caminhos: CaminhoYaku[] = []

  if (todas.every((quantidade, indice) => quantidade === 0 || !ehTerminalOuHonra(indice))) caminhos.push('tanyao')

  const valor = new Set(entrada.pedrasValor.map(indicePedra))
  if ([...valor].some((indice) => todas[indice] >= 3)) caminhos.push('yakuhaiPronto')
  else if ([...valor].some((indice) => todas[indice] === 2)) caminhos.push('yakuhaiPar')

  const totalPedras = todas.reduce((soma, quantidade) => soma + quantidade, 0)
  const honras = todas.slice(27).reduce((soma, quantidade) => soma + quantidade, 0)
  const porNaipe = [0, 1, 2].map((naipe) => todas.slice(naipe * 9, naipe * 9 + 9).reduce((soma, quantidade) => soma + quantidade, 0))
  const maior = Math.max(...porNaipe)
  // Um naipe (com ou sem honras) tomando a mão: pronto sem pedra de fora, perto com até três de fora.
  const fora = totalPedras - maior - honras
  if (maior >= 5 && maior + honras >= 10) {
    if (fora === 0) caminhos.push(honras === 0 ? 'chinitsu' : 'honitsu')
    else if (fora <= 3) caminhos.push('honitsuPerto')
  }

  return caminhos
}

function contarDoras(contagem: number[], entrada: EntradaAnalise, maoSemDescarte: Pedra[]): number {
  const doras = entrada.doras.map(indicePedra)
  const melds = entrada.melds.flatMap((meld) => meld.pedras)
  const todasPedras = [...maoSemDescarte, ...melds]
  const porIndicador = doras.reduce((soma, dora) => soma + contagem[dora] + melds.filter((pedra) => indicePedra(pedra) === dora).length, 0)
  const akas = todasPedras.filter((pedra) => pedra[0] === '0').length
  return porIndicador + akas
}

/** Visíveis como no ranking: mão, melds, indicadores e todos os rios. */
export function visiveisDaEntrada(entrada: EntradaAnalise): number[] {
  return contar([
    ...entrada.mao,
    ...entrada.melds.flatMap((meld) => meld.pedras),
    ...entrada.indicadoresDora,
    ...entrada.descartesProprios,
    ...entrada.descartesOutros,
  ])
}

/** Leitura da mão já sem o descarte (13 pedras − 3 por meld). */
function lerContagem(contagem: number[], entrada: EntradaAnalise, maoSemDescarte: Pedra[], visiveis: number[]): LeituraDescarte {
  const nMelds = entrada.melds.length
  const sanma = entrada.sanma ?? false
  const leitura: LeituraDescarte = {
    formas: formasComplexas(contagem),
    caminhos: caminhosDeYaku(contagem, entrada),
    doras: contarDoras(contagem, entrada, maoSemDescarte),
  }
  const shanten = shantenContagem(contagem, nMelds)
  if (shanten === 0) {
    const espera = classificarEspera(contagem, nMelds, sanma)
    leitura.paraBater = espera?.pedras.reduce((soma, pedra) => soma + Math.max(0, 4 - visiveis[indicePedra(pedra)]), 0) ?? 0
  } else if (shanten === 1) {
    const conta = compraPorCompra(contagem, nMelds, [...visiveis], sanma)
    leitura.pedrasBoas = conta.boas
    leitura.aceitacaoPesada = conta.ponderada
    leitura.esperaMedia = Math.round(conta.esperaMedia * 10) / 10
  }
  return leitura
}

/** Lê uma opção de descarte. A pedra descartada vai para o rio e segue visível. */
export function lerOpcao(entrada: EntradaAnalise, opcao: Pick<OpcaoDescarte, 'pedra'>, visiveis = visiveisDaEntrada(entrada)): LeituraDescarte {
  const contagem = contar(entrada.mao)
  contagem[indicePedra(opcao.pedra)]--
  const posicao = entrada.mao.indexOf(opcao.pedra)
  return lerContagem(contagem, entrada, entrada.mao.filter((_, i) => i !== posicao), visiveis)
}

/** Mão do Aprender: fechada, sem rios nem dora, e os dragões como pedras de valor. */
export function entradaDaMao(mao: Pedra[]): EntradaAnalise {
  return {
    mao,
    melds: [],
    indicadoresDora: [],
    doras: [],
    descartesProprios: [],
    descartesOutros: [],
    pedrasValor: ['5z', '6z', '7z'],
    alvo: 'eficiencia',
    prioridade: 'velocidade',
  }
}

/** Leitura de uma mão de 13 pedras, antes da compra (Contar shanten, Esperas e Pedras úteis). */
export function lerMaoTreze(mao: Pedra[]): LeituraDescarte {
  const entrada = entradaDaMao(mao)
  return lerContagem(contar(mao), entrada, mao, visiveisDaEntrada(entrada))
}
