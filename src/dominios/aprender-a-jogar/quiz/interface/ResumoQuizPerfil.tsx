import { useEffect, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { BancoQuiz } from '../logica/banco'
import { resumoDoQuiz } from '../logica/progresso'
import { carregarBancoQuiz } from '../persistencia/carregarBanco'
import { useProgressoQuiz } from './useProgressoQuiz'

/**
 * Linhas do Quiz no Resumo do Perfil (dentro do `<dl>`): taxa de acerto,
 * níveis passados e estrelas. Sem o banco (offline na primeira vez), não mostra nada.
 */
export function ResumoQuizPerfil() {
  const { t, numero } = useI18n()
  const progresso = useProgressoQuiz()
  const [banco, setBanco] = useState<BancoQuiz | null>(null)

  useEffect(() => {
    let ativo = true
    carregarBancoQuiz()
      .then((carregado) => ativo && setBanco(carregado))
      .catch(() => undefined)
    return () => {
      ativo = false
    }
  }, [])

  if (!banco) return null
  const resumo = resumoDoQuiz(banco, progresso)

  return (
    <>
      <div>
        <dt>{t('profile.quizAccuracy')}</dt>
        <dd>{resumo.taxaDeAcerto === null ? '—' : `${numero(resumo.taxaDeAcerto)}%`}</dd>
      </div>
      <div>
        <dt>{t('profile.quizLevels')}</dt>
        <dd>
          {numero(resumo.niveisConcluidos)} / {numero(resumo.niveis)}
        </dd>
      </div>
      <div>
        <dt>{t('profile.quizStars')}</dt>
        <dd>
          {numero(resumo.estrelas)} / {numero(resumo.estrelasPossiveis)}
        </dd>
      </div>
    </>
  )
}
