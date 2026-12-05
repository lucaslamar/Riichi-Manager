import { useState } from 'react'
import { compartilharTexto } from '@/compartilhado/adaptadores/compartilhar'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { dataCurta, tempoCurto } from '../logica/desafio'
import { textoDeCompartilhar } from '../logica/resumo'
import type { RegistroDia } from '../logica/tipos'

type Aviso = 'copiado' | 'falhou' | null

/** Compartilha o resultado do dia (Web Share) ou copia o texto, e diz quando copiou. */
export function BotaoCompartilharDia({ data, registro, total }: { data: string; registro: RegistroDia; total: number }) {
  const { t, numero } = useI18n()
  const [aviso, setAviso] = useState<Aviso>(null)

  const compartilhar = async () => {
    const titulo = t('daily.share.title', { date: dataCurta(data) })
    const nota = t('daily.result.score', { score: numero(registro.acertos), total: numero(total) })
    const resultado = await compartilharTexto(textoDeCompartilhar(titulo, nota, tempoCurto(registro.tempoMs), registro))
    setAviso(resultado === 'copiado' || resultado === 'falhou' ? resultado : null)
  }

  return (
    <div className="desafio-compartilhar">
      <button type="button" className="desafio-botao-secundario" onClick={compartilhar}>
        <i className="fas fa-share-nodes" aria-hidden="true" /> {t('daily.share.button')}
      </button>
      <p className="desafio-compartilhar-aviso" role="status">
        {aviso && t(aviso === 'copiado' ? 'daily.share.copied' : 'daily.share.failed')}
      </p>
    </div>
  )
}
