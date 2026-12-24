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
}: {
  entradas: readonly EntradaLista[]
  podeFormarMesa: boolean
  aoAdicionar: () => void
  aoFormarMesa: () => void
}) {
  const { t } = useI18n()
  const [aberto, setAberto] = useState(false)
  if (entradas.length === 0) {
    return (
      <div className="clb-de-fora">
        <button type="button" className="btn-contorno clb-mesa-botao" aria-haspopup="dialog" onClick={aoAdicionar}>
          <i className="fas fa-user-plus" aria-hidden="true" /> {t('match.club.addLate')}
        </button>
      </div>
    )
  }

  const escondidos = entradas.length - NOMES_A_VISTA
  const visiveis = aberto ? entradas : entradas.slice(0, NOMES_A_VISTA)
  const titulo = t('match.club.sitOutTitle', { count: entradas.length })

  return (
    <section className="clb-mesa clb-de-fora" aria-label={titulo}>
      <div className="clb-de-fora-topo">
        <h3 className="clb-mesa-titulo">
          {titulo} ({entradas.length})
        </h3>
        <button
          type="button"
          className="cm-btn-icone"
          aria-label={t('match.club.addLate')}
          title={t('match.club.addLate')}
          aria-haspopup="dialog"
          onClick={aoAdicionar}
        >
          <i className="fas fa-user-plus" aria-hidden="true" />
        </button>
      </div>
      <ul className="clb-mesa-assentos" aria-label={titulo}>
        {visiveis.map((entrada, indice) => (
          <li key={indice} className="clb-assento clb-assento--sem-vento">
            <NomeDoAssento entrada={entrada} />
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
      {podeFormarMesa ? (
        <button type="button" className="btn-primario clb-mesa-botao" onClick={aoFormarMesa}>
          <i className="fas fa-shuffle" aria-hidden="true" /> {t('match.club.formTable')}
        </button>
      ) : (
        <p className="clb-mesa-aviso clb-de-fora-ajuda">{t('match.club.sitOutHelp', { count: entradas.length })}</p>
      )}
    </section>
  )
}
