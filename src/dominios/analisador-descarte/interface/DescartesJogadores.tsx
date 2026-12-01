import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { BotaoToggle } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/Botoes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import type { ConfiguracaoCalculo } from '@/compartilhado/mahjong/pontuacao'
import type { Acao } from '@/dominios/calculadora-mao/logica/tipos'
import { ordenarPedras } from '@/dominios/calculadora-mao/logica/ordenacao'
import { MAXIMO_DESCARTES } from '@/dominios/calculadora-mao/interface/hooks/useCalculadoraMao/useAcoesPedras'
import { TecladoContextual } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/TecladoContextual'
import type { Jogador } from '../logica'
import type { Pedra } from '../logica/tipos'
import { COR_ATIVA } from './rotulos'
import type { DescartesOponentes, Oponente } from './useAnaliseDescarte'

const OPONENTES: Oponente[] = ['shimocha', 'toimen', 'kamicha', 'mesa']
const ACAO_DESCARTE: Acao = { tipo: 'descarte' }
const SEM_DORAS = new Set<string>()

interface PropsDescartesJogadores {
  configuracao: ConfiguracaoCalculo
  proprios: Pedra[]
  /** Anula um dos seus descartes (toque na pedra) ou todos (lixeira). */
  aoMudarProprios: (descartes: Pedra[]) => void
  oponentes: DescartesOponentes
  aoMudar: (oponentes: DescartesOponentes) => void
  /** Quem declarou riichi (para a defesa do cap. 6). A Mesa (geral) não tem. */
  emRiichi: Jogador[]
  aoAlternarRiichi: (quem: Jogador) => void
  sanma: boolean
}

/** Mesma pedra junta com contador "x2", como nos descartes da finalização. */
function agrupar(pedras: Pedra[]) {
  const grupos = new Map<Pedra, number>()
  for (const pedra of pedras) grupos.set(pedra, (grupos.get(pedra) ?? 0) + 1)
  return [...grupos.entries()]
}

/**
 * Descartes de cada jogador no formato da finalização: botão com a contagem,
 * que abre o teclado e a grade agrupada. Os seus vêm da calculadora; os dos
 * outros ficam só no analisador.
 */
