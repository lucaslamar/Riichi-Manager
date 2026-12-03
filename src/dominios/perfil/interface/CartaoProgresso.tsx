import { useId, useRef, useState } from 'react'
import { lerArquivoTexto, salvarArquivo, type ResultadoArquivo } from '@/compartilhado/adaptadores/arquivo'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import {
  nomeDoArquivoProgresso,
  validarProgresso,
  type ArquivoProgresso,
  type ErroProgresso,
} from '../logica/progresso'
import { exportarProgresso, importarProgresso } from '../persistencia/progressoLocal'

type Aviso =
  | { tipo: 'exportado'; resultado: Exclude<ResultadoArquivo, 'cancelado'> }
  | { tipo: 'importado' }
  | { tipo: 'erro'; erro: ErroProgresso | 'falhouImportar' }

/**
 * Exportar e importar o progresso (nome, XP, conquistas e Tutorial) num
 * arquivo .json, para trocar de celular. Importar troca o progresso daqui,
 * depois de confirmar.
 */
export default function CartaoProgresso() {
  const { t, idioma } = useI18n()
  const idTitulo = useId()
  const seletor = useRef<HTMLInputElement>(null)
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [paraImportar, setParaImportar] = useState<ArquivoProgresso | null>(null)

  const exportar = async () => {
    const agora = new Date()
    const arquivo = exportarProgresso(__VERSAO_APP__, agora)
    const resultado = await salvarArquivo(nomeDoArquivoProgresso(agora), JSON.stringify(arquivo))
    setAviso(resultado === 'cancelado' ? null : { tipo: 'exportado', resultado })
  }

  const escolherArquivo = async (arquivo: File | undefined) => {
    if (!arquivo) return
    const lido = validarProgresso(await lerArquivoTexto(arquivo))
    if (!lido.ok) {
      setAviso({ tipo: 'erro', erro: lido.erro })
      return
    }
    setAviso(null)
    setParaImportar(lido.progresso)
  }

  const importar = (progresso: ArquivoProgresso) => {
    setParaImportar(null)
    try {
      importarProgresso(progresso, new Date())
      setAviso({ tipo: 'importado' })
    } catch {
      setAviso({ tipo: 'erro', erro: 'falhouImportar' })
    }
  }

  const dataDoArquivo = (progresso: ArquivoProgresso) =>
    new Intl.DateTimeFormat(idioma, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(progresso.exportadoEm))

  return (
    <section className="perfil-cartao perfil-progresso-arquivo" aria-labelledby={idTitulo}>
      <h2 id={idTitulo}>{t('profile.progress.title')}</h2>
      <p>{t('profile.progress.help')}</p>
      <div className="perfil-progresso-arquivo__acoes">
        <button type="button" className="btn-contorno" onClick={exportar}>
          <i className="fas fa-file-export" aria-hidden="true" />
          {t('profile.progress.export')}
        </button>
        <button type="button" className="btn-contorno" onClick={() => seletor.current?.click()}>
          <i className="fas fa-file-import" aria-hidden="true" />
          {t('profile.progress.import')}
        </button>
      </div>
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
      {aviso?.tipo === 'exportado' && (
        <p className={aviso.resultado === 'falhou' ? 'perfil-aviso-erro' : 'perfil-aviso-ok'} role="status">
          {t(`profile.progress.result.${aviso.resultado}`)}
        </p>
      )}
      {aviso?.tipo === 'importado' && (
        <p className="perfil-aviso-ok" role="status">
          {t('profile.progress.imported')}
        </p>
      )}
      {aviso?.tipo === 'erro' && (
        <p className="perfil-aviso-erro" role="alert">
          {t(`profile.progress.errors.${aviso.erro}`)}
        </p>
      )}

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
    </section>
  )
}
