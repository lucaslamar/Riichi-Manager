import { useEffect, useRef } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { PERGUNTAS_POR_SESSAO } from '../logica/sessao'
import type { RespostaDada } from './useSessaoTreino'

/** Fim da sessão: acertos, uma marca por pergunta, o XP ganho e o que fazer agora. */
export function ResultadoSessao({
  acertos,
  respostas,
  bonus,
  xpTotal,
  aoRecomecar,
  aoVoltar,
}: {
  acertos: number
  respostas: RespostaDada[]
  bonus: number
  xpTotal: number
  aoRecomecar: () => void
  aoVoltar: () => void
}) {
  const { t } = useI18n()
  const tituloRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    tituloRef.current?.focus()
  }, [])

  return (
    <section className="treino-resultado" aria-labelledby="treino-resultado-titulo">
      <h2 id="treino-resultado-titulo" ref={tituloRef} tabIndex={-1}>
        {t('training.result.score', { n: acertos, total: PERGUNTAS_POR_SESSAO })}
      </h2>
      <ol className="treino-marcas" aria-hidden="true">
        {respostas.map((dada, indice) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: uma marca por pergunta, na ordem
          <li key={indice} className={dada.certa ? 'certa' : 'errada'}>
            <i className={`fas ${dada.certa ? 'fa-check' : 'fa-xmark'}`} />
          </li>
        ))}
      </ol>
      {bonus > 0 && <p className="treino-xp">{t('training.result.perfect', { n: bonus })}</p>}
      <p>{t('training.result.xp', { n: xpTotal })}</p>
      <div className="treino-resultado-acoes">
        <button type="button" className="treino-botao-principal" onClick={aoRecomecar}>
          {t('training.result.again')}
        </button>
        <button type="button" className="treino-botao-secundario" onClick={aoVoltar}>
          {t('training.result.back')}
        </button>
      </div>
    </section>
  )
}
