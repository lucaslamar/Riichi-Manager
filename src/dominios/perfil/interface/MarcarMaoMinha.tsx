import { useId, useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import type { MaoMinha } from '../logica/perfil'
import { definirMaoMinha, maoEstaMarcada } from '../persistencia/xpLocal'
import './marcar-mao-minha.css'

/** Um id por mão (pela assinatura), para reabrir o resultado e ver a marca de antes. */
const IDS_DAS_MAOS = new Map<string, string>()

function idDaMao(assinatura: string): string {
  const salvo = IDS_DAS_MAOS.get(assinatura)
  if (salvo) return salvo
  const novo = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  IDS_DAS_MAOS.set(assinatura, novo)
  return novo
}

/**
 * "Essa mão é minha" no resultado das calculadoras (pedido do usuário em
 * 03/12/2026): ligado, a mão conta nas conquistas do Perfil. Vem desligado,
 * para não contar mão de estudo nem a dos outros, e o "?" explica o porquê.
 */
export default function MarcarMaoMinha({
  assinatura,
  resumo,
}: {
  /** A mão e as condições, em texto: a mesma mão reaberta é a mesma marca. */
  assinatura: string
  resumo: () => Omit<MaoMinha, 'id' | 'data'>
}) {
  const { t } = useI18n()
  const [id] = useState(() => idDaMao(assinatura))
  const [minha, setMinha] = useState(() => maoEstaMarcada(id))
  const [explicando, setExplicando] = useState(false)
  const idTitulo = useId()
  const idExplicacao = useId()

  const alternar = () => {
    const nova = !minha
    setMinha(nova)
    definirMaoMinha({ id, data: new Date().toISOString(), ...resumo() }, nova)
  }

  return (
    <div className={`mao-minha${minha ? ' mao-minha--ligada' : ''}`}>
      <div className="mao-minha__linha">
        <button
          type="button"
          role="switch"
          aria-checked={minha}
          aria-labelledby={idTitulo}
          className="mao-minha__chave"
          onClick={alternar}
        >
          <i className={`fas ${minha ? 'fa-hand-sparkles' : 'fa-hand'} mao-minha__icone`} aria-hidden="true" />
          <span id={idTitulo} className="mao-minha__titulo">
            {t('profile.myHand.label')}
          </span>
          <span className="mao-minha__interruptor" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="mao-minha__porque"
          aria-label={t('profile.myHand.why')}
          aria-expanded={explicando}
          aria-controls={idExplicacao}
          onClick={() => setExplicando(!explicando)}
        >
          <i className="fas fa-circle-question" aria-hidden="true" />
        </button>
      </div>
      <p id={idExplicacao} className="mao-minha__explicacao" hidden={!explicando}>
        {t('profile.myHand.help')}
      </p>
    </div>
  )
}
