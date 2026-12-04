import { useMemo } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { analisarDescartes } from '@/dominios/analisador-descarte/logica'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { ListaOpcoesDescarte } from '@/dominios/analisador-descarte/interface/ListaOpcoesDescarte'
import { TabelaDescartes } from '@/dominios/analisador-descarte/interface/TabelaDescartes'
import '@/dominios/analisador-descarte/interface/analisador.css'

/**
 * "Analisar mão" do Treino de descarte: o analisador de descarte com a mão da
 * pergunta, só pela eficiência (sem dora, rios nem alvo de Yaku). As mesmas
 * listas do analisador da Calculadora, sem os controles dela.
 */
export function ModalAnalisarMao({ mao, aoFechar }: { mao: string; aoFechar: () => void }) {
  const { t } = useI18n()
  const pedras = useMemo(() => parseMao(mao), [mao])
  const resultado = useMemo(
    () =>
      analisarDescartes({
        mao: pedras,
        melds: [],
        indicadoresDora: [],
        doras: [],
        descartesProprios: [],
        descartesOutros: [],
        pedrasValor: ['5z', '6z', '7z'],
        alvo: 'eficiencia',
        prioridade: 'velocidade',
      }),
    [pedras],
  )

  return (
    <Modal
      titulo={t('discardAnalyzer.title')}
      aoFechar={aoFechar}
      rotuloFechar={t('discardAnalyzer.close')}
      tamanho="media"
      className="modal-analise-descarte"
    >
      <section className="analise-secao">
        {resultado.motivo && resultado.opcoes[0] && (
          <p className="analise-motivo">
            <i className="fas fa-lightbulb" aria-hidden="true" />{' '}
            {t('discardAnalyzer.why', {
              tile: nomePedraAcessivel(resultado.opcoes[0].pedra),
              motivo: t(`discardAnalyzer.reasons.${resultado.motivo}`),
            })}
          </p>
        )}
        <ListaOpcoesDescarte opcoes={resultado.opcoes} mao={pedras} melds={0} motivo={resultado.motivo} />
      </section>
      <section className="analise-secao">
        <h4 className="analise-subtitulo">{t('discardAnalyzer.allDiscards')}</h4>
        <p className="analise-motivo">{t('discardAnalyzer.allDiscardsHint')}</p>
        <TabelaDescartes opcoes={resultado.opcoes} motivo={resultado.motivo} />
      </section>
    </Modal>
  )
}
