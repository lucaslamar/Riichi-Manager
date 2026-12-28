import { corDoSaldo, tracoDoSaldo } from './formatacao'

/** O mesmo anel do mapa, na legenda. */
export default function AnelLegenda({ saldo }: { saldo: number }) {
  return (
    <svg viewBox="-8 -8 16 16" width="16" height="16" aria-hidden="true">
      <circle r="6.5" fill="none" stroke={corDoSaldo(saldo)} strokeWidth="2.5" strokeDasharray={tracoDoSaldo(saldo)} strokeLinecap="round" />
    </svg>
  )
}
