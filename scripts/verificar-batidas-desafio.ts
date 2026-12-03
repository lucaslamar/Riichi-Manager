/**
 * Teste do banco de desafios: toda mão de batida (Yaku e Pontuação) tem a
 * "resposta" preenchida, e ela é a mesma que o motor da Calculadora dá hoje.
 * Falha se alguma estiver null (rode `npm run preencher:batidas`).
 *
 * Uso: npm run test:batidas-desafio
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { respostaDaBatida, type BatidaDesafio } from './batidasDesafio'

const PASTA = 'public/desafios'
const arquivos = readdirSync(PASTA).filter((arquivo) => /^\d{4}-\d{2}\.json$/.test(arquivo))
assert.equal(arquivos.length, 60, 'o banco tem 60 meses (2026-12 a 2031-11)')

let conferidas = 0
for (const nome of arquivos) {
  const { dias } = JSON.parse(readFileSync(`${PASTA}/${nome}`, 'utf8')) as {
    dias: Record<string, { tipo: string }[]>
  }
  for (const desafios of Object.values(dias)) {
    for (const desafio of desafios) {
      if (desafio.tipo !== 'yaku' && desafio.tipo !== 'pontuacao') continue
      const batida = desafio as BatidaDesafio
      assert.notEqual(batida.resposta, null, `${batida.id} sem resposta: rode npm run preencher:batidas`)
      assert.deepEqual(batida.resposta, respostaDaBatida(batida), `${batida.id} difere do motor`)
      const { yaku, han, yakuman } = batida.resposta!
      assert.ok(yaku.length > 0 && (han > 0 || (yakuman ?? 0) > 0), `${batida.id} sem Yaku`)
      conferidas++
    }
  }
}
assert.equal(conferidas, 7304, 'são 7.304 mãos de batida')
console.log(`Batidas do banco: ${conferidas} respostas conferidas com o motor.`)
