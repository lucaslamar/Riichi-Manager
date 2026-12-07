import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { PEDRAS_TREINO, type AjustesTreino } from '../logica/tipos'

/** Escolha de uma opção em botões grandes (também nas opções do Simulador). */
export function OpcoesAjuste<T extends string | number>({
  rotulo,
  opcoes,
  atual,
  nome,
  aoEscolher,
}: {
  rotulo: string
  opcoes: readonly T[]
  atual: T
  nome: (opcao: T) => string
  aoEscolher: (opcao: T) => void
}) {
  return (
    <fieldset className="treino-ajuste">
      <legend>{rotulo}</legend>
      <div className="treino-ajuste-opcoes" role="radiogroup" aria-label={rotulo}>
        {opcoes.map((opcao) => (
          <button
            key={opcao}
            type="button"
            role="radio"
            aria-checked={atual === opcao}
            className={`treino-ajuste-opcao ${atual === opcao ? 'ativo' : ''}`}
            onClick={() => aoEscolher(opcao)}
          >
            {nome(opcao)}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * Engrenagem discreta no cabeçalho do modo, como a da Calculadora: abre a
 * as pedras da mão. Trocar vale na hora e traz outra mão. Sem dificuldade: as
 * mãos vêm misturadas (decisão do usuário em 03/12/2026).
 */
export function BotaoAjustesTreino({
  ajustes,
  aoMudar,
}: {
  ajustes: AjustesTreino
  aoMudar: (ajustes: AjustesTreino) => void
}) {
  const { t } = useI18n()
  const [aberto, setAberto] = useState(false)

  return (
    <>
      <button
        type="button"
        className="botao-voltar-tela botao-acao-tela"
        aria-label={t('training.settings.button')}
        title={t('training.settings.button')}
        aria-haspopup="dialog"
        onClick={() => setAberto(true)}
      >
        <i className="fas fa-sliders" aria-hidden="true" />
      </button>
      {aberto && (
        <Modal
          titulo={t('training.settings.title')}
          aoFechar={() => setAberto(false)}
          rotuloFechar={t('actions.close')}
          tamanho="pequena"
        >
          <p className="treino-ajuste-ajuda">{t('training.settings.help')}</p>
          <OpcoesAjuste
            rotulo={t('training.settings.tiles')}
            opcoes={PEDRAS_TREINO}
            atual={ajustes.pedras}
            nome={(pedras) => t(`training.tiles.${pedras}`)}
            aoEscolher={(pedras) => aoMudar({ ...ajustes, pedras })}
          />
        </Modal>
      )}
    </>
  )
}
