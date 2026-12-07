import { useMemo } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { BatidaTreino } from '../../interface/BatidaTreino'
import { ComposicaoFu } from '../../interface/ComposicaoFu'
import { ListaYakuTreino } from '../../interface/ListaYakuTreino'
import { textoDoHanFu, textoDoPagamento } from '../../interface/textosPontos'
import { linhasDaCorrecao, perguntaDePontos, resultadoDaBatida } from '../../logica/batida'
import type { Batida } from '../../logica/tipos'

/** "Ver pontuação" do tsumo: o resultado do motor da Calculadora, só para ler. */
export function ModalPontuacaoTsumo({
  batida,
  aoFechar,
}: {
  batida: Batida
  aoFechar: () => void
}) {
  const { t, idioma } = useI18n()
  const pontos = useMemo(
    () => perguntaDePontos({ batida, resultado: resultadoDaBatida(batida) }, Math.random),
    [batida],
  )
  const certa = pontos.opcoes[pontos.resposta]
  return (
    <Modal
      titulo={t('training.simulator.end.scoreTitle')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="media"
      className="sim-modal-pontos"
    >
      <BatidaTreino batida={batida} />
      <p className="treino-resumo-pontos">
        {textoDoHanFu(t, certa)} = {textoDoPagamento(t, idioma, certa.pagamento)}
      </p>
      <div className="modal-resultado treino-detalhe-pontos">
        <ListaYakuTreino linhas={linhasDaCorrecao(pontos)} />
        <ComposicaoFu detalhes={pontos.fuDetalhes} fu={pontos.fu} />
      </div>
    </Modal>
  )
}
