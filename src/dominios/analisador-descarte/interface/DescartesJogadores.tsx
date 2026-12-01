import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import type { Pedra } from '../logica/tipos'
import type { DescartesOponentes, Oponente } from './useAnaliseDescarte'

const OPONENTES: Oponente[] = ['shimocha', 'toimen', 'kamicha']
const TODAS: Pedra[] = ['m', 'p', 's']
  .flatMap((naipe) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((numero) => `${numero}${naipe}`))
  .concat([1, 2, 3, 4, 5, 6, 7].map((numero) => `${numero}z`))

interface PropsDescartesJogadores {
  proprios: Pedra[]
  oponentes: DescartesOponentes
  aoMudar: (oponentes: DescartesOponentes) => void
  sanma: boolean
}

/**
 * Rio de cada jogador, no mesmo formato de pedras dos descartes da calculadora.
 * Os seus vêm da calculadora; os dos outros ficam só no analisador.
 */
export function DescartesJogadores({ proprios, oponentes, aoMudar, sanma }: PropsDescartesJogadores) {
  const { t } = useI18n()
  const [adicionando, setAdicionando] = useState<Oponente | null>(null)
  const lista = (['voce', ...OPONENTES] as const).filter((quem) => !(sanma && quem === 'toimen'))
  const pedrasDoTeclado = sanma ? TODAS.filter((pedra) => !/^[2-8]m$/.test(pedra)) : TODAS

  const remover = (quem: Oponente, indice: number) =>
    aoMudar({ ...oponentes, [quem]: oponentes[quem].filter((_, i) => i !== indice) })
  const adicionar = (quem: Oponente, pedra: Pedra) => aoMudar({ ...oponentes, [quem]: [...oponentes[quem], pedra] })

  return (
    <div className="descartes-jogadores">
      {lista.map((quem) => {
        const nome = t(`discardAnalyzer.${quem === 'voce' ? 'you' : quem}`)
        const pedras = quem === 'voce' ? proprios : oponentes[quem]
        return (
          <div key={quem} className="descartes-jogador">
            <div className="descartes-jogador-linha">
              <span className="descartes-jogador-nome">{nome}</span>
              <span className="descartes-jogador-pedras">
                {pedras.length === 0 && <span className="descartes-vazio">{t('discardAnalyzer.noDiscards')}</span>}
                {pedras.map((pedra, indice) =>
                  quem === 'voce' ? (
                    // biome-ignore lint/suspicious/noArrayIndexKey: descartes em ordem
                    <span key={indice} className="chip-pedra descarte">
                      <PedraSvg pedra={pedra} />
                    </span>
                  ) : (
                    <button
                      // biome-ignore lint/suspicious/noArrayIndexKey: descartes em ordem
                      key={indice}
                      type="button"
                      className="chip-pedra descarte"
                      aria-label={t('discardAnalyzer.removeTile', { tile: nomePedraAcessivel(pedra) })}
                      onClick={() => remover(quem, indice)}
                    >
                      <PedraSvg pedra={pedra} />
                    </button>
                  ),
                )}
              </span>
              {quem !== 'voce' && (
                <button
                  type="button"
                  className={`btn-adicionar-descarte ${adicionando === quem ? 'ativo' : ''}`.trim()}
                  aria-expanded={adicionando === quem}
                  aria-label={t('discardAnalyzer.addFor', { jogador: nome })}
                  onClick={() => setAdicionando(adicionando === quem ? null : quem)}
                >
                  <i className="fas fa-plus" aria-hidden="true" />
                </button>
              )}
            </div>
            {quem === 'voce' && <p className="descartes-dica">{t('discardAnalyzer.ownDiscardsHint')}</p>}
            {quem !== 'voce' && adicionando === quem && (
              <div className="teclado-descartes" role="group" aria-label={t('discardAnalyzer.addFor', { jogador: nome })}>
                {pedrasDoTeclado.map((pedra) => (
                  <button
                    key={pedra}
                    type="button"
                    className="chip-pedra"
                    aria-label={t('discardAnalyzer.addTile', { tile: nomePedraAcessivel(pedra) })}
                    onClick={() => adicionar(quem, pedra)}
                  >
                    <PedraSvg pedra={pedra} />
                  </button>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
