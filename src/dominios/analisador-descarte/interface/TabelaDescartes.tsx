import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import type { MotivoDescarte, OpcaoDescarte } from '../logica/tipos'
import { rotuloShanten } from './rotulos'

const listaDeNomes = (pedras: string[]) => pedras.map((pedra) => nomePedraAcessivel(pedra)).join(', ')

/** Explicação em texto de um descarte, comparada com o melhor (como nos sites de eficiência). */
function ExplicacaoDescarte({
  opcao,
  melhor,
  motivo,
  aoFechar,
}: {
  opcao: OpcaoDescarte
  melhor: OpcaoDescarte
  motivo?: MotivoDescarte
  aoFechar: () => void
}) {
  const { t } = useI18n()
  const ehMelhor = opcao === melhor
  const estado = rotuloShanten(t, opcao.shanten, opcao.perfeito)
  const uteis = opcao.ukeire.filter((pedra) => pedra.restantes > 0).map((pedra) => pedra.pedra)

  return (
    <Modal
      titulo={t('discardAnalyzer.explainTitle', { tile: nomePedraAcessivel(opcao.pedra) })}
      aoFechar={aoFechar}
      rotuloFechar={t('discardAnalyzer.close')}
      tamanho="media"
      className="modal-explicacao-descarte"
    >
      <div className="explicacao-descarte">
        <p>{t('discardAnalyzer.explainIntro', { tile: nomePedraAcessivel(opcao.pedra), estado, count: opcao.totalUkeire })}</p>
        {uteis.length > 0 && <p>{t('discardAnalyzer.explainTiles', { lista: listaDeNomes(uteis) })}</p>}
        {opcao.espera && (
          <p>
            {t('discardAnalyzer.explainWait', {
              forma: t(`discardAnalyzer.forms.${opcao.espera.forma}`),
              lista: listaDeNomes(opcao.espera.pedras),
            })}
          </p>
        )}
        {!opcao.espera && opcao.melhorEsperaPossivel && (
          <p>{t('discardAnalyzer.explainWaitAhead', { forma: t(`discardAnalyzer.forms.${opcao.melhorEsperaPossivel}`) })}</p>
        )}
        {ehMelhor ? (
          <p className="explicacao-destaque">
            {t('discardAnalyzer.explainIsBest')}
            {motivo && <> {t('discardAnalyzer.why', { tile: nomePedraAcessivel(opcao.pedra), motivo: t(`discardAnalyzer.reasons.${motivo}`) })}</>}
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
          <p className="explicacao-destaque">{t('discardAnalyzer.explainTie', { tile: nomePedraAcessivel(melhor.pedra) })}</p>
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
export function TabelaDescartes({ opcoes, motivo }: { opcoes: OpcaoDescarte[]; motivo?: MotivoDescarte }) {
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
            {novoGrupo && <h5 className="tabela-descartes-shanten">{rotuloShanten(t, opcao.shanten)}</h5>}
            <button
              type="button"
              className={`tabela-descartes-linha ${opcao === melhor ? 'melhor' : ''}`.trim()}
              aria-label={t('discardAnalyzer.explainOpen', { tile: nomePedraAcessivel(opcao.pedra), count: opcao.totalUkeire })}
              onClick={() => setAberta(opcao)}
            >
              <span className="tabela-descartes-rotulo">{t('discardAnalyzer.discardShort')}</span>
              <span className="chip-pedra tabela-descartes-pedra">
                <PedraSvg pedra={opcao.pedra} />
              </span>
              <span className="tabela-descartes-uteis">
                {opcao.ukeire.map(({ pedra, restantes }) => (
                  <span key={pedra} className={`chip-pedra ${restantes === 0 ? 'esgotada' : ''}`.trim()}>
                    <PedraSvg pedra={pedra} />
                  </span>
                ))}
              </span>
              <span className="tabela-descartes-total">{opcao.totalUkeire}</span>
            </button>
          </div>
        )
      })}
      {aberta && <ExplicacaoDescarte opcao={aberta} melhor={melhor} motivo={motivo} aoFechar={() => setAberta(null)} />}
    </div>
  )
}
