import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { agendarFimDoAviso } from '@/compartilhado/preferencias/tempoDosAvisos'
import { usePreferencias } from '@/compartilhado/preferencias/PreferenciasProvider'
import { assinarConquistasNovas, assinarSubidaRank } from '../persistencia/xpLocal'
import { nomeDoRank } from './nomeRank'
import { nomeDaConquista } from './textoConquista'
import './aviso-subida-rank.css'

/** Quanto tempo cada aviso fica na tela. */
const TEMPO_AVISO = 4000

interface Aviso {
  chave: number
  icone: string
  texto: string
}

let proximaChave = 0

/**
 * "Você subiu para Adepto 1!" e "Conquista desbloqueada": avisos passageiros no
 * topo, por cima de tudo (também do Tutorial e da partida). Chegando vários,
 * aparecem um depois do outro. Tocar fecha.
 */
export default function AvisoSubidaRank() {
  const { t } = useI18n()
  const { tempoAvisos } = usePreferencias()
  const [fila, setFila] = useState<Aviso[]>([])
  const atual = fila[0]

  useEffect(() => {
    const enfileirar = (icone: string, texto: string) =>
      setFila((anterior) => [...anterior, { chave: (proximaChave += 1), icone, texto }])
    const pararRank = assinarSubidaRank((rank) =>
      enfileirar('fa-medal', t('profile.rankUp', { rank: nomeDoRank(rank, t) })),
    )
    const pararConquistas = assinarConquistasNovas((ids) =>
      enfileirar(
        'fa-trophy',
        ids.length === 1
          ? t('profile.badges.unlocked', { name: nomeDaConquista(ids[0], t) })
          : t('profile.badges.unlockedMany', { count: ids.length }),
      ),
    )
    return () => {
      pararRank()
      pararConquistas()
    }
  }, [t])

  const fechar = () => setFila((anterior) => anterior.slice(1))

  useEffect(() => {
    if (!atual) return
    const tempo = agendarFimDoAviso(() => setFila((anterior) => anterior.slice(1)), TEMPO_AVISO)
    return () => window.clearTimeout(tempo)
  }, [atual])

  return createPortal(
    <div className="aviso-subida-rank__regiao" role="status" aria-live="polite">
      {atual && (
        <button
          key={atual.chave}
          type="button"
          className="aviso-subida-rank"
          aria-label={`${atual.texto} ${t('actions.close')}`}
          onClick={fechar}
        >
          <i className={`fas ${atual.icone}`} aria-hidden="true" />
          <span>{atual.texto}</span>
          {tempoAvisos === 'manual' && <i className="fas fa-xmark aviso-subida-rank__fechar" aria-hidden="true" />}
        </button>
      )}
    </div>,
    document.body,
  )
}
