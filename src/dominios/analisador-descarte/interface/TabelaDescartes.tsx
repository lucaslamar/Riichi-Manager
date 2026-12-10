import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import { indicePedra, valorDaPedra } from '../logica'
import type { MotivoDescarte, OpcaoDescarte } from '../logica/tipos'
import { rotuloShanten } from './rotulos'

const listaDeNomes = (pedras: string[]) =>
  pedras.map((pedra) => nomePedraAcessivel(pedra)).join(', ')

const CHAVES_VALOR = ['honra', 'terminal', 'doisOito', 'meio'] as const

/** O que muda entre dois descartes que aceitam o mesmo número de pedras. */
function DiferencasEmpate({ opcao, melhor }: { opcao: OpcaoDescarte; melhor: OpcaoDescarte }) {
  const { t } = useI18n()
  const espera = (alvo: OpcaoDescarte) =>
    alvo.espera
      ? t(`discardAnalyzer.forms.${alvo.espera.forma}`)
      : alvo.melhorEsperaPossivel
        ? t(`discardAnalyzer.forms.${alvo.melhorEsperaPossivel}`)
        : '—'
  const valor = (alvo: OpcaoDescarte) =>
    t(`discardAnalyzer.tileValue.${CHAVES_VALOR[valorDaPedra(indicePedra(alvo.pedra))]}`)
  const seguranca = (alvo: OpcaoDescarte) => {
    const ranques = Object.values(alvo.seguranca ?? {}).map((item) => item?.ranque)
    return ranques.length > 0 ? ranques.join(' / ') : '—'
  }
  const uteis = (alvo: OpcaoDescarte) => new Set(alvo.ukeire.map((pedra) => pedra.pedra))
  const soEste = [...uteis(opcao)].filter((pedra) => !uteis(melhor).has(pedra))
  const soMelhor = [...uteis(melhor)].filter((pedra) => !uteis(opcao).has(pedra))
  const linhas = [
    { rotulo: t('discardAnalyzer.diffWait'), este: espera(opcao), outro: espera(melhor) },
    {
      rotulo: t('discardAnalyzer.diffPerfect'),
      este: t(opcao.perfeito ? 'discardAnalyzer.yes' : 'discardAnalyzer.no'),
      outro: t(melhor.perfeito ? 'discardAnalyzer.yes' : 'discardAnalyzer.no'),
    },
    { rotulo: t('discardAnalyzer.diffTileValue'), este: valor(opcao), outro: valor(melhor) },
    { rotulo: t('discardAnalyzer.diffSafety'), este: seguranca(opcao), outro: seguranca(melhor) },
  ]
  return (
    <div className="diferencas-empate">
      <table>
        <thead>
          <tr>
            <th />
            <th>{nomePedraAcessivel(opcao.pedra)}</th>
            <th>{nomePedraAcessivel(melhor.pedra)}</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr key={linha.rotulo} className={linha.este !== linha.outro ? 'diferente' : ''}>
              <th scope="row">{linha.rotulo}</th>
              <td>{linha.este}</td>
              <td>{linha.outro}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {(soEste.length > 0 || soMelhor.length > 0) && (
        <p>
          {t('discardAnalyzer.diffTiles', {
            este: soEste.length > 0 ? listaDeNomes(soEste) : '—',
            outro: soMelhor.length > 0 ? listaDeNomes(soMelhor) : '—',
            tileEste: nomePedraAcessivel(opcao.pedra),
            tileOutro: nomePedraAcessivel(melhor.pedra),
          })}
        </p>
      )}
    </div>
  )
}

