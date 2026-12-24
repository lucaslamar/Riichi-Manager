import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { descontoAnotado } from '@/dominios/torneio/logica/anotacoes'
import type { AnotacaoJogador } from '@/dominios/torneio/logica/tipos'

/**
 * No card de uma pessoa na mesa sorteada (torneio e clube): o martelo com o que ela já
 * tem anotado, e o card inteiro vira o botão que abre o WO e as penalidades dela.
 */
export default function MultasDoAssento({
  nome,
  anotacao,
  valorChombo,
  porMinuto = 0,
  comWo,
  aoTocar,
}: {
  nome: string
  anotacao: AnotacaoJogador
  valorChombo: number | null
  porMinuto?: number
  /** Falso: a mesa não tem W.O. (Sanma). */
  comWo: boolean
  aoTocar: () => void
}) {
  const { t, numero } = useI18n()
  const desconto = descontoAnotado(anotacao, valorChombo, porMinuto)
  const marcas = [
    anotacao.wo && t(anotacao.wo === 'faltou' ? 'tournament.wo.missed' : 'match.leftGame.tag'),
    desconto > 0 && `−${numero(desconto)}`,
  ]
    .filter(Boolean)
    .join(' · ')
  const rotulo = t(comWo ? 'match.penalties.withWo' : 'match.penalties.title')
  return (
    <>
      <span className={`trn-multas${marcas ? ' trn-multas--ativas' : ''}`} aria-hidden="true">
        <i className="fas fa-gavel" /> {marcas}
      </span>
      <button
        type="button"
        className="trn-assento-toque"
        aria-label={[nome, rotulo, marcas].filter(Boolean).join(', ')}
        aria-haspopup="dialog"
        onClick={aoTocar}
      />
    </>
  )
}
