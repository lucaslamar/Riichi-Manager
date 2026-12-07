import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { BlocosDaMao } from '@/dominios/analisador-descarte/interface/ListaOpcoesDescarte'
import { codigoPedra } from '@/dominios/analisador-descarte/logica/pedras'
import '@/dominios/analisador-descarte/interface/analisador.css'
import { MaoTreino } from '../../interface/MaoTreino'
import { ModalEtapa } from '../../interface/ModalEtapa'
import { RespostaShanten } from '../../interface/RespostaShanten'
import { formaMaisProxima } from '../../logica/geradores'
import { maoEmMpsz, opcoesDoTurno } from '../logica/jogo'
import { OPCOES_SHANTEN, respostaCertaDoShanten, XP_SIMULADOR } from '../logica/resumo'
import {
  contagemDasPedras,
  tituloDoShanten,
  useResponderShanten,
  useRotuloShanten,
  type ShantenRespondido,
} from './respostaShanten'

/**
 * Pergunta obrigatória antes do primeiro descarte (spec simulador.md Goal 2):
 * o shanten das 13 pedras antes da primeira compra, ou das 14 depois do melhor
 * descarte. A correção abre na folha do Treino, com a mão dividida em blocos.
 */
export function PerguntaShantenInicial({
  mao,
  indicador,
  semente,
  oficial,
  aoComecar,
}: {
  mao: readonly number[]
  indicador: number
  semente: string
  oficial: boolean
  aoComecar: (resposta: ShantenRespondido) => void
}) {
  const { t } = useI18n()
  const responderShanten = useResponderShanten(semente, oficial)
  const rotulo = useRotuloShanten()
  const [dada, setDada] = useState<ShantenRespondido | null>(null)
  const quatorze = mao.length === 14
  const codigos = useMemo(() => mao.map(codigoPedra), [mao])
  const melhorDescarte = useMemo(
    () => (quatorze ? opcoesDoTurno(mao, [], indicador)[0]?.pedra : undefined),
    [mao, quatorze, indicador],
  )
  const forma = useMemo(() => formaMaisProxima(contagemDasPedras(mao)), [mao])
  const enunciadoRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => enunciadoRef.current?.focus(), [])

  return (
    <>
      <div className="treino-pergunta">
        <h2 ref={enunciadoRef} tabIndex={-1} className="treino-enunciado">
          {t('training.simulator.shanten.question')}
        </h2>
        <p className="treino-dica">
          {t(quatorze ? 'training.simulator.shanten.hint14' : 'training.simulator.shanten.hint13')}
        </p>
        <MaoTreino mao={maoEmMpsz(mao)} />
      </div>
      <RespostaShanten
        resposta={dada?.resposta ?? null}
        certa={dada ? respostaCertaDoShanten(dada.shanten) : -1}
        aoResponder={(resposta) =>
          setDada(responderShanten(mao, resposta, 'shanten', XP_SIMULADOR.shantenInicial))
        }
        opcoes={OPCOES_SHANTEN}
        rotulo={rotulo}
      />
      {dada && (
        <ModalEtapa
          titulo={tituloDoShanten(t, dada)}
          tom={dada.acertou ? 'certa' : 'errada'}
          rotuloSeguir={t('training.simulator.shanten.start')}
          aoSeguir={() => aoComecar(dada)}
        >
          {dada.xp > 0 && <p className="treino-xp">{t('training.feedback.xp', { n: dada.xp })}</p>}
          {!oficial && <p className="treino-feedback-legenda">{t('training.simulator.noXp')}</p>}
          <p>
            {t(
              quatorze
                ? 'training.simulator.shanten.blocks14'
                : 'training.simulator.shanten.blocks13',
            )}
          </p>
          <BlocosDaMao mao={codigos} melds={0} descarte={melhorDescarte} semRotulo />
          {forma !== 'normal' && (
            <p>{t('training.feedback.closest', { form: t(`training.forms.${forma}`) })}</p>
          )}
        </ModalEtapa>
      )}
    </>
  )
}
