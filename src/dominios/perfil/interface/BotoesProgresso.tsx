import { useRef, useState } from 'react'
import { lerArquivoTexto, salvarArquivo } from '@/compartilhado/adaptadores/arquivo'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { nomeDoArquivoProgresso, validarProgresso, type ArquivoProgresso } from '../logica/progresso'
import { exportarProgresso, importarProgresso } from '../persistencia/progressoLocal'

export interface AvisoProgresso {
  tipo: 'ok' | 'erro'
  texto: string
}

/**
 * Botões de exportar e importar o progresso (nome, XP, conquistas e Tutorial)
 * num arquivo .json, ao lado do lápis do Perfil. Importar troca o progresso
 * daqui, depois de confirmar. O resultado vai para `aoAvisar`.
 */
export default function BotoesProgresso({ aoAvisar }: { aoAvisar: (aviso: AvisoProgresso | null) => void }) {
  const { t, idioma } = useI18n()
  const seletor = useRef<HTMLInputElement>(null)
  const [paraImportar, setParaImportar] = useState<ArquivoProgresso | null>(null)

  const exportar = async () => {
    const agora = new Date()
    const arquivo = exportarProgresso(__VERSAO_APP__, agora)
    const resultado = await salvarArquivo(nomeDoArquivoProgresso(agora), JSON.stringify(arquivo))
    if (resultado === 'cancelado') aoAvisar(null)
    else aoAvisar({ tipo: resultado === 'falhou' ? 'erro' : 'ok', texto: t(`profile.progress.result.${resultado}`) })
  }

  const escolherArquivo = async (arquivo: File | undefined) => {
    if (!arquivo) return
    const lido = validarProgresso(await lerArquivoTexto(arquivo))
    if (!lido.ok) {
      aoAvisar({ tipo: 'erro', texto: t(`profile.progress.errors.${lido.erro}`) })
      return
    }
    aoAvisar(null)
    setParaImportar(lido.progresso)
  }

  const importar = (progresso: ArquivoProgresso) => {
    setParaImportar(null)
    try {
      importarProgresso(progresso, new Date())
      aoAvisar({ tipo: 'ok', texto: t('profile.progress.imported') })
    } catch {
      aoAvisar({ tipo: 'erro', texto: t('profile.progress.errors.falhouImportar') })
    }
  }

  const dataDoArquivo = (progresso: ArquivoProgresso) =>
    new Intl.DateTimeFormat(idioma, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(progresso.exportadoEm))

  return (
    <>
      <button
        type="button"
        className="perfil-acao"
        aria-label={t('profile.progress.export')}
        title={t('profile.progress.export')}
        onClick={exportar}
      >
        <i className="fas fa-download" aria-hidden="true" />
        <span>{t('profile.actions.export')}</span>
      </button>
      <button
        type="button"
        className="perfil-acao"
        aria-label={t('profile.progress.import')}
        title={t('profile.progress.import')}
        onClick={() => seletor.current?.click()}
      >
        <i className="fas fa-upload" aria-hidden="true" />
        <span>{t('profile.actions.import')}</span>
      </button>
      <input
        ref={seletor}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(evento) => {
          void escolherArquivo(evento.target.files?.[0])
          evento.target.value = ''
        }}
      />

      {paraImportar && (
        <Modal
          titulo={t('profile.progress.confirmTitle')}
          aoFechar={() => setParaImportar(null)}
          rotuloFechar={t('actions.close')}
          tamanho="pequena"
          rodape={
            <div className="modal-nome-perfil__acoes">
              <button type="button" className="btn-contorno" onClick={() => setParaImportar(null)}>
                {t('actions.cancel')}
              </button>
              <button type="button" className="btn-primario" onClick={() => importar(paraImportar)}>
                {t('profile.progress.import')}
              </button>
            </div>
          }
        >
          <p>{t('profile.progress.confirmText', { date: dataDoArquivo(paraImportar) })}</p>
        </Modal>
      )}
    </>
  )
}
