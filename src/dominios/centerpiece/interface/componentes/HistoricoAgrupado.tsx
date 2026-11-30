import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { armazenamentoSessao } from '@/compartilhado/persistencia/armazenamento'
import type { Torneio } from '@/dominios/torneio/logica/tipos'
import type { Cadeira, Partida } from '../../logica/partida'
import CardMesa from './CardMesa'

const CHAVE_RECOLHIDOS = 'riichi-manager-historico-recolhidos'
/** Largura mínima de uma coluna (e de um card de mesa) e o espaço entre elas. */
const COLUNA_MINIMA = 360
const ESPACO = 16

interface Evento {
  chave: string
  partidas: Partida[]
  torneio?: Torneio
}

const momentoDa = (partida: Partida) => partida.finalizadaEm ?? partida.criadaEm

/** Dia local, para agrupar e comparar com hoje e ontem. */
function diaDe(iso: string) {
  const data = new Date(iso)
  return `${data.getFullYear()}-${data.getMonth() + 1}-${data.getDate()}`
}

/** Torneio no dia (todas as rodadas), encontro do clube ou partida avulsa. */
function chaveDoEvento(partida: Partida) {
  if (partida.vinculoTorneio) return `t:${partida.vinculoTorneio.torneioId}`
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
      evento = { chave, partidas: [], torneio: vinculo ? torneios.find((torneio) => torneio.id === vinculo.torneioId) : undefined }
      grupo.eventos.push(evento)
    }
    evento.partidas.push(partida)
  }
  return dias
}

const numeroDaMesa = (partida: Partida) => (partida.vinculoTorneio ? partida.vinculoTorneio.mesa + 1 : (partida.encontro?.mesa ?? 0))

/** Rodadas do torneio no dia, a mais recente primeiro, com as mesas em ordem. */
function rodadasDo(evento: Evento) {
  const porRodada = new Map<number, Partida[]>()
  for (const partida of evento.partidas) {
    const rodada = (partida.vinculoTorneio?.rodada ?? 0) + 1
    porRodada.set(rodada, [...(porRodada.get(rodada) ?? []), partida])
  }
  return [...porRodada]
    .sort(([uma], [outra]) => outra - uma)
    .map(([rodada, mesas]) => ({ rodada, mesas: mesas.sort((uma, outra) => numeroDaMesa(uma) - numeroDaMesa(outra)) }))
}

function lerRecolhidos(): Set<string> {
  try {
    return new Set(JSON.parse(armazenamentoSessao.ler(CHAVE_RECOLHIDOS) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

/**
 * Histórico no PC: por data (cabeçalho preso) e, no dia, um bloco por torneio
 * (rodadas como subseções) ou encontro do clube, e as partidas avulsas soltas.
 * Cada bloco ocupa tantas colunas quantas mesas tiver (até as que cabem), e as
 * mesas usam a mesma largura de coluna da grade de fora.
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
  const [colunas, setColunas] = useState(1)
  const raiz = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const elemento = raiz.current
    if (!elemento) return
    const observador = new ResizeObserver(([entrada]) => {
      setColunas(Math.max(1, Math.floor((entrada.contentRect.width + ESPACO) / (COLUNA_MINIMA + ESPACO))))
    })
    observador.observe(elemento)
    return () => observador.disconnect()
  }, [])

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

  const card = (partida: Partida, titulo: string) => (
    <CardMesa
      partida={partida}
      modo="historico"
      titulo={titulo}
      nomeDe={nomeNa(partida)}
      aoAbrir={() => aoAbrir(partida)}
      aoCompartilhar={() => aoCompartilhar(partida)}
      aoExcluir={() => aoExcluir(partida)}
      compacto
    />
  )
  const tituloDaMesa = (partida: Partida) =>
    numeroDaMesa(partida) ? t('match.table.number', { number: numeroDaMesa(partida) }) : tituloDa(partida)

  return (
    <div className="hst-dias" ref={raiz}>
      {agrupar(partidas, torneios).map(({ dia, momento, eventos }) => (
        <section key={dia} className="hst-dia">
          <h2 className="hst-dia-titulo">{rotuloDia(dia, momento)}</h2>
          <div className="hst-grade">
            {eventos.map((evento) => {
              const primeira = evento.partidas[0]
              if (evento.chave.startsWith('a:')) return <div key={evento.chave}>{card(primeira, tituloDa(primeira))}</div>
              const rodadas = evento.torneio || primeira.vinculoTorneio ? rodadasDo(evento) : null
              const maiorRodada = rodadas ? Math.max(...rodadas.map((item) => item.mesas.length)) : evento.partidas.length
              const largura = Math.min(maiorRodada, colunas)
              const nome = evento.torneio?.nome ?? tituloDa(primeira).split(' · ')[0]
              const recolhido = recolhidos.has(`${dia}:${evento.chave}`)
              const todas = rodadas ? rodadas.flatMap((item) => item.mesas) : evento.partidas
              const grade = (mesas: Partida[]) => (
                <ul className="hst-evento-mesas" style={{ gridTemplateColumns: `repeat(${largura}, minmax(0, 1fr))` }}>
                  {mesas.map((partida) => (
                    <li key={partida.id}>{card(partida, tituloDaMesa(partida))}</li>
                  ))}
                </ul>
              )
              return (
                <section
                  key={evento.chave}
                  className={`hst-evento${recolhido ? ' hst-evento--recolhido' : ''}`}
                  style={{ gridColumn: `span ${largura}` }}
                >
                  <header className="hst-evento-topo">
                    <button
                      type="button"
                      className="hst-evento-alternar"
                      aria-expanded={!recolhido}
                      aria-label={t(recolhido ? 'match.history.expandEvent' : 'match.history.collapseEvent', { name: nome })}
                      onClick={() => alternar(`${dia}:${evento.chave}`)}
                    >
                      <i className={`fas fa-chevron-${recolhido ? 'right' : 'down'}`} aria-hidden="true" />
                    </button>
                    {rodadas && <i className="fas fa-trophy hst-evento-icone" aria-hidden="true" />}
                    <h3>{nome}</h3>
                    <span className="hst-evento-acoes">
                      <button
                        type="button"
                        className="cm-btn-icone"
                        aria-label={t('match.history.shareEvent', { name: nome })}
                        title={t('match.club.share')}
                        onClick={() => aoCompartilharEvento(todas, nome)}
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
                          <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" />
                        </button>
                      )}
                    </span>
                    <span className="hst-evento-apoio">
                      {hora(momentoDa(primeira))} · {t('match.history.eventTables', { count: todas.length })}
                    </span>
                  </header>
                  {!recolhido &&
                    (rodadas
                      ? rodadas.map(({ rodada, mesas }) => (
                          <section key={rodada} className="hst-rodada">
                            <h4>{t('tournament.tables.round', { round: rodada })}</h4>
                            {grade(mesas)}
                          </section>
                        ))
                      : grade([...evento.partidas].sort((uma, outra) => numeroDaMesa(uma) - numeroDaMesa(outra))))}
                </section>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