export function DescartesJogadores({ configuracao, proprios, aoMudarProprios, oponentes, aoMudar, emRiichi, aoAlternarRiichi, sanma }: PropsDescartesJogadores) {
  const { t } = useI18n()
  const [aberto, setAberto] = useState<Oponente | 'voce' | null>(null)
  const lista = OPONENTES.filter((quem) => !(sanma && quem === 'toimen'))

  const remover = (quem: Oponente, pedra: Pedra) => {
    const indice = oponentes[quem].indexOf(pedra)
    aoMudar({ ...oponentes, [quem]: oponentes[quem].filter((_, posicao) => posicao !== indice) })
  }
  const adicionar = (quem: Oponente, pedra: Pedra) => aoMudar({ ...oponentes, [quem]: [...oponentes[quem], pedra] })
  const limpar = (quem: Oponente) => aoMudar({ ...oponentes, [quem]: [] })

  const grade = (pedras: Pedra[], aoTocar?: (pedra: Pedra) => void, aoLimpar?: () => void) =>
    pedras.length > 0 && (
      <div className="grade-descartes-finalizacao grade-descartes-expandida">
        {agrupar(pedras).map(([pedra, quantidade]) =>
          aoTocar ? (
            <button
              key={pedra}
              type="button"
              className="chip-pedra descarte descarte-finalizacao"
              aria-label={t('discardAnalyzer.removeTile', { tile: `${nomePedraAcessivel(pedra)} x${quantidade}` })}
              onClick={() => aoTocar(pedra)}
            >
              <PedraSvg pedra={pedra} />
              {quantidade > 1 && <span className="contador-descarte-finalizacao">x{quantidade}</span>}
            </button>
          ) : (
            <span key={pedra} className="chip-pedra descarte descarte-finalizacao">
              <PedraSvg pedra={pedra} />
              {quantidade > 1 && <span className="contador-descarte-finalizacao">x{quantidade}</span>}
            </span>
          ),
        )}
        {aoLimpar && (
          <button
            className="btn-limpar-grupo-pedras"
            type="button"
            aria-label={t('calculator.clearDiscards')}
            title={t('calculator.clearDiscards')}
            onClick={aoLimpar}
          >
            <i className="fas fa-trash" aria-hidden="true" />
          </button>
        )}
      </div>
    )

  type Linha = Oponente | 'voce'
  const linhas: Linha[] = ['voce', ...lista]
  const descartesDe = (quem: Linha) => (quem === 'voce' ? proprios : oponentes[quem])
  const adicionarEm = (quem: Linha, pedra: Pedra) => {
    if (quem !== 'voce') return adicionar(quem, pedra)
    if (proprios.length < MAXIMO_DESCARTES) aoMudarProprios(ordenarPedras([...proprios, pedra]))
  }
  const removerDe = (quem: Linha, pedra: Pedra) =>
    quem === 'voce'
      ? aoMudarProprios(proprios.filter((_, posicao) => posicao !== proprios.indexOf(pedra)))
      : remover(quem, pedra)
  const limparDe = (quem: Linha) => (quem === 'voce' ? aoMudarProprios([]) : limpar(quem))
  const nomeDe = (quem: Linha) => t(quem === 'voce' ? 'discardAnalyzer.you' : `discardAnalyzer.${quem}`)

  /** Na Mesa (geral), o rio inteiro: uma linha por jogador e as pedras sem dono. */
  const rioDaMesa = (
    <div className="rio-da-mesa">
      {linhas.map((quem) => {
        const pedras = descartesDe(quem)
        return (
          <div key={quem} className="rio-da-mesa-linha">
            <span className="rio-da-mesa-nome">{quem === 'mesa' ? t('discardAnalyzer.noOwner') : nomeDe(quem)}</span>
            <span className="rio-da-mesa-pedras">
              {pedras.length === 0 ? (
                <span className="rio-da-mesa-vazio">—</span>
              ) : (
                pedras.map((pedra, posicao) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: descartes em ordem
                  <span key={posicao} className="chip-pedra">
                    <PedraSvg pedra={pedra} />
                  </span>
                ))
              )}
            </span>
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="descartes-jogadores">
      {linhas.map((quem) => {
        const nome = nomeDe(quem)
        const descartes = descartesDe(quem)
        return (
          <section key={quem} className="descartes-finalizacao descartes-jogador">
            <div className="descartes-jogador-cabecalho">
              <BotaoToggle
                rotulo={`${nome} (${descartes.length})`}
                ativo={aberto === quem}
                corAtiva={COR_ATIVA}
                desabilitado={false}
                aoClicar={() => setAberto(aberto === quem ? null : quem)}
              />
              {quem !== 'mesa' && quem !== 'voce' && (
                <button
                  type="button"
                  className={`btn-riichi-oponente ${emRiichi.includes(quem) ? 'ativo' : ''}`.trim()}
                  aria-pressed={emRiichi.includes(quem)}
                  aria-label={t('discardAnalyzer.declaredRiichi', { jogador: nome })}
                  onClick={() => aoAlternarRiichi(quem)}
                >
                  {t('discardAnalyzer.riichiShort')}
                </button>
              )}
            </div>
            {aberto === quem && (
              <div className="editor-descartes-finalizacao">
                {quem === 'mesa' && rioDaMesa}
                <TecladoContextual
                  acaoPendente={ACAO_DESCARTE}
                  configuracao={configuracao}
                  dorasReais={SEM_DORAS}
                  podeSelecionarPedra={() => true}
                  aoAdicionarPedra={(pedra) => adicionarEm(quem, pedra)}
                />
                {grade(descartes, (pedra) => removerDe(quem, pedra), () => limparDe(quem))}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
