/**
 * Preenche a "resposta" das mãos de batida (Yaku e Pontuação) do banco de
 * desafios (`public/desafios/*.json`) com o motor da Calculadora de Mão, só
 * lendo dele (spec centro-treinamento.md, "Puzzle format"). Roda uma vez e os
 * arquivos preenchidos vão no commit. Mão que o motor não fecha com Yaku para
 * o script com erro.
 *
 * Uso: npm run preencher:batidas
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { respostaDaBatida, type BatidaDesafio } from './batidasDesafio'

const PASTA = 'public/desafios'

interface ArquivoDoMes {
  dias: Record<string, ({ tipo: string } & Record<string, unknown>)[]>
}

let preenchidas = 0
for (const nome of readdirSync(PASTA).filter((arquivo) => /^\d{4}-\d{2}\.json$/.test(arquivo))) {
  const caminho = `${PASTA}/${nome}`
  const mes = JSON.parse(readFileSync(caminho, 'utf8')) as ArquivoDoMes
  for (const desafios of Object.values(mes.dias)) {
    for (const desafio of desafios) {
      if (desafio.tipo !== 'yaku' && desafio.tipo !== 'pontuacao') continue
      desafio.resposta = respostaDaBatida(desafio as unknown as BatidaDesafio)
      preenchidas++
    }
  }
  writeFileSync(caminho, JSON.stringify(mes))
}
console.log(`Batidas preenchidas: ${preenchidas}.`)
