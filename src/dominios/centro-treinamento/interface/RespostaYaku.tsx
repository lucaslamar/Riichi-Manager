import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { nomeYakuExibido } from '@/dominios/calculadora-mao/logica/nomesYaku'
import { NOME_DA_DORA } from '../logica/batida'
import type { PerguntaYaku, RespostaYaku as Resposta } from '../logica/tipos'

type EstadoItem = 'marcado' | 'certo' | 'faltou' | 'errado' | ''

const ICONE: Partial<Record<EstadoItem, string>> = {
  marcado: 'fa-check',
  certo: 'fa-check',
  faltou: 'fa-plus',
  errado: 'fa-xmark',
}

/** Para o leitor de tela, depois de responder. */
const ROTULO_DO_ITEM: Record<EstadoItem, string> = {
  marcado: '',
  certo: 'training.feedback.yakuRight',
  faltou: 'training.feedback.yakuMissed',
  errado: 'training.feedback.yakuWrong',
  '': '',
}

type Dora = keyof typeof NOME_DA_DORA

const MAXIMO_DE_DORAS = 12

/**
 * Marcar os Yaku da lista e contar Dora, Ura-dora (com Riichi) e Aka dora no − e +.
 * Depois de responder, cada Yaku mostra se estava certo, faltou marcar ou não tem,
 * e cada contador mostra quantas eram.
 */
export function RespostaYaku({
  pergunta,
  resposta,
  aoResponder,
}: {
  pergunta: PerguntaYaku
  resposta: Resposta | null
  aoResponder: (resposta: Resposta) => void
}) {
  const { t, idioma } = useI18n()
  const [marcados, setMarcados] = useState<string[]>([])
  const [doras, setDoras] = useState<Record<Dora, number>>({ dora: 0, ura: 0, aka: 0 })
  const atual = resposta ?? { yaku: marcados, ...doras }
  const certa = pergunta.resposta
  const contadores: Dora[] = pergunta.batida.riichi ? ['dora', 'ura', 'aka'] : ['dora', 'aka']

  const estado = (nome: string): EstadoItem => {
    const marcado = atual.yaku.includes(nome)
    if (!resposta) return marcado ? 'marcado' : ''
    if (certa.yaku.includes(nome)) return marcado ? 'certo' : 'faltou'
    return marcado ? 'errado' : ''
  }
  const alternar = (nome: string) =>
    setMarcados((atuais) => (atuais.includes(nome) ? atuais.filter((outro) => outro !== nome) : [...atuais, nome]))
  const somar = (dora: Dora, passo: number) =>
    setDoras((atuais) => ({ ...atuais, [dora]: Math.min(MAXIMO_DE_DORAS, Math.max(0, atuais[dora] + passo)) }))

  return (
    <div className="treino-resposta-yaku">
      <ul className="treino-yaku" aria-label={t('training.session.yakuList')}>
        {pergunta.opcoes.map((nome) => {
          const item = estado(nome)
          return (
            <li key={nome}>
              <button
                type="button"
                className={`treino-yaku-item ${item}`}
                aria-pressed={atual.yaku.includes(nome)}
                disabled={resposta !== null}
                onClick={() => alternar(nome)}
              >
                <span>{nomeYakuExibido(nome, idioma)}</span>
                {ICONE[item] && <i className={`fas ${ICONE[item]}`} aria-hidden="true" />}
                {resposta && item && <span className="sr-only">{t(ROTULO_DO_ITEM[item])}</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <div className="treino-doras">
        {contadores.map((dora) => {
          const nome = nomeYakuExibido(NOME_DA_DORA[dora], idioma)
          const errada = resposta !== null && atual[dora] !== certa[dora]
          return (
            <div key={dora} className={`treino-contador${errada ? ' errado' : ''}`}>
              <span className="treino-contador-nome">{nome}</span>
              <button
                type="button"
                aria-label={t('training.session.less', { name: nome })}
                disabled={resposta !== null || atual[dora] === 0}
                onClick={() => somar(dora, -1)}
              >
                <i className="fas fa-minus" aria-hidden="true" />
              </button>
              <output aria-live="polite">{atual[dora]}</output>
              <button
                type="button"
                aria-label={t('training.session.more', { name: nome })}
                disabled={resposta !== null || atual[dora] === MAXIMO_DE_DORAS}
                onClick={() => somar(dora, 1)}
              >
                <i className="fas fa-plus" aria-hidden="true" />
              </button>
              {errada && <span className="treino-contador-certo">{t('training.feedback.wasCount', { n: certa[dora] })}</span>}
            </div>
          )
        })}
      </div>
      {!resposta && (
        <button
          type="button"
          className="treino-botao-principal treino-confirmar"
          disabled={marcados.length === 0}
          onClick={() => aoResponder({ yaku: marcados, ...doras })}
        >
          {t('training.session.confirm')}
        </button>
      )}
    </div>
  )
}
