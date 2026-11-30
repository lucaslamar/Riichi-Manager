import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { armazenamentoSessao } from '@/compartilhado/persistencia/armazenamento'
import type { Torneio } from '@/dominios/torneio/logica/tipos'
import type { Cadeira, Partida } from '../../logica/partida'
import CardMesa from './CardMesa'

const CHAVE_RECOLHIDOS = 'riichi-manager-historico-recolhidos'

interface Evento {
  chave: string
  partidas: Partida[]
  torneio?: Torneio
  rodada?: number
}

const momentoDa = (partida: Partida) => partida.finalizadaEm ?? partida.criadaEm

/** Dia local (AAAA-MM-DD) do momento, para agrupar e comparar com hoje e ontem. */
function diaDe(iso: string) {
  const data = new Date(iso)
  return `${data.getFullYear()}-${data.getMonth() + 1}-${data.getDate()}`
}

/** Torneio por rodada, encontro do clube ou partida avulsa (evento de uma só). */
function chaveDoEvento(partida: Partida) {
  if (partida.vinculoTorneio) return `t:${partida.vinculoTorneio.torneioId}:${partida.vinculoTorneio.rodada}`
  if (partida.encontro) return `e:${partida.encontro.id}`
  return `a:${partida.id}`
}

function agrupar(partidas: readonly Partida[], torneios: readonly Torneio[]) {
  const dias: { dia: string; momento: string; eventos: Evento[] }[] = []
  for (const partida of partidas) {
    const dia = diaDe(momentoDa(partida))
    let grupo = dias.find((item) => item.dia === dia)
    if (!grupo) {
      grupo = { dia, momento: momentoDa(partida), eventos: [] }
      dias.push(grupo)
    }
    const chave = chaveDoEvento(partida)
    let evento = grupo.eventos.find((item) => item.chave === chave)
    if (!evento) {
      const vinculo = partida.vinculoTorneio
      evento = {
        chave,
        partidas: [],
        torneio: vinculo ? torneios.find((torneio) => torneio.id === vinculo.torneioId) : undefined,
        rodada: vinculo ? vinculo.rodada + 1 : undefined,
      }
      grupo.eventos.push(evento)
    }
    evento.partidas.push(partida)
  }
  return dias
}

