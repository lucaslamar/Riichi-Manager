import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import { dividirEmBlocos } from '../logica'
import type { MotivoDescarte, OpcaoDescarte, Pedra } from '../logica/tipos'
import { ExplicacaoDescarte } from './TabelaDescartes'
import { rotuloShanten } from './rotulos'
import { LeituraOpcao } from './LeituraOpcao'

const OPCOES_VISIVEIS = 5

interface PropsListaOpcoesDescarte {
  opcoes: OpcaoDescarte[]
  /** Por que o melhor ganhou do segundo (vai para o Detalhar). */
  motivo?: MotivoDescarte
  /** Parte fechada da mão (14 − 3 por meld), para dividir em blocos depois do descarte. */
  mao: Pedra[]
  melds: number
}

/** A mão sem a pedra descartada, em blocos (método dos cinco blocos). O Simulador usa sem descarte e com o próprio título. */
export function BlocosDaMao({
  mao,
  melds,
  descarte,
  semRotulo = false,
  rotulo,
}: {
  mao: Pedra[]
  melds: number
  descarte?: Pedra
  semRotulo?: boolean
  /** No lugar de "N blocos depois do descarte" (a mão de 13 do Aprender). */
  rotulo?: string
}) {
  const { t } = useI18n()
  const indice = descarte ? mao.indexOf(descarte) : -1
  const blocos = dividirEmBlocos(
    mao.filter((_, posicao) => posicao !== indice),
    melds,
  )
  const fora = blocos.filter((bloco) => bloco.tipo === 'solta').length
  return (
    <div className="opcao-descarte-blocos">
      {!semRotulo && (
        <span className="opcao-descarte-rotulo">
          {rotulo ?? t('discardAnalyzer.blocks', { count: blocos.length - fora + melds })}
        </span>
      )}
      <span className="blocos-mao">
        {blocos.map((bloco, posicao) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: blocos em ordem
            key={posicao}
            className={`bloco-mao bloco-mao--${bloco.tipo}`}
            title={t(`discardAnalyzer.blockTypes.${bloco.tipo}`)}
          >
            <span className="bloco-mao-pedras">
              {bloco.pedras.map((pedra, ordem) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: pedras em ordem
                <span key={ordem} className="chip-pedra">
                  <PedraSvg pedra={pedra} />
                </span>
              ))}
            </span>
            <span className="bloco-mao-tipo">{t(`discardAnalyzer.blockTypes.${bloco.tipo}`)}</span>
          </span>
        ))}
      </span>
    </div>
  )
}

