/**
 * Testes do Desafio Amigo: o link leva a pergunta inteira no hash e volta igual
 * (todas as mãos da base do Treino, nos 5 tipos), cada link errado cai no seu
 * erro amigável, o nome é limpo, batida não vira link e o XP de resolver vale
 * uma vez por mão, até 5 por dia.
 *
 * Uso: npm run test:desafio-amigo
 */
import assert from 'node:assert/strict'
import BASE from '../src/dominios/centro-treinamento/dados/base-treino.json'
import { gerarPontos } from '../src/dominios/centro-treinamento/logica/batida'
import { perguntaDaMao } from '../src/dominios/centro-treinamento/logica/sessao'
import { aleatorioComSemente } from '../src/compartilhado/sorteio/semente'
import {
  desafioDaPergunta,
  ehLinkDeDesafio,
  eventoDoDesafioAmigo,
  lerDesafio,
  linkDoDesafio,
  TAMANHO_MAXIMO_NOME,
  textoDoResultado,
  TIPOS_DESAFIO_AMIGO,
  type ErroDesafioAmigo,
} from '../src/dominios/desafio-amigo/logica/link'
import { aplicarEventoXp } from '../src/dominios/gamificacao/logica/xp'
import { criarPerfil } from '../src/dominios/perfil/logica/perfil'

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

const BASE_APP = 'https://exemplo.github.io/Riichi-Manager/'
const hashDe = (link: string) => link.slice(link.indexOf('#'))
const erroDe = (hash: string): ErroDesafioAmigo | null => {
  const leitura = lerDesafio(hash)
  return leitura.ok ? null : leitura.erro
}

teste('formato do link da spec', () => {
  const link = linkDoDesafio(BASE_APP, { tipo: 'descarte', mao: '699m444577p45666s', nome: 'Lucas' })
  assert.equal(link, `${BASE_APP}#/desafio-amigo?t=descarte&m=699m444577p45666s&n=Lucas`)
  assert.deepEqual(lerDesafio(hashDe(link)), {
    ok: true,
    desafio: { tipo: 'descarte', mao: '699m444577p45666s', nome: 'Lucas' },
  })
})

teste('todas as mãos da base voltam iguais pelo link, com a mesma pergunta', () => {
  const base = BASE as Record<string, { mao: string }[]>
  // A pedra comprada do descarte é sorteada na tela, não vai no link: fica fixa para comparar.
  const primeira = () => 0
  for (const tipo of TIPOS_DESAFIO_AMIGO) {
    for (const item of base[tipo]) {
      const pergunta = perguntaDaMao(tipo, item, primeira)
      const desafio = desafioDaPergunta(pergunta, 'Ana')
      assert.ok(desafio, `${tipo} ${item.mao}`)
      const leitura = lerDesafio(hashDe(linkDoDesafio(BASE_APP, desafio)))
      assert.ok(leitura.ok, `${tipo} ${item.mao}: ${leitura.ok ? '' : leitura.erro}`)
      assert.deepEqual(perguntaDaMao(leitura.desafio.tipo, { mao: leitura.desafio.mao }, primeira), pergunta)
    }
  }
})

teste('nome com espaço, acento e símbolos volta igual', () => {
  const nome = 'João & Zé #1 ?=x'
  const link = linkDoDesafio(BASE_APP, { tipo: 'shanten', mao: '1177m122p2277s37z', nome })
  const leitura = lerDesafio(hashDe(link))
  assert.ok(leitura.ok)
  assert.equal(leitura.desafio.nome, nome)
})

teste('nome limpo: sem controle, espaços juntos, no máximo 24 e vazio vira null', () => {
  const ler = (nome: string) => {
    const leitura = lerDesafio(`#/desafio-amigo?t=shanten&m=1177m122p2277s37z&n=${encodeURIComponent(nome)}`)
    assert.ok(leitura.ok)
    return leitura.desafio.nome
  }
  assert.equal(ler('  Ana\u0000\n  Maria '), 'Ana Maria')
  assert.equal(ler('x'.repeat(40))?.length, TAMANHO_MAXIMO_NOME)
  assert.equal(ler('   '), null)
  const semNome = lerDesafio('#/desafio-amigo?t=shanten&m=1177m122p2277s37z')
  assert.ok(semNome.ok)
  assert.equal(semNome.desafio.nome, null)
})

