/**
 * Grades de várias rodadas com ventos fixos: cada jogador tem um vento por rodada
 * (`classe`) e cada mesa leva um jogador de cada vento. Duas formas, as mesmas dos
 * artigos sobre o "social golfer problem":
 * - construção sem nenhum encontro repetido, quando a matemática permite;
 * - busca local (busca tabu): parte de uma grade válida e troca dois jogadores do mesmo
 *   vento entre mesas da mesma rodada enquanto as repetições caem.
 * Nunca muda o vento de ninguém. Trabalha com índices (0 a n-1) para ser rápida no
 * celular. Sem tela e sem domínio.
 */
import { embaralhar, inteiroAleatorioSeguro, type InteiroAleatorio } from './aleatorio'

/** Dupla pela 3ª vez pesa muito mais que mais uma dupla repetida. */
const PESO_TERCEIRA_VEZ = 50

export interface PedidoDeBusca {
  jogadores: number
  rodadas: number
  porMesa: number
  /** `classe(rodada, jogador)`: o vento dele naquela rodada (0 a porMesa-1). */
  classe: (rodada: number, jogador: number) => number
  /** Limite de trocas avaliadas por busca. */
  orcamento?: number
  /** `performance.now()` em que a busca para, mesmo sem acabar o orçamento. */
  prazo?: number
  aleatorio?: InteiroAleatorio
}

export interface ResultadoDaBusca {
  /** Por rodada, os jogadores mesa a mesa (`porMesa` seguidos por mesa), na ordem do vento. */
  rodadas: Int32Array[]
  /** 0: nenhuma dupla repetida. */
  custo: number
}

const custoDaDupla = (vezes: number) => (vezes <= 1 ? 0 : vezes - 1 + PESO_TERCEIRA_VEZ * (vezes - 2))
/** Quanto muda o custo quando a dupla passa de `vezes` para `vezes + passo`. */
const variacao = (vezes: number, passo: 1 | -1) => custoDaDupla(vezes + passo) - custoDaDupla(vezes)

