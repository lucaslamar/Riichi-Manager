import { useState } from 'react'
import { compartilharTexto } from '@/compartilhado/adaptadores/compartilhar'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { usePerfil } from '@/dominios/perfil/interface/usePerfil'
import type { PerguntaTreino } from '@/dominios/centro-treinamento/logica/tipos'
import { desafioDaPergunta, linkDoDesafio } from '../logica/link'
import '@/dominios/desafio-diario/interface/desafio.css'

type Aviso = 'copiado' | 'falhou' | null

/** Endereço do app (com a pasta do GitHub Pages), onde o link do desafio abre. */
const enderecoDoApp = () => `${window.location.origin}${import.meta.env.BASE_URL}`

/**
 * "Desafiar amigo" na correção: manda a mesma mão por link (Web Share ou cópia),
 * com o nome do Perfil. Pergunta de batida não vira link e o botão não aparece.
 */
export function BotaoDesafiarAmigo({ pergunta }: { pergunta: PerguntaTreino }) {
  const { t } = useI18n()
  const perfil = usePerfil()
  const [aviso, setAviso] = useState<Aviso>(null)
  const desafio = desafioDaPergunta(pergunta, perfil?.nome ?? null)
  if (!desafio) return null

  const desafiar = async () => {
    const convite = t('friendChallenge.invite', { question: t(`training.modes.${desafio.tipo}.question`) })
    const resultado = await compartilharTexto(`${convite}\n${linkDoDesafio(enderecoDoApp(), desafio)}`)
    setAviso(resultado === 'copiado' || resultado === 'falhou' ? resultado : null)
  }

  return (
    <>
      <button type="button" className="btn-contorno treino-botao-analisar" onClick={desafiar}>
        <i className="fas fa-handshake" aria-hidden="true" /> {t('friendChallenge.button')}
      </button>
      <p className="desafio-compartilhar-aviso" role="status">
        {aviso && t(aviso === 'copiado' ? 'friendChallenge.copied' : 'friendChallenge.failed')}
      </p>
    </>
  )
}