function lerRecolhidos(): Set<string> {
  try {
    return new Set(JSON.parse(armazenamentoSessao.ler(CHAVE_RECOLHIDOS) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

/**
 * Histórico no PC: por data (cabeçalho preso) e, dentro do dia, um bloco por
 * rodada de torneio ou encontro do clube, com as mesas em grade. Partida avulsa
 * fica como card solto. Blocos recolhidos são lembrados enquanto a aba estiver aberta.
 */
export default function HistoricoAgrupado({
  partidas,
  torneios,
  tituloDa,
  nomeNa,
  aoAbrir,
  aoCompartilhar,
  aoCompartilharEvento,
  aoExcluir,
  aoAbrirTorneio,
}: {
  partidas: readonly Partida[]
  torneios: readonly Torneio[]
  tituloDa: (partida: Partida) => string
  nomeNa: (partida: Partida) => (cadeira: Cadeira) => string
  aoAbrir: (partida: Partida) => void
  aoCompartilhar: (partida: Partida) => void
  aoCompartilharEvento: (partidas: Partida[], titulo: string) => void
  aoExcluir: (partida: Partida) => void
  aoAbrirTorneio: (torneio: Torneio) => void
}) {
  const { t, idioma } = useI18n()
  const [recolhidos, setRecolhidos] = useState(lerRecolhidos)

  const alternar = (chave: string) => {
    const novos = new Set(recolhidos)
    if (novos.has(chave)) novos.delete(chave)
    else novos.add(chave)
    setRecolhidos(novos)
    armazenamentoSessao.gravar(CHAVE_RECOLHIDOS, JSON.stringify([...novos]))
  }

  const hoje = diaDe(new Date().toISOString())
  const ontem = diaDe(new Date(Date.now() - 86_400_000).toISOString())
  const rotuloDia = (dia: string, momento: string) =>
    dia === hoje
      ? t('match.listFilters.periods.hoje')
      : dia === ontem
        ? t('match.history.yesterday')
        : new Intl.DateTimeFormat(idioma, { dateStyle: 'short' }).format(new Date(momento))
  const hora = (iso: string) => new Intl.DateTimeFormat(idioma, { timeStyle: 'short' }).format(new Date(iso))

  const card = (partida: Partida, titulo: string, apoio?: string) => (
    <CardMesa
      partida={partida}
      modo="historico"
      titulo={titulo}
      apoio={apoio}
      nomeDe={nomeNa(partida)}
      aoAbrir={() => aoAbrir(partida)}
      aoCompartilhar={() => aoCompartilhar(partida)}
      aoExcluir={() => aoExcluir(partida)}
    />
  )

  return (
    <div className="hst-dias">
      {agrupar(partidas, torneios).map(({ dia, momento, eventos }) => (
        <section key={dia} className="hst-dia">
          <h2 className="hst-dia-titulo">{rotuloDia(dia, momento)}</h2>
          <div className="hst-grade">
            {eventos.map((evento) => {
              const primeira = evento.partidas[0]
              if (evento.chave.startsWith('a:')) return <div key={evento.chave}>{card(primeira, tituloDa(primeira))}</div>
              const nome = evento.torneio?.nome ?? tituloDa(primeira).split(' · ')[0]
              const titulo = evento.rodada ? `${nome} · ${t('tournament.tables.round', { round: evento.rodada })}` : nome
              const recolhido = recolhidos.has(evento.chave)
              const mesas = [...evento.partidas].sort(
                (uma, outra) =>
                  (uma.vinculoTorneio?.mesa ?? uma.encontro?.mesa ?? 0) - (outra.vinculoTorneio?.mesa ?? outra.encontro?.mesa ?? 0),
              )
              return (
                <section key={evento.chave} className={`hst-evento${recolhido ? ' hst-evento--recolhido' : ''}`}>
                  <header className="hst-evento-topo">
                    <button
                      type="button"
                      className="hst-evento-alternar"
                      aria-expanded={!recolhido}
                      aria-label={t(recolhido ? 'match.history.expandEvent' : 'match.history.collapseEvent', { name: titulo })}
                      onClick={() => alternar(evento.chave)}
                    >
                      <i className={`fas fa-chevron-${recolhido ? 'right' : 'down'}`} aria-hidden="true" />
                    </button>
                    <h3>{titulo}</h3>
                    <span className="hst-evento-apoio">
                      {hora(momentoDa(primeira))} · {t('match.history.eventTables', { count: evento.partidas.length })}
                    </span>
                    <span className="hst-evento-acoes">
                      <button
                        type="button"
                        className="cm-btn-icone"
                        aria-label={t('match.history.shareEvent', { name: titulo })}
                        title={t('match.club.share')}
                        onClick={() => aoCompartilharEvento(mesas, titulo)}
                      >
                        <i className="fas fa-share-nodes" aria-hidden="true" />
                      </button>
                      {evento.torneio && (
                        <button
                          type="button"
                          className="cm-btn-icone"
                          aria-label={t('match.history.viewTournament')}
                          title={t('match.history.viewTournament')}
                          onClick={() => evento.torneio && aoAbrirTorneio(evento.torneio)}
                        >
                          <i className="fas fa-trophy" aria-hidden="true" />
                        </button>
                      )}
                    </span>
                  </header>
                  {!recolhido && (
                    <ul className="hst-evento-mesas">
                      {mesas.map((partida) => {
                        const numeroMesa = partida.vinculoTorneio ? partida.vinculoTorneio.mesa + 1 : partida.encontro?.mesa
                        return (
                          <li key={partida.id}>
                            {card(partida, numeroMesa ? t('match.table.number', { number: numeroMesa }) : tituloDa(partida))}
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