export function buscarRodadas(pedido: PedidoDeBusca): ResultadoDaBusca {
  const { jogadores: n, rodadas: total, porMesa, classe } = pedido
  const aleatorio = pedido.aleatorio ?? inteiroAleatorioSeguro
  const vagas = Math.floor(n / porMesa) * porMesa
  const juntos = new Uint16Array(n * n)

  // lugar[r][vaga] = jogador. A mesa t recebe, em cada vento, o t-ésimo daquele vento.
  const lugar = Array.from({ length: total }, (_, r) => {
    const vagasDaRodada = new Int32Array(vagas)
    const porVento = Array.from({ length: porMesa }, () => [] as number[])
    for (let j = 0; j < n; j++) porVento[classe(r, j)].push(j)
    porVento.forEach((lista, vento) =>
      embaralhar(lista, aleatorio).forEach((j, t) => (vagasDaRodada[t * porMesa + vento] = j)),
    )
    return vagasDaRodada
  })

  let custo = 0
  const juntar = (um: number, outro: number, passo: 1 | -1) => {
    const antes = juntos[um * n + outro]
    custo += variacao(antes, passo)
    juntos[um * n + outro] = antes + passo
    juntos[outro * n + um] = antes + passo
  }
  for (const rodada of lugar) {
    for (let inicio = 0; inicio < vagas; inicio += porMesa) {
      for (let a = 0; a < porMesa; a++) {
        for (let b = a + 1; b < porMesa; b++) juntar(rodada[inicio + a], rodada[inicio + b], 1)
      }
    }
  }

  /** Quanto o custo muda trocando de mesa quem está nas vagas `va` e `vb` da rodada. */
  const avaliarTroca = (rodada: Int32Array, va: number, vb: number) => {
    const a = rodada[va]
    const b = rodada[vb]
    const ta = va - (va % porMesa)
    const tb = vb - (vb % porMesa)
    let delta = 0
    for (let k = 0; k < porMesa; k++) {
      const x = rodada[ta + k]
      const y = rodada[tb + k]
      if (x !== a) delta += variacao(juntos[a * n + x], -1) + variacao(juntos[b * n + x], 1)
      if (y !== b) delta += variacao(juntos[b * n + y], -1) + variacao(juntos[a * n + y], 1)
    }
    return delta
  }

  const trocar = (rodada: Int32Array, va: number, vb: number) => {
    const a = rodada[va]
    const b = rodada[vb]
    const ta = va - (va % porMesa)
    const tb = vb - (vb % porMesa)
    for (let k = 0; k < porMesa; k++) {
      const x = rodada[ta + k]
      const y = rodada[tb + k]
      if (x !== a) {
        juntar(a, x, -1)
        juntar(b, x, 1)
      }
      if (y !== b) {
        juntar(b, y, -1)
        juntar(a, y, 1)
      }
    }
    rodada[va] = b
    rodada[vb] = a
  }

  /** O jogador da vaga está numa dupla repetida. */
  const emConflito = (rodada: Int32Array, vaga: number) => {
    const j = rodada[vaga]
    const inicio = vaga - (vaga % porMesa)
    for (let k = 0; k < porMesa; k++) {
      const x = rodada[inicio + k]
      if (x !== j && juntos[j * n + x] > 1) return true
    }
    return false
  }

  const orcamento = pedido.orcamento ?? 60_000
  const tabu = Array.from({ length: total }, () => new Int32Array(n))
  let melhorCusto = custo
  let melhor = lugar.map((rodada) => rodada.slice())
  let avaliadas = 0
  let passo = 0

  while (custo > 0 && avaliadas < orcamento) {
    passo++
    if (pedido.prazo !== undefined && (passo & 255) === 0 && performance.now() > pedido.prazo) break
    // Um jogador em conflito, ao acaso.
    let r = -1
    let va = -1
    for (let tentativa = 0; tentativa < total * vagas && r < 0; tentativa++) {
      const rr = aleatorio(total)
      const vv = aleatorio(vagas)
      if (emConflito(lugar[rr], vv)) {
        r = rr
        va = vv
      }
    }
    if (r < 0) break

    const rodada = lugar[r]
    let melhorTroca = -1
    let melhorDelta = Infinity
    let empates = 0
    // Mesmo vento (mesma posição na mesa), em outra mesa.
    for (let vb = va % porMesa; vb < vagas; vb += porMesa) {
      if (vb === va) continue
      avaliadas++
      const delta = avaliarTroca(rodada, va, vb)
      if (tabu[r][rodada[vb]] > passo && custo + delta >= melhorCusto) continue
      if (delta < melhorDelta) {
        melhorDelta = delta
        melhorTroca = vb
        empates = 1
      } else if (delta === melhorDelta && aleatorio(++empates) === 0) {
        melhorTroca = vb
      }
    }
    if (melhorTroca < 0) continue

    const a = rodada[va]
    const b = rodada[melhorTroca]
    trocar(rodada, va, melhorTroca)
    // Quem acabou de mudar não volta logo: evita andar em círculo.
    tabu[r][a] = passo + 4 + aleatorio(8)
    tabu[r][b] = passo + 4 + aleatorio(8)
    if (custo < melhorCusto) {
      melhorCusto = custo
      melhor = lugar.map((vagasDaRodada) => vagasDaRodada.slice())
    }
  }

  return { rodadas: melhor, custo: melhorCusto }
}

/**
 * Grade sem nenhum encontro repetido por construção (desenho transversal, a partir de
 * quadrados latinos ortogonais): com k mesas, k sem fator 2 nem 3, o jogador x do
 * grupo g senta na rodada r na mesa (x − g·r) mod k, no vento (r + g) mod 4. Dois de
 * grupos diferentes só se encontram uma vez em k rodadas, e os do mesmo grupo nunca.
 * Devolve null fora desses casos.
 */
export function gradeSemRepeticao(
  grupoDe: readonly number[],
  posicaoNoGrupo: readonly number[],
  rodadas: number,
): Int32Array[] | null {
  const porMesa = 4
  const n = grupoDe.length
  const k = n / porMesa
  if (!Number.isInteger(k) || k < 5 || k % 2 === 0 || k % 3 === 0 || rodadas > k) return null
  return Array.from({ length: rodadas }, (_, r) => {
    const lugar = new Int32Array(n)
    for (let j = 0; j < n; j++) {
      const g = grupoDe[j]
      const mesa = (((posicaoNoGrupo[j] - g * r) % k) + k) % k
      lugar[mesa * porMesa + ((r + g) % porMesa)] = j
    }
    return lugar
  })
}
