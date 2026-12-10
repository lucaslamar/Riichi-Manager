import { useMemo } from 'react'
import { parseMao } from '@/compartilhado/mahjong/notacao'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { entradaDaMao, lerMaoTreze, lerOpcao } from '@/dominios/analisador-descarte/logica'
import { LeituraOpcao } from '@/dominios/analisador-descarte/interface/LeituraOpcao'
import { BlocosDaMao } from '@/dominios/analisador-descarte/interface/ListaOpcoesDescarte'

/**
 * A leitura do analisador de descarte na correção do Aprender e do Simulador
 * (pedido do usuário em 10/12/2026): os blocos da mão, as pedras boas, os blocos
 * complexos e o valor à vista. Só explica: a resposta certa não muda.
 * Com `descarte`, lê a mão de 14 depois dele; sem, a mão de 13.
 */
export function LeituraAprender({
  mao,
  descarte,
  total,
  completa = true,
}: {
  /** Em MPSZ. */
  mao: string
  descarte?: string
  total: number
  completa?: boolean
}) {
  const { t } = useI18n()
  const pedras = useMemo(() => parseMao(mao), [mao])
  const leitura = useMemo(
    () => (descarte ? lerOpcao(entradaDaMao(pedras), { pedra: descarte }) : lerMaoTreze(pedras)),
    [pedras, descarte],
  )
  return (
    <div className="treino-leitura">
      <BlocosDaMao
        mao={pedras}
        melds={0}
        descarte={descarte}
        rotulo={descarte ? undefined : t('discardAnalyzer.reading.handBlocks')}
      />
      <LeituraOpcao leitura={leitura} total={total} completa={completa} />
    </div>
  )
}
