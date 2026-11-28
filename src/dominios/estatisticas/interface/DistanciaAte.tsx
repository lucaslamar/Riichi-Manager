import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { RegrasDoModo } from '@/compartilhado/modo-jogo/regrasDoModo'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import { MINIMO_PARA_PROJETAR, projetarUltrapassagem, type LinhaProjetavel } from '../logica/projecao'
import MaosSemMedia from './MaosSemMedia'
import { useFormatoEstatisticas } from './useFormatoEstatisticas'

/**
 * Quanto falta para `de` alcançar `ate`: as mãos sem a média e a projeção pela média.
 * O mesmo na distância para o próximo e no "Você × outro jogador".
 */
export default function DistanciaAte({
  de,
  ate,
  nome,
  regras,
  semFrase = false,
}: {
  de: LinhaProjetavel
  ate: LinhaProjetavel
  nome: (jogadorId: string) => string
  regras: RegrasDoModo
  /** Quem chama já disse quem está atrás de quem. */
  semFrase?: boolean
}) {
  const { t } = useI18n()
  const { euId } = useEu()
  const { decimal, comSinal } = useFormatoEstatisticas()

  const projecao = projetarUltrapassagem(de, ate)
  const pessoa = de.jogadorId === euId ? 'you' : 'player'
  const nomes = { name: nome(de.jogadorId), other: nome(ate.jogadorId) }
  const conclusao =
    projecao.resultado === 'passa'
      ? t('stats.projection.passes', { count: projecao.jogos })
      : t(`stats.projection.${projecao.resultado}`, { count: MINIMO_PARA_PROJETAR })

  return (
    <div className="est-proximo">
      {!semFrase && (
        <p className="est-projecao">
          {t(`stats.projection.behind.${pessoa}`, { ...nomes, value: decimal(projecao.diferenca) })}
        </p>
      )}
      {/* No Chinês os pontos do ranking não se convertem em mãos. */}
      {regras.modo === 'riichi' && projecao.diferenca > 0 && (
        <MaosSemMedia
          diferenca={projecao.diferenca}
          lider={nomes.other}
          regras={regras}
          unidades={regras.unidadesDistancia.filter((unidade) => unidade.resumida)}
        />
      )}
      <div className="est-bloco">
        <strong className="est-bloco-titulo">{t('stats.projection.withAverage')}</strong>
        <p>
          {projecao.resultado !== 'poucosJogos' &&
            `${t(`stats.projection.averages.${pessoa}`, {
              ...nomes,
              mine: comSinal(projecao.minhaMedia),
              theirs: comSinal(projecao.mediaDele),
            })} `}
          <strong>{conclusao}</strong>
        </p>
      </div>
    </div>
  )
}
