import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { nomeYakuExibido } from '@/dominios/calculadora-mao/logica/nomesYaku'
import '@/dominios/jogadores/interface/jogadores.css'
import type { Batida } from '../logica/tipos'
import { MaoCompactaBatida } from './BatidaTreino'

const semAcento = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/**
 * Marcar os Yaku numa folha como a de escolher jogador (pedido do usuário em
 * 03/12/2026): os marcados no topo, com o X para tirar, a busca e a lista. Tocar
 * marca ou desmarca, e a folha fica aberta para marcar o próximo. A mão fica
 * presa no topo, junto da busca, porque a folha cobre a da tela.
 */
export function ModalMarcarYaku({
  batida,
  opcoes,
  marcados,
  aoAlternar,
  aoFechar,
}: {
  batida?: Batida
  opcoes: string[]
  marcados: string[]
  aoAlternar: (nome: string) => void
  aoFechar: () => void
}) {
  const { t, idioma } = useI18n()
  const [busca, setBusca] = useState('')
  const nome = (id: string) => nomeYakuExibido(id, idioma)
  const visiveis = opcoes.filter((id) => semAcento(`${nome(id)} ${id}`).includes(semAcento(busca.trim())))

  return (
    <Modal
      titulo={t('training.yaku.modalTitle')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
      className="seletor-jogador treino-modal-yaku"
    >
      <div className="topo-seletor-jogador">
        {batida && <MaoCompactaBatida batida={batida} />}
        {marcados.length > 0 && (
          <ul className="selos-escolhidos" aria-label={t('training.yaku.marked')}>
            {marcados.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className="selo-escolhido"
                  aria-label={t('training.yaku.unmark', { name: nome(id) })}
                  onClick={() => aoAlternar(id)}
                >
                  {nome(id)}
                  <i className="fas fa-xmark" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          className="entrada-jogador"
          type="search"
          value={busca}
          placeholder={t('training.yaku.search')}
          aria-label={t('training.yaku.search')}
          autoComplete="off"
          onChange={(evento) => setBusca(evento.target.value)}
        />
      </div>
      {visiveis.length === 0 ? (
        <p className="vazio-jogadores">{t('training.yaku.noResults')}</p>
      ) : (
        <section className="grupo-seletor-jogador">
          <h3 className="titulo-grupo-jogador">{t('calculator.yakuHeading')}</h3>
          <ul className="lista-seletor-jogador">
            {visiveis.map((id) => {
              const marcado = marcados.includes(id)
              return (
                <li key={id} className="linha-seletor-jogador">
                  <button
                    type="button"
                    className="opcao-seletor-jogador"
                    aria-pressed={marcado}
                    onClick={() => {
                      setBusca('')
                      aoAlternar(id)
                    }}
                  >
                    <span className="dados-jogador">
                      <span className="nome-cadastro">{nome(id)}</span>
                    </span>
                    {marcado && <i className="fas fa-check treino-yaku-marcado" aria-hidden="true" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <button type="button" className="treino-botao-principal treino-modal-yaku-pronto" onClick={aoFechar}>
        {t('training.yaku.done')}
      </button>
    </Modal>
  )
}
