import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { MAXIMO_CHOMBOS, valorDigitavel, type PenalidadeDigitada } from '../../logica/penalidades'

/** Chombo e penalidade do juiz de um jogador, aberto pela calculadora de pontos. Só grava no Salvar. */
export default function ModalPenalidades({
  nome,
  inicial,
  valorChombo,
  aoSalvar,
  aoFechar,
}: {
  nome: string
  inicial: PenalidadeDigitada
  /** null: a regra paga o chombo na mesa. */
  valorChombo: number | null
  aoSalvar: (digitada: PenalidadeDigitada) => void
  aoFechar: () => void
}) {
  const { t, numero } = useI18n()
  const [digitada, setDigitada] = useState(inicial)

  return (
    <Modal
      titulo={`${t('match.penalties.title')} · ${nome}`}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button type="button" className="btn-primario" onClick={() => aoSalvar(digitada)}>
            {t('players.save')}
          </button>
        </div>
      }
    >
      <p className="cfg-ajuda">{t('match.penalties.help')}</p>
      <p className="cfg-ajuda">
        {valorChombo === null
          ? t('match.penalties.chomboPaid')
          : t('match.penalties.chomboFixed', { points: numero(valorChombo) })}
      </p>
      <div className="fin-penalidade">
        {valorChombo !== null && (
          <label>
            <span>{t('match.penalties.chombo')}</span>
            <select
              value={digitada.chombos}
              onChange={(evento) => setDigitada({ ...digitada, chombos: Number(evento.target.value) })}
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
              if (valorDigitavel(evento.target.value)) setDigitada({ ...digitada, juiz: evento.target.value })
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
              onChange={(evento) => setDigitada({ ...digitada, motivo: evento.target.value })}
            />
          </label>
        )}
      </div>
    </Modal>
  )
}
