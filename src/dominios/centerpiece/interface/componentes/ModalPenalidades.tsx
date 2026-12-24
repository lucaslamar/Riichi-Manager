import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { ControleNumericoHanFu } from '@/dominios/calculadora-han-fu/interface/componentes/ControlesHanFu'
import {
  MAXIMO_CHOMBOS,
  PASSO_JUIZ,
  somarAoJuiz,
  valorDigitavel,
  type PenalidadeDigitada,
} from '../../logica/penalidades'
import BotoesOpcao from './BotoesOpcao'

export interface AtrasoDoJogador {
  minutos: number
  /** Acima dele é W.O. */
  limite: number
  porMinuto: number
}

/** W.O., atraso, chombo e penalidade do juiz de um jogador, aberto pela calculadora de pontos. */
export default function ModalPenalidades({
  titulo,
  inicial,
  saiu,
  valorChombo,
  atraso,
  aoSalvar,
  aoFechar,
}: {
  titulo: string
  inicial: PenalidadeDigitada
  /** Saiu no meio. Ausente: a mesa não tem W.O. (Sanma). */
  saiu?: boolean
  /** null: a regra paga o chombo na mesa. */
  valorChombo: number | null
  /** Ausente: fora do torneio não há atraso. */
  atraso?: AtrasoDoJogador
  aoSalvar: (digitada: PenalidadeDigitada, saiu: boolean, minutos: number) => void
  aoFechar: () => void
}) {
  const { t, numero } = useI18n()
  const [digitada, setDigitada] = useState(inicial)
  const [comWo, setComWo] = useState(!!saiu)
  const [minutos, setMinutos] = useState(atraso?.minutos ?? 0)
  const somarJuiz = (quanto: number) =>
    setDigitada({ ...digitada, juiz: somarAoJuiz(digitada.juiz, quanto, numero) })

  return (
    <Modal
      titulo={titulo}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      rodape={
        <div className="ptd-acoes-folha">
          <button type="button" className="btn-contorno" onClick={aoFechar}>
            {t('actions.cancel')}
          </button>
          <button type="button" className="btn-primario" onClick={() => aoSalvar(digitada, comWo, minutos)}>
            {t('players.save')}
          </button>
        </div>
      }
    >
      <div className="fin-penalidade">
        {saiu !== undefined && (
          <div className="fin-penalidade-campo">
            <span>{t('match.penalties.left')}</span>
            <BotoesOpcao<'sim' | 'nao'>
              rotulo={t('match.penalties.left')}
              valor={comWo ? 'sim' : 'nao'}
              aoEscolher={(escolha) => setComWo(escolha === 'sim')}
              opcoes={[
                { valor: 'sim', rotulo: t('tableConfig.yes') },
                { valor: 'nao', rotulo: t('tableConfig.no') },
              ]}
            />
          </div>
        )}
        {atraso && (
          <ControleNumericoHanFu
            rotulo={t('tournament.wo.late')}
            valor={minutos}
            minimo={0}
            maximo={atraso.limite}
            ariaMenos={t('tournament.wo.lateLess')}
            ariaMais={t('tournament.wo.lateMore')}
            aoMudar={setMinutos}
            descricao={t('tournament.wo.lateHelp', { rate: numero(atraso.porMinuto), max: atraso.limite })}
          />
        )}
        {valorChombo === null ? (
          <p className="cfg-ajuda">{t('match.penalties.chomboPaid')}</p>
        ) : (
          <ControleNumericoHanFu
            rotulo={t('match.penalties.chombo')}
            valor={digitada.chombos}
            minimo={0}
            maximo={MAXIMO_CHOMBOS}
            ariaMenos={t('match.penalties.chomboLess')}
            ariaMais={t('match.penalties.chomboMore')}
            aoMudar={(chombos) => setDigitada({ ...digitada, chombos })}
            descricao={t('match.penalties.chomboFixed', { points: numero(valorChombo) })}
          />
        )}
        <ControleNumericoHanFu
          rotulo={`${t('match.penalties.judge')} (−)`}
          valor={0}
          minimo={0}
          maximo={999}
          ariaMenos={t('match.penalties.judgeLess', { points: PASSO_JUIZ })}
          ariaMais={t('match.penalties.judgeMore', { points: PASSO_JUIZ })}
          desabilitarMenos={digitada.juiz === ''}
          aoMudar={() => {}}
          aoDiminuir={() => somarJuiz(-PASSO_JUIZ)}
          aoAumentar={() => somarJuiz(PASSO_JUIZ)}
          descricao={t('match.penalties.judgeType')}
          campo={
            <input
              className="fin-penalidade-numero"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              aria-label={t('match.penalties.judge')}
              value={digitada.juiz}
              onChange={(evento) => {
                if (valorDigitavel(evento.target.value)) setDigitada({ ...digitada, juiz: evento.target.value })
              }}
            />
          }
        />
        {/* Sem valor, o motivo não teria o que explicar. */}
        {digitada.juiz !== '' && (
          <label className="fin-penalidade-campo">
            <span>{t('match.penalties.reason')}</span>
            <input
              type="text"
              maxLength={80}
              value={digitada.motivo}
              onChange={(evento) => setDigitada({ ...digitada, motivo: evento.target.value })}
            />
          </label>
        )}
        <p className="cfg-ajuda">{t('match.penalties.help')}</p>
      </div>
    </Modal>
  )
}