/** Explicação em texto de um descarte, comparada com o melhor (como nos sites de eficiência). */
export function ExplicacaoDescarte({
  opcao,
  melhor,
  motivo,
  segunda,
  aoFechar,
}: {
  opcao: OpcaoDescarte
  melhor: OpcaoDescarte
  motivo?: MotivoDescarte
  /** A segunda opção: o motivo diz por que o melhor ganhou dela. */
  segunda?: OpcaoDescarte
  aoFechar: () => void
}) {
  const { t } = useI18n()
  const ehMelhor = opcao === melhor
  const estado = rotuloShanten(t, opcao.shanten, opcao.perfeito)
  const uteis = opcao.ukeire.filter((pedra) => pedra.restantes > 0)

  return (
    <Modal
      titulo={t('discardAnalyzer.explainTitle', { tile: nomePedraAcessivel(opcao.pedra) })}
      aoFechar={aoFechar}
      rotuloFechar={t('discardAnalyzer.close')}
      tamanho="media"
      className="modal-explicacao-descarte"
    >
      <div className="explicacao-descarte">
        <p>
          {t('discardAnalyzer.explainIntro', {
            tile: nomePedraAcessivel(opcao.pedra),
            estado,
            count: opcao.totalUkeire,
          })}
        </p>
        {uteis.length > 0 && (
          <div className="opcao-descarte-ukeire explicacao-uteis" aria-label={t('discardAnalyzer.usefulTiles')}>
            <span className="opcao-descarte-rotulo">{t('discardAnalyzer.usefulTiles')}</span>
            <span className="opcao-descarte-pedras-uteis">
              {uteis.map(({ pedra, restantes }) => (
                <span
                  key={pedra}
                  className="pedra-ukeire"
                  title={t('discardAnalyzer.remaining', { tile: nomePedraAcessivel(pedra), count: restantes })}
                >
                  <span className="chip-pedra" aria-label={nomePedraAcessivel(pedra)}>
                    <PedraSvg pedra={pedra} />
                  </span>
                  <span className="pedra-ukeire-restantes">{restantes}</span>
                </span>
              ))}
            </span>
          </div>
        )}
        {opcao.espera && (
          <p>
            {t('discardAnalyzer.explainWait', {
              forma: t(`discardAnalyzer.forms.${opcao.espera.forma}`),
              lista: listaDeNomes(opcao.espera.pedras),
            })}
          </p>
        )}
        {!opcao.espera && opcao.melhorEsperaPossivel && (
          <p>
            {t('discardAnalyzer.explainWaitAhead', {
              forma: t(`discardAnalyzer.forms.${opcao.melhorEsperaPossivel}`),
            })}
          </p>
        )}
        {ehMelhor ? (
          <p className="explicacao-destaque">
            {t('discardAnalyzer.explainIsBest')}
            {motivo && (
              <>
                {' '}
                {t('discardAnalyzer.why', {
                  tile: nomePedraAcessivel(opcao.pedra),
                  motivo: t(`discardAnalyzer.reasons.${motivo}`),
                })}
              </>
            )}
          </p>
        ) : opcao.shanten > melhor.shanten ? (
          <p className="explicacao-destaque">
            {t('discardAnalyzer.explainWorseShanten', {
              tile: nomePedraAcessivel(melhor.pedra),
              estado: rotuloShanten(t, melhor.shanten, melhor.perfeito),
            })}
          </p>
        ) : melhor.totalUkeire > opcao.totalUkeire ? (
          <p className="explicacao-destaque">
            {t('discardAnalyzer.explainFewer', {
              tile: nomePedraAcessivel(melhor.pedra),
              count: melhor.totalUkeire,
              diferenca: melhor.totalUkeire - opcao.totalUkeire,
            })}
          </p>
        ) : (
          <>
            <p className="explicacao-destaque">
              {t('discardAnalyzer.explainTie', { tile: nomePedraAcessivel(melhor.pedra) })}
            </p>
            <DiferencasEmpate opcao={opcao} melhor={melhor} />
            {opcao === segunda && motivo && (
              <p>
                {t('discardAnalyzer.explainTieDecided', {
                  motivo: t(`discardAnalyzer.reasons.${motivo}`),
                })}
              </p>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}

/**
 * Todos os descartes numa tabela compacta, como no tenhou: a pedra, as pedras
 * que ajudam e quantas restam, agrupados por shanten. Tocar numa linha abre a
 * explicação em texto.
 */
export function TabelaDescartes({
  opcoes,
  motivo,
}: {
  opcoes: OpcaoDescarte[]
  motivo?: MotivoDescarte
}) {
  const { t } = useI18n()
  const [aberta, setAberta] = useState<OpcaoDescarte | null>(null)
  const [melhor] = opcoes
  if (!melhor) return null

  return (
    <div className="tabela-descartes">
      {opcoes.map((opcao, posicao) => {
        const novoGrupo = posicao === 0 || opcoes[posicao - 1].shanten !== opcao.shanten
        return (
          <div key={opcao.pedra} className="tabela-descartes-grupo">
            {novoGrupo && (
              <h5 className="tabela-descartes-shanten">{rotuloShanten(t, opcao.shanten)}</h5>
            )}
            <button
              type="button"
              className={`tabela-descartes-linha ${opcao === melhor ? 'melhor' : ''}`.trim()}
              aria-label={t('discardAnalyzer.explainOpen', {
                tile: nomePedraAcessivel(opcao.pedra),
                count: opcao.totalUkeire,
              })}
              onClick={() => setAberta(opcao)}
            >
              <span className="tabela-descartes-rotulo">{t('discardAnalyzer.discardShort')}</span>
              <span className="chip-pedra tabela-descartes-pedra">
                <PedraSvg pedra={opcao.pedra} />
              </span>
              <span className="tabela-descartes-uteis">
                {opcao.ukeire.map(({ pedra, restantes }) => (
                  <span
                    key={pedra}
                    className={`chip-pedra ${restantes === 0 ? 'esgotada' : ''}`.trim()}
                  >
                    <PedraSvg pedra={pedra} />
                  </span>
                ))}
              </span>
              <span className="tabela-descartes-total">{opcao.totalUkeire}</span>
            </button>
          </div>
        )
      })}
      {aberta && (
        <ExplicacaoDescarte
          opcao={aberta}
          melhor={melhor}
          motivo={motivo}
          segunda={opcoes[1]}
          aoFechar={() => setAberta(null)}
        />
      )}
    </div>
  )
}
