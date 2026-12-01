import { useI18n } from '@/compartilhado/i18n/I18nProvider'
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
            <span className="opcao-descarte-pedra">
              <PedraSvg pedra={opcao.pedra} />
            </span>
            <span className="opcao-descarte-resumo">
              <strong>{rotuloShanten(t, opcao.shanten, opcao.perfeito)}</strong>
              {' · '}
              {t('discardAnalyzer.tiles', { count: opcao.totalUkeire })}
              {opcao.espera && <> · {t('discardAnalyzer.wait', { forma: t(`discardAnalyzer.forms.${opcao.espera.forma}`) })}</>}
              {!opcao.espera && opcao.melhorEsperaPossivel && (
                <> · {t('discardAnalyzer.bestWaitAhead', { forma: t(`discardAnalyzer.forms.${opcao.melhorEsperaPossivel}`) })}</>
              )}
            </span>
            {posicao === 0 && (
              <span className="opcao-descarte-selo">
                <i className="fas fa-check" aria-hidden="true" /> {t('discardAnalyzer.best')}
              </span>
            )}
          </div>
          {opcao.ukeire.length > 0 && (
            <div className="opcao-descarte-ukeire">
              {opcao.ukeire.map(({ pedra, restantes }) => (
                <span key={pedra} className={`pedra-ukeire ${restantes === 0 ? 'esgotada' : ''}`.trim()}>
                  <PedraSvg pedra={pedra} />
                  <span className="pedra-ukeire-restantes">{restantes}</span>
                </span>
              ))}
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
              <i className="fas fa-triangle-exclamation" aria-hidden="true" /> {t(`discardAnalyzer.warnings.${aviso}`)}
            </p>
          ))}
        </li>
      ))}
    </ol>
  )
}