teste('links errados caem no erro certo', () => {
  assert.equal(erroDe('#/desafio-amigo'), 'tipo')
  assert.equal(erroDe('#/desafio-amigo?t=pontos&m=123m456p789s11z22z'), 'tipo')
  assert.equal(erroDe('#/desafio-amigo?t=yaku&m=1177m122p2277s37z'), 'tipo')
  assert.equal(erroDe('#/desafio-amigo?t=shanten'), 'mao')
  assert.equal(erroDe('#/desafio-amigo?t=shanten&m=1177m122p2277s38z'), 'mao')
  assert.equal(erroDe('#/desafio-amigo?t=shanten&m=1177m122p2277s30z'), 'mao')
  assert.equal(erroDe('#/desafio-amigo?t=shanten&m=1177m122p2277x37z'), 'mao')
  assert.equal(erroDe('#/desafio-amigo?t=shanten&m=<script>'), 'mao')
  assert.equal(erroDe(`#/desafio-amigo?t=shanten&m=${'1'.repeat(80)}m`), 'mao')
  assert.equal(erroDe('#/desafio-amigo?t=shanten&m=1177m122p2277s3z'), 'tamanho')
  assert.equal(erroDe('#/desafio-amigo?t=shanten&m=1177m122p2277s337z'), 'tamanho')
  assert.equal(erroDe('#/desafio-amigo?t=descarte&m=1177m122p2277s37z'), 'tamanho')
  assert.equal(erroDe('#/desafio-amigo?t=esperas&m=11111m22p2277s37z'), 'copias')
  // O 5 vermelho conta como 5: quatro 5m e um 0m são cinco pedras iguais.
  assert.equal(erroDe('#/desafio-amigo?t=shanten&m=05555m122p2277s3z'), 'copias')
  assert.equal(erroDe('#/desafio-amigo?t=esperas&m=1177m122p2277s37z'), 'semEspera')
})

teste('espaços na mão são aceitos e o 5 vermelho passa', () => {
  const leitura = lerDesafio('#/desafio-amigo?t=esperas&m=77888m%2012334s%20666z')
  assert.ok(leitura.ok)
  assert.equal(leitura.desafio.mao, '77888m12334s666z')
  assert.ok(lerDesafio('#/desafio-amigo?t=shanten&m=0555m122p2277s37z').ok)
})

teste('reconhece só a rota do desafio', () => {
  assert.ok(ehLinkDeDesafio('#/desafio-amigo?t=shanten'))
  assert.ok(ehLinkDeDesafio('#/desafio-amigo'))
  assert.ok(!ehLinkDeDesafio('#/desafio-amigos'))
  assert.ok(!ehLinkDeDesafio('#/treino'))
  assert.ok(!ehLinkDeDesafio(''))
})

teste('batida não vira link', () => {
  assert.equal(desafioDaPergunta(gerarPontos(aleatorioComSemente('amigo')), 'Ana'), null)
})

teste('XP de resolver: uma vez por mão, até 5 por dia', () => {
  let perfil = criarPerfil('Ana', new Date(2026, 11, 18))
  const hoje = '2026-12-18'
  const desafio = { tipo: 'shanten' as const, mao: '1177m122p2277s37z', nome: null }
  const primeira = aplicarEventoXp(perfil, eventoDoDesafioAmigo(desafio), hoje)
  assert.equal(primeira.ganho, 10)
  assert.equal(aplicarEventoXp(primeira.perfil, eventoDoDesafioAmigo({ ...desafio, nome: 'Bia' }), hoje).ganho, 0)
  perfil = primeira.perfil
  const maos = (BASE as Record<string, { mao: string }[]>).shanten.slice(1, 6)
  const ganhos = maos.map(({ mao }) => {
    const resultado = aplicarEventoXp(perfil, eventoDoDesafioAmigo({ ...desafio, mao }), hoje)
    perfil = resultado.perfil
    return resultado.ganho
  })
  assert.deepEqual(ganhos, [10, 10, 10, 10, 0])
  assert.equal(aplicarEventoXp(perfil, eventoDoDesafioAmigo({ ...desafio, mao: maos[4].mao }), '2026-12-19').ganho, 10)
})

teste('resultado no formato do Desafio do dia', () => {
  assert.equal(
    textoDoResultado('Riichi Manager · Desafio de Lucas', '1/1', '0:42', '🟩'),
    'Riichi Manager · Desafio de Lucas\n1/1 · 0:42\n🟩',
  )
})

console.log(`Desafio Amigo: ${testes} testes passaram.`)
