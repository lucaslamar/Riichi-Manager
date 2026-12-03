/**
 * Testes das conquistas e do arquivo de progresso do Perfil: regras de
 * desbloqueio, conquista que fica depois de ganha, validação do arquivo e a
 * importação que troca o progresso guardando uma cópia do anterior.
 *
 * Uso: npm run test:conquistas
 */
import assert from 'node:assert/strict'
import {
  MODULOS_PARA_JOGAR,
  modulosDoModo,
  modulosParaConcluir,
} from '../src/dominios/aprender-a-jogar/logica/modulos'
import { MODULOS_MCR_OPCIONAIS } from '../src/dominios/aprender-a-jogar/conteudo/mcr/modulos'
import { CONQUISTAS, desbloquearConquistas } from '../src/dominios/gamificacao/logica/conquistas'
import { eventosDoTutorial } from '../src/dominios/gamificacao/logica/xp'
import { criarPerfil, type PerfilJogador } from '../src/dominios/perfil/logica/perfil'
import { montarProgresso, nomeDoArquivoProgresso, validarProgresso } from '../src/dominios/perfil/logica/progresso'
import { CHAVE_PERFIL, lerPerfil, reiniciarMemoriaPerfil } from '../src/dominios/perfil/persistencia/perfilLocal'
import {
  CHAVE_ANTES_DE_IMPORTAR,
  exportarProgresso,
  importarProgresso,
} from '../src/dominios/perfil/persistencia/progressoLocal'
import { ganharXp } from '../src/dominios/perfil/persistencia/xpLocal'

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
const DEPOIS = new Date('2026-12-10T12:00:00.000Z')
const CHAVE_TUTORIAL = 'riichi-manager-aprender-a-jogar'
const perfilNovo = (): PerfilJogador => criarPerfil('Ana', AGORA)
const ids = (perfil: PerfilJogador) => perfil.conquistas.map((conquista) => conquista.id)
const situacao = (concluidos: readonly string[], xp = 0) => ({ concluidos, xp })

teste('conquistas: ids únicos', () => {
  const lista = CONQUISTAS.map(({ id }) => id)
  assert.equal(new Set(lista).size, lista.length)
})

teste('conquistas: perfil sem progresso não ganha nada', () => {
  const perfil = perfilNovo()
  assert.equal(desbloquearConquistas(perfil, situacao([]), AGORA), perfil)
})

teste('conquistas: primeiro módulo, com a data de hoje', () => {
  const perfil = desbloquearConquistas(perfilNovo(), situacao(['pedras']), AGORA)
  assert.deepEqual(perfil.conquistas, [{ id: 'primeiro-modulo', data: AGORA.toISOString() }])
})

teste('conquistas: pronto para jogar é a Parte 1 do Riichi', () => {
  assert.ok(MODULOS_PARA_JOGAR.length > 0)
  const quase = MODULOS_PARA_JOGAR.slice(0, -1)
  assert.ok(!ids(desbloquearConquistas(perfilNovo(), situacao(quase), AGORA)).includes('pronto-para-jogar'))
  assert.ok(ids(desbloquearConquistas(perfilNovo(), situacao(MODULOS_PARA_JOGAR), AGORA)).includes('pronto-para-jogar'))
})

teste('conquistas: livro do Riichi pede todos os módulos do Riichi', () => {
  const riichi = modulosParaConcluir('riichi')
  assert.deepEqual(riichi, modulosDoModo('riichi'))
  const ganhas = ids(desbloquearConquistas(perfilNovo(), situacao(riichi), AGORA))
  assert.ok(ganhas.includes('livro-riichi'))
  assert.ok(!ganhas.includes('livro-mcr'))
})

teste('conquistas: livro do MCR não pede a parte opcional', () => {
  const mcr = modulosParaConcluir('mcr')
  assert.ok(MODULOS_MCR_OPCIONAIS.every((id) => modulosDoModo('mcr').includes(id)))
  assert.ok(MODULOS_MCR_OPCIONAIS.every((id) => !mcr.includes(id)))
  const ganhas = ids(desbloquearConquistas(perfilNovo(), situacao(mcr), AGORA))
  assert.ok(ganhas.includes('livro-mcr'))
  assert.ok(!ganhas.includes('livro-riichi'))
})

teste('conquistas: ranks Adepto 1 e Especialista 1', () => {
  assert.deepEqual(ids(desbloquearConquistas(perfilNovo(), situacao([], 899), AGORA)), [])
  assert.deepEqual(ids(desbloquearConquistas(perfilNovo(), situacao([], 900), AGORA)), ['rank-adepto'])
  assert.deepEqual(ids(desbloquearConquistas(perfilNovo(), situacao([], 2800), AGORA)), [
    'rank-adepto',
    'rank-especialista',
  ])
})

