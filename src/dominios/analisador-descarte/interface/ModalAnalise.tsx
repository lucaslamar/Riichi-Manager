import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import type { Mao } from '@/dominios/calculadora-mao/logica/tipos'
import { proximaDoraIndicada } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraSvg } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/PedraSvg'
import type { AlvoYaku, Prioridade } from '../logica/tipos'
import { DescartesJogadores } from './DescartesJogadores'
import { ListaOpcoesDescarte } from './ListaOpcoesDescarte'
import { rotuloShanten } from './rotulos'
import type { EstadoAnaliseDescarte } from './useAnaliseDescarte'
import './analisador.css'

const ALVOS: AlvoYaku[] = ['eficiencia', 'honitsu', 'chinitsu', 'tanyao', 'chiitoitsu', 'toitoi', 'yakuhai']
const PRIORIDADES: Prioridade[] = ['velocidade', 'valor']

interface PropsModalAnalise {
  mao: Mao
  analise: EstadoAnaliseDescarte
  /** Fecha e liga a marcação de dora da calculadora (a dora não tem campo próprio aqui). */
  aoEditarDora: () => void
}

export function ModalAnalise({ mao, analise, aoEditarDora }: PropsModalAnalise) {
  const { t } = useI18n()
  const { resultado, alvo, setAlvo, prioridade, setPrioridade, setAberta } = analise
  const fechar = () => setAberta(false)
  const comparacao = resultado?.comparacaoAlvo

  return (
    <Modal
      titulo={t('discardAnalyzer.title')}
      aoFechar={fechar}
      rotuloFechar={t('discardAnalyzer.close')}
      tamanho="media"
      className="modal-analise-descarte"
      rodape={
        <button type="button" className="btn-primario btn-aplicar-analise" onClick={fechar}>
          {t('discardAnalyzer.apply')}
        </button>
      }
    >
      <div className="analise-controles">
        <label className="analise-campo">
          <span>{t('discardAnalyzer.target')}</span>
          <select value={alvo} onChange={(evento) => setAlvo(evento.target.value as AlvoYaku)}>
            {ALVOS.map((opcao) => (
              <option key={opcao} value={opcao}>
                {t(`discardAnalyzer.targets.${opcao}`)}
              </option>
            ))}
          </select>
        </label>
        <div className="analise-campo" role="radiogroup" aria-label={t('discardAnalyzer.priority')}>
          <span>{t('discardAnalyzer.priority')}</span>
          <div className="analise-segmentado">
            {PRIORIDADES.map((opcao) => (
              <button
                key={opcao}
                type="button"
                role="radio"
                aria-checked={prioridade === opcao}
                className={prioridade === opcao ? 'ativo' : ''}
                onClick={() => setPrioridade(opcao)}
              >
                {t(opcao === 'velocidade' ? 'discardAnalyzer.speed' : 'discardAnalyzer.value')}
              </button>
            ))}
          </div>
        </div>
        <div className="analise-campo analise-dora">
          <span>{t('discardAnalyzer.dora')}</span>
          <span className="analise-dora-pedras">
            {mao.dora.length === 0 && <span className="descartes-vazio">{t('discardAnalyzer.noDora')}</span>}
            {mao.dora.map((indicador, indice) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: indicadores em ordem
              <span key={indice} className="analise-dora-par">
                <span className="chip-pedra dora">
                  <PedraSvg pedra={indicador} />
                </span>
                <i className="fas fa-arrow-right" aria-hidden="true" />
                <span className="chip-pedra">
                  <PedraSvg pedra={proximaDoraIndicada(indicador, !!mao.sanma)} />
                </span>
              </span>
            ))}
          </span>
          <button type="button" className="btn-editar-dora" onClick={aoEditarDora}>
            {t('discardAnalyzer.editDora')} <i className="fas fa-chevron-right" aria-hidden="true" />
          </button>
        </div>
      </div>

      <h4 className="analise-subtitulo">{t('discardAnalyzer.discards')}</h4>
      <DescartesJogadores
        proprios={mao.descartes}
        oponentes={analise.descartesOponentes}
        aoMudar={analise.setDescartesOponentes}
        sanma={!!mao.sanma}
      />

      {resultado && (
        <>
          <h4 className="analise-subtitulo">{t('discardAnalyzer.options')}</h4>
          {comparacao && (
            <p className="analise-comparacao">
              {t('discardAnalyzer.comparison', {
                eficiencia: rotuloShanten(t, resultado.shantenEficiencia),
                alvo: `${t(`discardAnalyzer.targets.${comparacao.alvo}`)}${
                  comparacao.naipe ? ` (${t(`discardAnalyzer.suits.${comparacao.naipe}`)})` : ''
                }`,
                shanten: rotuloShanten(t, comparacao.shanten),
              })}
            </p>
          )}
          <ListaOpcoesDescarte opcoes={resultado.opcoes} />
        </>
      )}
      <p className="analise-nota">
        <i className="fas fa-circle-info" aria-hidden="true" /> {t('discardAnalyzer.note')}
      </p>
    </Modal>
  )
}
