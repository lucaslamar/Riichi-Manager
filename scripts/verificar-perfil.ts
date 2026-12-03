/**
 * Testes do perfil do jogador: leitura do salvo, cópia de um perfil que não dá
 * para ler (nunca apagado sem cópia) e o nome.
 *
 * Uso: npm run test:perfil
 */
import assert from 'node:assert/strict'
import { criarPerfil, inicialDoNome, interpretarPerfil, limparNome } from '../src/dominios/perfil/logica/perfil'
import {
  CHAVE_COPIA_PERFIL,
  CHAVE_PERFIL,
  definirNome,
  lerPerfil,
  reiniciarMemoriaPerfil,
} from '../src/dominios/perfil/persistencia/perfilLocal'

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

/** Um localStorage em memória, novo a cada teste. */
function armazenamento(inicial: Record<string, string> = {}) {
  const dados = new Map(Object.entries(inicial))
  const localStorage = {
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void dados.set(chave, valor),
    removeItem: (chave: string) => void dados.delete(chave),
  }
  ;(globalThis as { window?: unknown }).window = { localStorage }
  reiniciarMemoriaPerfil()
  return dados
}

const AGORA = new Date('2026-12-03T12:00:00.000Z')

teste('perfil novo começa com 0 XP e listas vazias', () => {
  const perfil = criarPerfil('  Ana  ', AGORA)
  assert.deepEqual(perfil, {
    versao: 1,
    nome: 'Ana',
    criadoEm: AGORA.toISOString(),
    xp: 0,
    eventosXp: [],
    conquistas: [],
    maosSalvas: [],
  })
})

teste('nome: espaços juntados e no máximo 24 letras', () => {
  assert.equal(limparNome('  Mão   de  ferro '), 'Mão de ferro')
  assert.equal(limparNome('x'.repeat(40)).length, 24)
  assert.equal(inicialDoNome('ana'), 'A')
  assert.equal(inicialDoNome(''), '?')
})

teste('perfil salvo é lido e campos estranhos são descartados', () => {
  const perfil = interpretarPerfil({
    versao: 1,
    nome: 'Rin',
    criadoEm: AGORA.toISOString(),
    xp: 120,
    eventosXp: ['a', 3, 'b'],
    conquistas: [{ id: 'x', data: '2026-01-01' }, { id: 1 }],
  })
  assert.equal(perfil?.xp, 120)
  assert.deepEqual(perfil?.eventosXp, ['a', 'b'])
  assert.equal(perfil?.conquistas.length, 1)
  assert.deepEqual(perfil?.maosSalvas, [])
})

teste('versão desconhecida não é lida como perfil', () => {
  assert.equal(interpretarPerfil({ versao: 2, nome: 'Rin', criadoEm: 'x' }), null)
  assert.equal(interpretarPerfil('texto'), null)
})

teste('sem perfil salvo: nada é lido e a primeira abertura pergunta o nome', () => {
  armazenamento()
  assert.equal(lerPerfil(), null)
})

teste('pular o nome cria o perfil com o nome vazio (nome padrão na tela)', () => {
  const dados = armazenamento()
  definirNome('')
  const salvo = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(salvo.nome, '')
  assert.equal(salvo.xp, 0)
})

teste('trocar o nome mantém o resto do perfil', () => {
  const antes = { ...criarPerfil('Ana', AGORA), xp: 300, eventosXp: ['tutorial-modulo:pedras'] }
  const dados = armazenamento({ [CHAVE_PERFIL]: JSON.stringify(antes) })
  definirNome('Bia')
  const depois = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.equal(depois.nome, 'Bia')
  assert.equal(depois.xp, 300)
  assert.deepEqual(depois.eventosXp, ['tutorial-modulo:pedras'])
  assert.equal(depois.criadoEm, AGORA.toISOString())
})

teste('perfil salvo que não dá para ler ganha cópia antes de ser trocado', () => {
  const estranho = JSON.stringify({ versao: 9, nome: 'Velho' })
  const dados = armazenamento({ [CHAVE_PERFIL]: estranho })
  assert.equal(lerPerfil(), null)
  assert.equal(dados.get(CHAVE_COPIA_PERFIL), estranho)
  definirNome('Novo')
  assert.equal(dados.get(CHAVE_COPIA_PERFIL), estranho)
})

teste('outras chaves do app não são tocadas', () => {
  const progresso = JSON.stringify({ pagina: 'mesa', concluidos: ['pedras'], versao: 2 })
  const dados = armazenamento({ 'riichi-manager-aprender-a-jogar': progresso })
  definirNome('Ana')
  assert.equal(dados.get('riichi-manager-aprender-a-jogar'), progresso)
})

console.log(`Perfil: ${testes} testes ok.`)
