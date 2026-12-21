import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import FolhaFormatoMesas from '@/compartilhado/interface/componentes/sorteio/FolhaFormatoMesas'
import type { Relatorio } from '@/compartilhado/relatorio/relatorio'
import { useEnviarRelatorio } from '../hooks/useEnviarRelatorio'

/** Opção a mais da folha (ex.: PDF no Ranking, Transferir torneio nas Mesas). */
interface OpcaoCompartilhar {
  icone: string
  rotulo: string
  ajuda?: string
  aoTocar: () => void
}

/**
 * Folha do botão Compartilhar (topo das Mesas e do Ranking): o relatório como texto
 * para o WhatsApp ou como imagem PNG, e as opções da tela logo abaixo.
 */
export default function FolhaCompartilhar({
  relatorio,
  nomeArquivo,
  aoAvisar,
  aoFechar,
  extras = [],
  mesasSoNomes,
}: {
  /** Montado só ao tocar, com os dados do momento. */
  relatorio: () => Relatorio
  /** Sem extensão: vira "<nome>.png". */
  nomeArquivo: string
  aoAvisar: (mensagem: string) => void
  aoFechar: () => void
  extras?: readonly OpcaoCompartilhar[]
  /** Nas Mesas: o Texto pergunta antes se vai o de sempre ou só os nomes, uma mesa por linha. */
  mesasSoNomes?: { texto: () => string; titulo: string; completo: boolean }
}) {
  const { t } = useI18n()
  const { texto, enviarTexto, imagem, gerando } = useEnviarRelatorio({ relatorio, nomeArquivo, aoAvisar, aoFechar })
  const [escolhendoFormato, setEscolhendoFormato] = useState(false)

  if (escolhendoFormato && mesasSoNomes) {
    return (
      <FolhaFormatoMesas
        completo={mesasSoNomes.completo}
        aoFechar={aoFechar}
        aoEscolher={(formato) =>
          formato === 'nomes' ? enviarTexto(mesasSoNomes.texto(), mesasSoNomes.titulo) : texto()
        }
      />
    )
  }

  const opcoes: OpcaoCompartilhar[] = [
    { icone: 'fab fa-whatsapp', rotulo: t('tournament.share.text'), ajuda: t('tournament.share.textHelp'), aoTocar: mesasSoNomes ? () => setEscolhendoFormato(true) : texto },
    { icone: 'fas fa-image', rotulo: t('tournament.share.image'), ajuda: t('tournament.share.imageHelp'), aoTocar: imagem },
    ...extras,
  ]

  return (
    <Modal titulo={t('tournament.share.title')} aoFechar={aoFechar} rotuloFechar={t('actions.close')} tamanho="pequena">
      <ul className="trn-menu trn-compartilhar">
        {opcoes.map((opcao) => (
          <li key={opcao.rotulo}>
            <button type="button" onClick={opcao.aoTocar} disabled={gerando}>
              <i className={opcao.icone.includes(' ') ? opcao.icone : `fas ${opcao.icone}`} aria-hidden="true" />
              <span>
                {opcao.rotulo}
                {opcao.ajuda && <small>{opcao.ajuda}</small>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
