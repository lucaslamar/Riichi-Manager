import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import type { OpcaoDescarte } from '../logica/tipos'
import { rotuloShanten } from './rotulos'

const OPCOES_VISIVEIS = 5

interface PropsListaOpcoesDescarte {
  opcoes: OpcaoDescarte[]
}

/** Os melhores descartes: shanten, espera, pedras que ajudam, quantas restam e contra quem é segura. */
export function ListaOpcoesDescarte({ opcoes }: PropsListaOpcoesDescarte) {
  const { t } = useI18n()

  return (
    <ol className="lista-opcoes-descarte">
      {opcoes.slice(0, OPCOES_VISIVEIS).map((opcao, posicao) => (
        <li key={opcao.pedra} className={`opcao-descarte ${posicao === 0 ? 'melhor' : ''}`.trim()}>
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
          </div>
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
        </li>
      ))}
    </ol>
  )
}
