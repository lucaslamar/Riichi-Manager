import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { EntradaLista } from '../../logica/listaClube'
import NomeDoAssento from './NomeDoAssento'

/** Até esse tanto de nomes fica à vista. Com mais, um botão mostra todos. */
const NOMES_A_VISTA = 4

/**
 * Quem fica de fora, no mesmo desenho das mesas. Quem chega depois entra aqui e, com
 * 4 esperando, dá para formar uma mesa na hora. Sem ninguém de fora, só o botão de adicionar.
 */
export default function PainelFicamDeFora({
  entradas,
  podeFormarMesa,
  aoAdicionar,
  aoFormarMesa,
  aoTirar,
}: {
  entradas: readonly EntradaLista[]
  podeFormarMesa: boolean
  aoAdicionar: () => void
  aoFormarMesa: () => void
  /** A pessoa foi embora. */
  aoTirar: (entrada: EntradaLista) => void
}) {
  const { t } = useI18n()
  const [aberto, setAberto] = useState(false)
  const botaoAdicionar = (
    <button type="button" className="btn-contorno clb-mesa-botao" aria-haspopup="dialog" onClick={aoAdicionar}>
      <i className="fas fa-user-plus" aria-hidden="true" /> {t('match.club.addLate')}
    </button>
  )
  if (entradas.length === 0) return <div className="clb-de-fora">{botaoAdicionar}</div>

  const escondidos = entradas.length - NOMES_A_VISTA
  const visiveis = aberto ? entradas : entradas.slice(0, NOMES_A_VISTA)
  const titulo = t('match.club.sitOutTitle', { count: entradas.length })

  return (
    <section className="clb-mesa clb-de-fora" aria-label={titulo}>
      <h3 className="clb-mesa-titulo">
        {titulo} ({entradas.length})
      </h3>
      {!podeFormarMesa && (
        <p className="clb-mesa-aviso clb-de-fora-ajuda">{t('match.club.sitOutHelp', { count: entradas.length })}</p>
      )}
      <ul className="clb-mesa-assentos" aria-label={titulo}>
        {visiveis.map((entrada, indice) => (
          <li key={indice} className="clb-assento clb-assento--sem-vento clb-de-fora-pessoa">
            <NomeDoAssento entrada={entrada} />
            <button
              type="button"
              className="cm-btn-icone"
              aria-label={t('match.club.sitOutRemove', { name: entrada.nome })}
              title={t('match.club.sitOutRemove', { name: entrada.nome })}
              aria-haspopup="dialog"
              onClick={() => aoTirar(entrada)}
            >
              <i className="fas fa-trash" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {escondidos > 0 && (
        <button
          type="button"
          className="clb-de-fora-expandir"
          aria-label={aberto ? t('match.club.sitOutLess') : t('match.club.sitOutMore', { count: escondidos })}
          aria-expanded={aberto}
          onClick={() => setAberto(!aberto)}
        >
          <span>
            {!aberto && `+${escondidos}`}
            <i className={`fas fa-chevron-${aberto ? 'up' : 'down'}`} aria-hidden="true" />
          </span>
        </button>
      )}
      {podeFormarMesa && (
        <button type="button" className="btn-primario clb-mesa-botao" onClick={aoFormarMesa}>
          <i className="fas fa-shuffle" aria-hidden="true" /> {t('match.club.formTable')}
        </button>
      )}
      {botaoAdicionar}
    </section>
  )
}
