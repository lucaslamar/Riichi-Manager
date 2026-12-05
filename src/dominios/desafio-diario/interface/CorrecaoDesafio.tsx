import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { ComposicaoFu } from '@/dominios/centro-treinamento/interface/ComposicaoFu'
import { ListaYakuTreino } from '@/dominios/centro-treinamento/interface/ListaYakuTreino'
import { ModalEtapa } from '@/dominios/centro-treinamento/interface/ModalEtapa'
import {
  textoDoHanFu,
  textoDoPagamento,
} from '@/dominios/centro-treinamento/interface/textosPontos'
import { linhasDaCorrecao } from '@/dominios/centro-treinamento/logica/batida'
import type { PerguntaPontos } from '@/dominios/centro-treinamento/logica/tipos'
import { TITULO_DO_RESULTADO, TOM_DO_RESULTADO } from './folhaDoResultado'
import type { CorrecaoDada } from './useDesafioDia'

/** O XP da resposta e, na última, o bônus do fim do dia. No treino do dia, nada. */
export function XpDaCorrecao({ correcao }: { correcao: CorrecaoDada }) {
  const { t } = useI18n()
  return (
    <>
      {correcao.xp > 0 && (
        <p className="treino-xp">{t('training.feedback.xp', { n: correcao.xp })}</p>
      )}
      {correcao.bonus > 0 && (
        <p className="treino-bonus">
          <i className="fas fa-star" aria-hidden="true" />{' '}
          {t('daily.feedback.bonus', { n: correcao.bonus })}
        </p>
      )}
    </>
  )
}

/**
 * Correção da pontuação, na folha do Treino: o han e o fu certos com o
 * pagamento, os Yaku com o han de cada um e a composição do fu.
 */
export function CorrecaoPontuacao({
  pergunta,
  correcao,
  rotuloSeguir,
  aoSeguir,
}: {
  pergunta: PerguntaPontos
  correcao: CorrecaoDada
  rotuloSeguir: string
  aoSeguir: () => void
}) {
  const { t, idioma } = useI18n()
  const certa = pergunta.opcoes[pergunta.resposta]
  return (
    <ModalEtapa
      titulo={t(TITULO_DO_RESULTADO[correcao.resultado])}
      tom={TOM_DO_RESULTADO[correcao.resultado]}
      rotuloSeguir={rotuloSeguir}
      aoSeguir={aoSeguir}
    >
      <XpDaCorrecao correcao={correcao} />
      <p className="treino-resumo-pontos">
        {textoDoHanFu(t, certa)} = {textoDoPagamento(t, idioma, certa.pagamento)}
      </p>
      {correcao.resultado === 'aceitavel' && (
        <p className="treino-feedback-legenda">{t('daily.feedback.halfPoints')}</p>
      )}
      <div className="modal-resultado treino-detalhe-pontos">
        <ListaYakuTreino linhas={linhasDaCorrecao(pergunta)} />
        <ComposicaoFu detalhes={pergunta.fuDetalhes} fu={pergunta.fu} />
      </div>
    </ModalEtapa>
  )
}
