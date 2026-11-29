/**
 * Procura com calma a melhor grade All Leste de 4 rodadas para os tamanhos pequenos e
 * grava em `gradesProntas.json`. Só fica a de critérios melhores (os mesmos do sorteio).
 * Uso: npm run gerar:grades (SEGUNDOS por tamanho, padrão 100).
 */
import { writeFileSync } from 'node:fs'
import { buscarRodadas } from '../src/compartilhado/sorteio/buscaLocal'
import { avaliarGrade } from '../src/dominios/torneio/logica/formatos/rodizio/qualidade'
import { gerarGrade } from '../src/dominios/torneio/logica/formatos/rodizio/sorteio'
import type { Rodada } from '../src/dominios/torneio/logica/formatos/rodizio/tipos'

const VENTOS = ['Leste', 'Sul', 'Oeste', 'Norte'] as const
const TAMANHOS = [8, 12, 16, 24]
const ARQUIVO = 'src/dominios/torneio/logica/formatos/rodizio/gradesProntas.json'

const melhorQue = (um: readonly number[], outro: readonly number[]) => {
  const indice = um.findIndex((valor, k) => valor !== outro[k])
  return indice >= 0 && um[indice] < outro[indice]
}

const saida: Record<number, number[][][]> = {}
for (const n of TAMANHOS) {
  const ids = Array.from({ length: n }, (_, indice) => String(indice))
  let melhor: { rodadas: Rodada[]; criterios: readonly number[] } | null = null
  const fim = performance.now() + Number(process.env.SEGUNDOS ?? 100) * 1000
  let tentativas = 0
  while (performance.now() < fim) {
    tentativas++
    let rodadas: Rodada[]
    if (tentativas % 2) {
      rodadas = gerarGrade(ids, 4).rodadas
    } else {
      const ordem = [...ids].sort(() => Math.random() - 0.5)
      const grupo = ordem.map((_, indice) => indice % 4)
      const { rodadas: lugares } = buscarRodadas({
        jogadores: n,
        rodadas: 4,
        porMesa: 4,
        classe: (rodada, jogador) => (rodada + grupo[jogador]) % 4,
        orcamento: 50_000,
      })
      rodadas = lugares.map((lugar, rodada) => ({
        id: rodada + 1,
        mesas: Array.from({ length: n / 4 }, (_, mesa) => ({
          id: mesa + 1,
          assentos: VENTOS.map((vento, posicao) => ({ vento, jogador: ordem[lugar[mesa * 4 + posicao]] })),
        })),
      }))
    }
    const { criterios } = avaliarGrade(rodadas, n)
    if (!melhor || melhorQue(criterios, melhor.criterios)) {
      melhor = { rodadas, criterios }
      if (criterios.every((valor) => valor === 0)) break
    }
  }
  saida[n] = melhor!.rodadas.map((rodada) =>
    rodada.mesas.map((mesa) =>
      VENTOS.map((vento) => Number(mesa.assentos.find((assento) => assento.vento === vento)!.jogador)),
    ),
  )
  console.log(`${n} jogadores: critérios ${melhor!.criterios.join(', ')} em ${tentativas} tentativas`)
}
writeFileSync(ARQUIVO, JSON.stringify(saida) + '\n')
