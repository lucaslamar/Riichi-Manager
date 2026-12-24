import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import {
  MAXIMO_CHOMBOS,
  PENALIDADE_VAZIA,
  valorDigitavel,
  type PenalidadeDigitada,
  type PenalidadesDigitadas,
} from '../../logica/penalidades'

/** Chombo e penalidade do juiz no resultado final. Opcional, por isso começa fechado. */
export default function PenalidadesRegistro({
  jogadores,
  digitadas,
  valorChombo,
  aoMudar,
}: {
  jogadores: readonly { id: string; nome: string }[]
  digitadas: PenalidadesDigitadas
  /** null: a regra paga o chombo na mesa. */
  valorChombo: number | null
  aoMudar: (jogadorId: string, digitada: PenalidadeDigitada) => void
}) {
  const { t, numero } = useI18n()
  const [aberto, setAberto] = useState(() => Object.keys(digitadas).length > 0)

  return (
    <details className="fin-atraso" open={aberto} onToggle={(evento) => setAberto(evento.currentTarget.open)}>
      <summary>{t('match.penalties.title')}</summary>
      <p className="cfg-ajuda">{t('match.penalties.help')}</p>
      <p className="cfg-ajuda">
        {valorChombo === null
          ? t('match.penalties.chomboPaid')
          : t('match.penalties.chomboFixed', { points: numero(valorChombo) })}
      </p>
      {jogadores.map(({ id, nome }) => {
        const digitada = digitadas[id] ?? PENALIDADE_VAZIA
        return (
          <fieldset key={id} className="fin-penalidade">
            <legend>{nome}</legend>
            {valorChombo !== null && (
              <label>
                <span>{t('match.penalties.chombo')}</span>
                <select
                  value={digitada.chombos}
                  onChange={(evento) => aoMudar(id, { ...digitada, chombos: Number(evento.target.value) })}
                >
                  {Array.from({ length: MAXIMO_CHOMBOS + 1 }, (_, valor) => (
                    <option key={valor} value={valor}>
                      {valor}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              <span>{t('match.penalties.judge')} (−)</span>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={digitada.juiz}
                onChange={(evento) => {
                  if (valorDigitavel(evento.target.value)) aoMudar(id, { ...digitada, juiz: evento.target.value })
                }}
              />
            </label>
            {/* Sem valor, o motivo não teria o que explicar. */}
            {digitada.juiz !== '' && (
              <label className="fin-penalidade-motivo">
                <span>{t('match.penalties.reason')}</span>
                <input
                  type="text"
                  maxLength={80}
                  value={digitada.motivo}
                  onChange={(evento) => aoMudar(id, { ...digitada, motivo: evento.target.value })}
                />
              </label>
            )}
          </fieldset>
        )
      })}
    </details>
  )
}
