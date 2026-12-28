import {
  gerarClubeDeTeste,
  gerarJogadoresDeTeste,
  gerarPartidasDeTeste,
  gerarTorneiosDeTeste,
} from '../src/dominios/centerpiece/logica/dadosDeTeste'
import { gerarDadosMcrDeTeste } from '../src/dominios/placar-mcr/logica/dadosDeTesteMcr'

/** Dados de teste no formato do localStorage, que o app copia para o banco local ao abrir. */
function dadosDeTeste(): Record<string, string> {
  const agora = new Date()
  const { torneios, temporadas, partidas } = gerarTorneiosDeTeste(agora)
  const clube = gerarClubeDeTeste(agora)
  const mcr = gerarDadosMcrDeTeste(agora)
  return {
    'riichi-manager-jogadores': JSON.stringify({
      versao: 1,
      jogadores: gerarJogadoresDeTeste(agora),
    }),
    'riichi-manager-partidas': JSON.stringify({
      versao: 1,
      partidas: [...gerarPartidasDeTeste(agora), ...partidas, ...clube.partidas],
    }),
    'riichi-manager-torneios': JSON.stringify({
      versao: 2,
      torneios: [...torneios, mcr.torneio],
      temporadas,
      listas: [],
    }),
    'riichi-manager-clube-lista': clube.lista,
    'riichi-manager-clube-sorteio': JSON.stringify({ versao: 1, dados: clube.sorteio }),
    'riichi-manager-clube-encontros': JSON.stringify({ versao: 1, dados: clube.encontros }),
    'riichi-manager-placares-mcr': JSON.stringify({ versao: 1, placares: mcr.placares }),
  }
}

process.stdout.write(JSON.stringify(dadosDeTeste()))
