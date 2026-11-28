import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { RegrasDoModo } from '@/compartilhado/modo-jogo/regrasDoModo'
import { detalheDoConfronto } from '@/dominios/centerpiece/logica/analiseJogador'
import type { Partida } from '@/dominios/centerpiece/logica/partida'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import { ladoALado, ronsEntre, type ItemComparado, type LinhaComparavel } from '../logica/comparacao'
import { projetarUltrapassagem } from '../logica/projecao'
import DistanciaAte from './DistanciaAte'
import { useFormatoEstatisticas } from './useFormatoEstatisticas'

/**
 * "Você × outro jogador", no detalhe do jogador do Ranking: quem marcou "Este sou eu"
 * se compara com qualquer um. No próprio detalhe não aparece.
 */
export default function ComparacaoComEu({
  jogadorId,
  linhas,
  partidas,
  formaDe,
  nome,
  regras,
  aoMarcarEu,
}: {
  jogadorId: string
  linhas: readonly LinhaComparavel[]
  partidas: readonly Partida[]
  formaDe: (jogadorId: string) => number | null
  nome: (jogadorId: string) => string
  regras: RegrasDoModo
  /** Leva para onde se marca "Este sou eu" (o Ranking). */
  aoMarcarEu: () => void
}) {
  const { t, numero } = useI18n()
  const { euId } = useEu()
  const { decimal, comSinal } = useFormatoEstatisticas()
  const outro = nome(jogadorId)

  if (euId === jogadorId) return null
  if (!euId) {
    return (
      <div className="est-bloco est-vs-marcar">
        <p>{t('stats.vs.mark', { name: outro })}</p>
        <p className="est-apoio">{t('stats.vs.markHow')}</p>
        <button type="button" className="btn-contorno" onClick={aoMarcarEu}>
          {t('stats.vs.markButton')}
        </button>
      </div>
    )
  }

  const titulo = <h4 className="est-titulo">{t('stats.vs.title', { name: outro })}</h4>
  const itens = ladoALado(linhas, euId, jogadorId, formaDe)
  const minha = linhas.find((linha) => linha.jogadorId === euId)
  const dele = linhas.find((linha) => linha.jogadorId === jogadorId)
  if (!itens || !minha || !dele) {
    return (
      <section className="est-vs">
        {titulo}
        <p className="est-apoio">{t('stats.vs.missing')}</p>
      </section>
    )
  }

  const diferenca = projetarUltrapassagem(minha, dele).diferenca
  const resumo =
    diferenca === 0
      ? t('stats.vs.tied')
      : t(diferenca > 0 ? 'stats.vs.behind' : 'stats.vs.ahead', {
          value: decimal(Math.abs(diferenca)),
          name: outro,
        })

  const valor = (item: ItemComparado, lado: 'eu' | 'outro') => {
    const quanto = item[lado]
    if (item.id === 'posicao') return t('match.result.place', { place: quanto })
    if (item.id === 'pontos' || item.id === 'media') return comSinal(quanto)
    return numero(quanto)
  }
  const rotulo: Record<ItemComparado['id'], string> = {
    posicao: t('stats.vs.position'),
    pontos: t('stats.vs.total'),
    media: t('stats.averageGame'),
    partidas: t('stats.vs.games'),
    forma: t('stats.form.usualShort'),
  }

  const confronto = detalheDoConfronto(partidas, euId, jogadorId)
  const rons = ronsEntre(partidas, euId, jogadorId)

  return (
    <section className="est-vs" aria-label={t('stats.vs.title', { name: outro })}>
      {titulo}
      <p className="est-projecao est-vs-resumo">{resumo}</p>

      <table className="est-vs-tabela">
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">{t('match.player.duel.stat')}</span>
            </th>
            <th scope="col">{t('players.me')}</th>
            <th scope="col">{outro}</th>
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => (
            <tr key={item.id}>
              <th scope="row">{rotulo[item.id]}</th>
              {(['eu', 'outro'] as const).map((lado) => (
                <td key={lado} className={item.melhor === lado ? 'est-vs-melhor' : undefined}>
                  {valor(item, lado)}
                  {item.melhor === lado && <span className="sr-only"> ({t('stats.vs.better')})</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="est-bloco">
        <strong className="est-bloco-titulo">{t('stats.vs.duel')}</strong>
        {confronto.partidas === 0 ? (
          <p>{t('stats.vs.never')}</p>
        ) : (
          <dl className="est-caminhos">
            <dt>{t('stats.vs.together')}</dt>
            <dd>{numero(confronto.partidas)}</dd>
            <dt>{t('stats.vs.above')}</dt>
            <dd>
              {t('stats.vs.score', {
                mine: numero(confronto.a.vitorias),
                theirs: numero(confronto.b.vitorias),
                name: outro,
              })}
            </dd>
            {rons.mesasComMaos > 0 && (
              <>
                <dt>{t('stats.vs.ronsTitle')}</dt>
                <dd>
                  {t('stats.vs.rons', {
                    mine: numero(rons.euNoOutro),
                    theirs: numero(rons.outroEmMim),
                    name: outro,
                  })}
                </dd>
              </>
            )}
          </dl>
        )}
        {rons.mesasComMaos > 0 && rons.mesasComMaos < rons.mesas && (
          <p className="est-apoio">
            {t('stats.vs.ronsPartial', { count: rons.mesasComMaos, total: rons.mesas })}
          </p>
        )}
      </div>

      {diferenca !== 0 && (
        <>
          <h5 className="est-vs-subtitulo">
            {diferenca > 0 ? t('stats.vs.needs') : t('stats.vs.lead', { name: outro })}
          </h5>
          <DistanciaAte
            de={diferenca > 0 ? minha : dele}
            ate={diferenca > 0 ? dele : minha}
            nome={nome}
            regras={regras}
            semFrase
          />
        </>
      )}
    </section>
  )
}