/** Os melhores descartes: shanten, espera, pedras que ajudam, quantas restam e contra quem é segura. */
export function ListaOpcoesDescarte({ opcoes, mao, melds, motivo }: PropsListaOpcoesDescarte) {
  const { t } = useI18n()
  const [detalhe, setDetalhe] = useState<OpcaoDescarte | null>(null)
  const [melhor] = opcoes
  const empatada = (opcao: OpcaoDescarte) =>
    opcao !== melhor &&
    opcao.shanten === melhor?.shanten &&
    opcao.totalUkeire === melhor?.totalUkeire
  // Todos os empatados com o melhor aparecem, mesmo passando de cinco.
  const visiveis = Math.max(OPCOES_VISIVEIS, opcoes.filter(empatada).length + 1)

  return (
    <>
      <ol className="lista-opcoes-descarte">
        {opcoes.slice(0, visiveis).map((opcao, posicao) => (
          <li
            key={opcao.pedra}
            className={`opcao-descarte ${posicao === 0 ? 'melhor' : ''}`.trim()}
          >
            <div className="opcao-descarte-topo">
              <span className="opcao-descarte-posicao">{posicao + 1}.</span>
              <span
                className="chip-pedra opcao-descarte-pedra"
                aria-label={nomePedraAcessivel(opcao.pedra)}
              >
                <PedraSvg pedra={opcao.pedra} />
              </span>
              <span className="opcao-descarte-resumo">
                <span className="opcao-descarte-linha">
                  <span
                    className={`selo-shanten selo-shanten--${opcao.shanten <= 0 ? 'tenpai' : opcao.perfeito ? 'perfeito' : 'shanten'}`}
                  >
                    {rotuloShanten(t, opcao.shanten, opcao.perfeito)}
                  </span>
                  <strong className="opcao-descarte-total">
                    {t('discardAnalyzer.tiles', { count: opcao.totalUkeire })}
                  </strong>
                </span>
                {(opcao.espera || opcao.melhorEsperaPossivel) && (
                  <span className="opcao-descarte-espera">
                    {opcao.espera
                      ? t('discardAnalyzer.wait', {
                          forma: t(`discardAnalyzer.forms.${opcao.espera.forma}`),
                        })
                      : t('discardAnalyzer.bestWaitAhead', {
                          forma: t(`discardAnalyzer.forms.${opcao.melhorEsperaPossivel}`),
                        })}
                  </span>
                )}
              </span>
              {posicao === 0 && (
                <span className="opcao-descarte-selo">
                  <i className="fas fa-check" aria-hidden="true" /> {t('discardAnalyzer.best')}
                </span>
              )}
              {empatada(opcao) && (
                <span className="opcao-descarte-selo opcao-descarte-empate">
                  {t('discardAnalyzer.tie')}
                </span>
              )}
            </div>
            <LeituraOpcao leitura={opcao.leitura} total={opcao.totalUkeire} completa={posicao === 0} />
            <BlocosDaMao mao={mao} melds={melds} descarte={opcao.pedra} />
            {opcao.ukeire.length > 0 && (
              <div className="opcao-descarte-ukeire" aria-label={t('discardAnalyzer.usefulTiles')}>
                <span className="opcao-descarte-rotulo">{t('discardAnalyzer.usefulTiles')}</span>
                <span className="opcao-descarte-pedras-uteis">
                  {opcao.ukeire.map(({ pedra, restantes }) => (
                    <span
                      key={pedra}
                      className={`pedra-ukeire ${restantes === 0 ? 'esgotada' : ''}`.trim()}
                      title={t('discardAnalyzer.remaining', {
                        tile: nomePedraAcessivel(pedra),
                        count: restantes,
                      })}
                    >
                      <span className="chip-pedra">
                        <PedraSvg pedra={pedra} />
                      </span>
                      <span className="pedra-ukeire-restantes">{restantes}</span>
                    </span>
                  ))}
                </span>
              </div>
            )}
            {opcao.seguranca && Object.keys(opcao.seguranca).length > 0 && (
              <p className="aviso-descarte seguranca-descarte">
                <i className="fas fa-shield-halved" aria-hidden="true" />{' '}
                {Object.entries(opcao.seguranca)
                  .map(([quem, seguranca]) =>
                    t('discardAnalyzer.safetyFor', {
                      jogador: t(`discardAnalyzer.${quem}`),
                      ranque: seguranca.ranque,
                      motivo: t(`discardAnalyzer.safety.${seguranca.motivo}`),
                    }),
                  )
                  .join(' · ')}
              </p>
            )}
            {opcao.avisos.map((aviso) => (
              <p key={aviso} className={`aviso-descarte aviso-${aviso}`}>
                <i className="fas fa-triangle-exclamation" aria-hidden="true" />{' '}
                {t(`discardAnalyzer.warnings.${aviso}`)}
              </p>
            ))}
            <button
              type="button"
              className="btn-detalhar-descarte"
              onClick={() => setDetalhe(opcao)}
            >
              <i className="fas fa-magnifying-glass" aria-hidden="true" />{' '}
              {t('discardAnalyzer.details')}
            </button>
          </li>
        ))}
      </ol>
      {detalhe && melhor && (
        <ExplicacaoDescarte
          opcao={detalhe}
          melhor={melhor}
          motivo={motivo}
          segunda={opcoes[1]}
          aoFechar={() => setDetalhe(null)}
        />
      )}
    </>
  )
}
