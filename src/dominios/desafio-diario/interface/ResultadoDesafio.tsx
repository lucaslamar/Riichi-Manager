import { useEffect, useRef, type ReactNode } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { tempoCurto } from '../logica/desafio'
import type { Desafio, RegistroDia } from '../logica/tipos'

const ICONE = {
  certa: 'fa-circle-check',
  aceitavel: 'fa-circle-half-stroke',
  errada: 'fa-circle-xmark',
}

/**
 * Fim do dia: pontos, tempo e uma linha por desafio (com ícone além da cor).
 * Embaixo, jogar de novo como treino (sem XP) e voltar ao Perfil.
 */
export function ResultadoDesafio({
  desafios,
  registro,
  emTreino,
  acoes,
  aoJogarDeNovo,
  aoSair,
}: {
  desafios: Desafio[]
  registro: RegistroDia
  emTreino: boolean
  acoes?: ReactNode
  aoJogarDeNovo: () => void
  aoSair: () => void
}) {
  const { t, numero } = useI18n()
  const tituloRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    tituloRef.current?.focus()
  }, [])

  return (
    <section className="desafio-resultado" aria-labelledby="desafio-resultado-titulo">
      <h2 id="desafio-resultado-titulo" ref={tituloRef} tabIndex={-1}>
        {t(emTreino ? 'daily.result.practiceTitle' : 'daily.result.title')}
      </h2>
      <p className="desafio-placar-final">
        <strong>
          {t('daily.result.score', {
            score: numero(registro.acertos),
            total: numero(desafios.length),
          })}
        </strong>
        <span>
          <i className="fas fa-stopwatch" aria-hidden="true" /> {tempoCurto(registro.tempoMs)}
        </span>
      </p>
      <ol className="desafio-linhas">
        {registro.respostas.map(({ id, resultado }, posicao) => {
          const desafio = desafios.find((item) => item.id === id) ?? desafios[posicao]
          return (
            <li key={id} className={resultado}>
              <i className={`fas ${ICONE[resultado]}`} aria-hidden="true" />
              <span>
                {numero(posicao + 1)}. {desafio ? t(`daily.types.${desafio.tipo}`) : id}
              </span>
              <span>{t(`daily.result.${resultado}`)}</span>
            </li>
          )
        })}
      </ol>
      {acoes}
      <div className="desafio-resultado-botoes">
        <button type="button" className="treino-botao-principal" onClick={aoSair}>
          {t('daily.result.back')}
        </button>
        <button type="button" className="desafio-botao-secundario" onClick={aoJogarDeNovo}>
          <i className="fas fa-rotate-right" aria-hidden="true" /> {t('daily.result.again')}
        </button>
      </div>
    </section>
  )
}
