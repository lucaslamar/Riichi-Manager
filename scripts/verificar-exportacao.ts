/**
 * Testes de exportar e importar torneio: ida e volta, código/QR, arquivo corrompido,
 * versão nova, casamento de jogadores e conflito de torneio.
 *
 * Uso: npm run test:exportacao
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import QRCode from 'qrcode'
import jsQR from 'jsqr'
import { URL_DO_APP } from '../src/compartilhado/marca/url-app'
import { criarPartida, type Partida } from '../src/dominios/centerpiece/logica/partida'
import type { Jogador } from '../src/dominios/jogadores/logica/jogadores'
import {
  codigoParaPacote,
  exportarTorneio,
  importarTorneio,
  juntarPedaco,
  leituraCompleta,
  pacoteParaCodigo,
  pedacosDoCodigo,
  planejarImportacao,
  validarPacote,
  type LeituraQr,
} from '../src/dominios/torneio/logica/exportacao'
import { rodadasIniciais } from '../src/dominios/torneio/logica/formatos'
import { criarRascunho, formatoPadrao, iniciarTorneio } from '../src/dominios/torneio/logica/torneio'

const agora = '2026-11-08T14:00:00.000Z'
let contador = 0
const gerarId = () => `novo-${++contador}`

const nomes = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fê', 'Gabi', 'Hugo']
const jogadores: Jogador[] = nomes.map((nome, indice) => ({
  id: `j${indice}`,
  nome,
  criadoEm: agora,
  arquivado: false,
}))
const ids = jogadores.map((jogador) => jogador.id)
// Rodízio: a grade inteira já sai sorteada, então há rodadas para exportar.
const rascunho = { ...criarRascunho({ id: 't1', agora: new Date(agora), nome: 'Encontro' }), formato: formatoPadrao('rodizio') }
const torneio = {
  ...iniciarTorneio(rascunho, ids, rodadasIniciais(rascunho, ids, agora), agora),
  transferidoEm: agora,
}
const mesa = torneio.rodadas[0].mesas[0]
const partida: Partida = {
  ...criarPartida('p1', torneio.config, mesa.assentos, agora),
  vinculoTorneio: { torneioId: 't1', rodada: 0, mesa: 0, guardada: true },
  status: 'finalizada',
  resultado: mesa.assentos.map((jogadorId, cadeira) => ({
    cadeira: cadeira as 0,
    jogadorId,
    colocacao: cadeira + 1,
    pontosBrutos: 25000,
    uma: 0,
    oka: 0,
    multa: 0,
    final: 0,
  })),
}
const outra = criarPartida('p-solta', torneio.config, mesa.assentos, agora)
const dados = { partidas: [partida, outra], jogadores, temporadas: [] }

// Penalidades: vão e voltam no arquivo e no código. Sem elas, o campo nem existe.
{
  const penalidades = [{ cadeira: 1 as const, tipo: 'juiz' as const, valor: 10, motivo: 'atraso' }]
  const comPenalidade = exportarTorneio(
    torneio,
    { ...dados, partidas: [{ ...partida, penalidades }] },
    { modo: 'transferencia', agora },
  )
  const lido = validarPacote(JSON.parse(JSON.stringify(comPenalidade)))
  assert.ok(lido.ok)
  assert.deepEqual(lido.pacote.partidas[0].penalidades, penalidades)
  const sem = exportarTorneio(torneio, dados, { modo: 'transferencia', agora })
  assert.equal('penalidades' in sem.partidas[0], false)
}

// Exportar: só as partidas do torneio, sem a marca de transferido.
const pacote = exportarTorneio(torneio, dados, { modo: 'transferencia', agora })
assert.equal(pacote.partidas.length, 1)
assert.equal(pacote.jogadores.length, 8)
assert.equal(pacote.torneio.transferidoEm, undefined)

// Ida e volta pelo arquivo e pelo código.
const doArquivo = validarPacote(JSON.stringify(pacote))
assert.ok(doArquivo.ok)
assert.deepEqual(doArquivo.pacote, pacote)
const codigo = pacoteParaCodigo(pacote)
const doCodigo = codigoParaPacote(codigo)
assert.ok(doCodigo.ok)
assert.deepEqual(doCodigo.pacote, pacote)

// QR em sequência, lido fora de ordem e com repetição.
const pedacos = pedacosDoCodigo(codigo, 200)
assert.ok(pedacos.length > 1)
let leitura: LeituraQr | null = null
for (const indice of [...pedacos.keys()].reverse().concat([0]))
  leitura = juntarPedaco(leitura, pedacos[indice])
assert.ok(leitura)
assert.equal(leituraCompleta(leitura), codigo)
assert.equal(leituraCompleta(juntarPedaco(null, pedacos[0])!), pedacos.length === 1 ? codigo : null)
assert.equal(juntarPedaco(null, 'https://exemplo.com'), null)

// Rejeita lixo, arquivo mexido e versão nova.
assert.deepEqual(validarPacote('não é json'), { ok: false, erro: 'invalido' })
assert.deepEqual(validarPacote({ app: 'outro' }), { ok: false, erro: 'invalido' })
const mexido = JSON.parse(JSON.stringify(pacote))
mexido.torneio.nome = 'Outro nome'
assert.deepEqual(validarPacote(mexido), { ok: false, erro: 'corrompido' })
assert.deepEqual(validarPacote({ ...pacote, versao: 99 }), { ok: false, erro: 'versaoNova' })
assert.deepEqual(codigoParaPacote('xyz'), { ok: false, erro: 'invalido' })

// Aparelho vazio: cria todos os jogadores com os mesmos ids, torneio igual.
const vazio = planejarImportacao(pacote, { torneios: [], jogadores: [] })
assert.equal(vazio.conflito, false)
assert.deepEqual(vazio.resumo, {
  nome: 'Encontro',
  formato: 'rodizio',
  rodadas: torneio.rodadas.length,
  jogadores: 8,
  partidas: 1,
})
const limpo = importarTorneio(pacote, vazio, { sufixoImportado: '(importado)' }, { gerarId, agora })
assert.equal(limpo.jogadoresNovos.length, 8)
assert.deepEqual(limpo.torneio.jogadorIds, ids)
assert.deepEqual(limpo.torneio.rodadas, pacote.torneio.rodadas)
assert.deepEqual(limpo.partidas, pacote.partidas)
assert.equal(limpo.substituirId, undefined)

// Casamento: por id, por nome (confirmado ou recusado) e novo.
const locais: Jogador[] = [
  { id: 'j0', nome: 'Ana', criadoEm: agora, arquivado: false },
  { id: 'x1', nome: 'bia ', criadoEm: agora, arquivado: false },
  { id: 'x2', nome: 'Caio', criadoEm: agora, arquivado: false },
]
const plano = planejarImportacao(pacote, { torneios: [torneio], jogadores: locais })
assert.deepEqual(plano.jogadores.j0, { tipo: 'id', localId: 'j0' })
assert.deepEqual(plano.jogadores.j1, { tipo: 'nome', localId: 'x1' })
assert.deepEqual(plano.jogadores.j3, { tipo: 'novo' })
assert.equal(plano.conflito, true)
const casado = importarTorneio(
  pacote,
  plano,
  { mesmoNome: { j2: false }, conflito: 'substituir', sufixoImportado: '(importado)' },
  { gerarId, agora },
)
assert.equal(casado.substituirId, 't1')
assert.equal(casado.torneio.id, 't1')
assert.ok(casado.torneio.jogadorIds.includes('x1'))
assert.ok(!casado.torneio.jogadorIds.includes('j1'))
const caioNovo = casado.jogadoresNovos.find((jogador) => jogador.nome === 'Caio')
assert.ok(caioNovo && caioNovo.id !== 'x2' && caioNovo.id !== 'j2')
assert.equal(casado.jogadoresNovos.length, 6)
const idsNasPartidas = casado.partidas.flatMap((item) =>
  ([0, 1, 2, 3] as const).map((cadeira) => item.assentos[cadeira].jogadorId),
)
assert.ok(idsNasPartidas.every((id) => casado.torneio.jogadorIds.includes(id)))
assert.ok(
  casado.partidas[0].resultado!.every((linha) =>
    casado.torneio.jogadorIds.includes(linha.jogadorId),
  ),
)

// Manter os dois: id novo, "(importado)" no nome, partidas apontando para o novo.
const ambos = importarTorneio(
  pacote,
  plano,
  { conflito: 'manterAmbos', sufixoImportado: '(importado)' },
  { gerarId, agora },
)
assert.notEqual(ambos.torneio.id, 't1')
assert.equal(ambos.torneio.nome, 'Encontro (importado)')
assert.equal(ambos.substituirId, undefined)
assert.ok(
  ambos.partidas.every(
    (item) => item.vinculoTorneio?.torneioId === ambos.torneio.id && item.id !== 'p1',
  ),
)

// WO e penalidades anotados seguem a pessoa, com o id daqui.
{
  const comAnotacao = {
    ...pacote,
    torneio: {
      ...pacote.torneio,
      rodadas: pacote.torneio.rodadas.map((rodada) => ({
        ...rodada,
        anotacoes: Object.fromEntries(pacote.torneio.jogadorIds.map((id) => [id, { atraso: 2 }])),
      })),
    },
  }
  const { torneio: comIds } = importarTorneio(comAnotacao, plano, { conflito: 'substituir', sufixoImportado: '' }, { gerarId, agora })
  assert.deepEqual(Object.keys(comIds.rodadas[0].anotacoes ?? {}).sort(), [...comIds.jogadorIds].sort())
}

// Relógios seguem do instante salvo.
assert.deepEqual(limpo.torneio.rodadas[0].relogio, pacote.torneio.rodadas[0].relogio)

console.log('Exportação ok.')

// Leitor de QR: escolhe a traseira principal entre as lentes de um Samsung, sem percorrer.
{
  const { cameraPrincipal } = await import('../src/compartilhado/adaptadores/qr')
  const samsung = [
    { deviceId: 'f1', label: 'camera2 1, facing front' },
    { deviceId: 'f2', label: 'camera2 3, facing front' },
    { deviceId: 'uw', label: 'camera2 2, facing back (ultra wide)' },
    { deviceId: 'tele', label: 'Telephoto camera, facing back' },
    { deviceId: 'principal', label: 'camera2 0, facing back' },
    { deviceId: 'macro', label: 'camera2 4, facing back macro' },
    { deviceId: 'meio', label: 'Back camera 0.5x' },
  ]
  assert.equal(cameraPrincipal(samsung), 'principal')
  assert.equal(cameraPrincipal([{ deviceId: 'a', label: 'Câmera traseira' }]), 'a')
  assert.equal(cameraPrincipal([{ deviceId: 'b', label: '' }]), null)
  console.log('Câmera do leitor ok.')
}

// QR das imagens: aponta para o homepage, com módulos inteiros em 222 px, e o jsQR lê.
{
  assert.equal(URL_DO_APP, JSON.parse(readFileSync('package.json', 'utf8')).homepage)
  const { modules } = QRCode.create(URL_DO_APP, { errorCorrectionLevel: 'L' })
  const lado = modules.size + 8
  const escala = Math.floor(222 / lado)
  assert.equal(222 % lado, 0, `222 px não é múltiplo de ${lado} módulos`)
  assert.ok(modules.size * escala >= 160, 'pelo menos 160 px de QR')
  const pixels = new Uint8ClampedArray(222 * 222 * 4)
  for (let y = 0; y < 222; y++) {
    for (let x = 0; x < 222; x++) {
      const linha = Math.floor(y / escala) - 4
      const coluna = Math.floor(x / escala) - 4
      const dentro = linha >= 0 && coluna >= 0 && linha < modules.size && coluna < modules.size
      const tom = dentro && modules.get(linha, coluna) ? 0 : 255
      pixels.set([tom, tom, tom, 255], (y * 222 + x) * 4)
    }
  }
  const ler = ((jsQR as unknown as { default?: typeof jsQR }).default ?? jsQR) as typeof jsQR
  assert.equal(ler(pixels, 222, 222)?.data, URL_DO_APP)
  console.log('QR das imagens ok.')
}