teste('conquistas: ganha fica com a data antiga e não repete', () => {
  const primeira = desbloquearConquistas(perfilNovo(), situacao(['pedras']), AGORA)
  const depois = desbloquearConquistas(primeira, situacao(['pedras', 'mesa']), DEPOIS)
  assert.equal(depois, primeira)
  const semProgresso = desbloquearConquistas(primeira, situacao([]), DEPOIS)
  assert.deepEqual(semProgresso.conquistas, [{ id: 'primeiro-modulo', data: AGORA.toISOString() }])
})

teste('conquistas: ganhar XP do Tutorial já desbloqueia', () => {
  const dados = armazenamento({
    [CHAVE_PERFIL]: JSON.stringify(perfilNovo()),
    [CHAVE_TUTORIAL]: JSON.stringify({ pagina: 'mesa', concluidos: ['pedras'], versao: 2 }),
  })
  ganharXp(eventosDoTutorial(['pedras']))
  const perfil = JSON.parse(dados.get(CHAVE_PERFIL) ?? 'null')
  assert.deepEqual(ids(perfil), ['primeiro-modulo'])
})

const arquivo = (perfil = perfilNovo(), tutorial: Record<string, unknown> | null = { concluidos: ['pedras'] }) =>
  montarProgresso(perfil, tutorial, '8.6.0', AGORA)

teste('progresso: nome do arquivo com a data local', () => {
  assert.equal(nomeDoArquivoProgresso(new Date(2026, 11, 3, 23, 30)), 'riichi-manager-progresso-2026-12-03.json')
})

teste('progresso: exportar e validar devolve o mesmo', () => {
  const original = arquivo()
  assert.deepEqual(validarProgresso(JSON.stringify(original)), { ok: true, progresso: original })
})

teste('progresso: arquivos inválidos dizem o motivo', () => {
  const erro = (texto: string) => {
    const resultado = validarProgresso(texto)
    return resultado.ok ? null : resultado.erro
  }
  assert.equal(erro('não é json'), 'naoEhJson')
  assert.equal(erro('[]'), 'naoEhProgresso')
  assert.equal(erro(JSON.stringify({ versao: 1, partidas: [] })), 'naoEhProgresso')
  assert.equal(erro(JSON.stringify({ ...arquivo(), versao: 99 })), 'versaoNova')
  assert.equal(erro(JSON.stringify({ ...arquivo(), perfil: { nome: 'x' } })), 'corrompido')
  assert.equal(erro(JSON.stringify({ ...arquivo(), tutorial: [1] })), 'corrompido')
  assert.equal(erro(JSON.stringify({ ...arquivo(), exportadoEm: 1 })), 'corrompido')
})

teste('progresso: exportar lê o perfil e o Tutorial deste aparelho', () => {
  armazenamento({
    [CHAVE_PERFIL]: JSON.stringify({ ...perfilNovo(), xp: 40 }),
    [CHAVE_TUTORIAL]: JSON.stringify({ pagina: 'mesa', concluidos: ['pedras'], versao: 2 }),
  })
  const exportado = exportarProgresso('8.6.0', AGORA)
  assert.equal(exportado.perfil.xp, 40)
  assert.deepEqual(exportado.tutorial, { pagina: 'mesa', concluidos: ['pedras'], versao: 2 })
})

teste('progresso: importar troca tudo e guarda uma cópia do anterior', () => {
  const perfilAntes = JSON.stringify({ ...perfilNovo(), nome: 'Antes', xp: 300 })
  const tutorialAntes = JSON.stringify({ pagina: 'mao', concluidos: ['pedras', 'mesa', 'mao'], versao: 2 })
  const dados = armazenamento({ [CHAVE_PERFIL]: perfilAntes, [CHAVE_TUTORIAL]: tutorialAntes })
  const vindo = arquivo({ ...perfilNovo(), nome: 'Outro', xp: 0, eventosXp: [] }, { concluidos: ['pedras'] })
  importarProgresso(vindo, DEPOIS)

  const copia = JSON.parse(dados.get(CHAVE_ANTES_DE_IMPORTAR) ?? 'null')
  assert.deepEqual(copia, { copiadoEm: DEPOIS.toISOString(), perfil: perfilAntes, tutorial: tutorialAntes })
  assert.equal(dados.get(CHAVE_TUTORIAL), JSON.stringify({ concluidos: ['pedras'] }))
  const perfil = lerPerfil()
  assert.equal(perfil?.nome, 'Outro')
  assert.equal(perfil?.xp, 5, 'o XP retroativo do Tutorial importado é aplicado')
})

teste('progresso: importar arquivo sem Tutorial apaga o Tutorial daqui', () => {
  const dados = armazenamento({
    [CHAVE_PERFIL]: JSON.stringify(perfilNovo()),
    [CHAVE_TUTORIAL]: JSON.stringify({ concluidos: ['pedras'] }),
  })
  importarProgresso(arquivo(perfilNovo(), null), DEPOIS)
  assert.equal(dados.get(CHAVE_TUTORIAL), undefined)
  assert.ok(dados.get(CHAVE_ANTES_DE_IMPORTAR)?.includes('pedras'))
})

console.log(`Conquistas e progresso: ${testes} testes ok.`)
