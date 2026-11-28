import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { RegrasDoModo } from '@/compartilhado/modo-jogo/regrasDoModo'
import { proximoAcima, type LinhaProjetavel } from '../logica/projecao'
import DistanciaAte from './DistanciaAte'

/** Sem fim definido: a distância para o próximo em mãos e em jogos pela média. */
export default function ProjecaoProximo({
  linhas,
  jogadorId,
  nome,
  regras,
}: {
  linhas: readonly LinhaProjetavel[]
  jogadorId: string
  nome: (jogadorId: string) => string
  regras: RegrasDoModo
}) {
  const { t } = useI18n()

  const linha = linhas.find((item) => item.jogadorId === jogadorId)
  if (!linha) return <p className="est-apoio">{t('stats.projection.outside')}</p>
  const proximo = proximoAcima(linhas, jogadorId)
  if (!proximo) return <p className="est-projecao">{t('stats.projection.first')}</p>

  return <DistanciaAte de={linha} ate={proximo} nome={nome} regras={regras} />
}
