import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import {
  gravarFormatoTextoMesas,
  lerFormatoTextoMesas,
  type FormatoTextoMesas,
} from './formatoTextoMesas'

/**
 * Folha de ações do texto das mesas (Clube e Torneio): o texto de sempre ou só os
 * nomes. A última escolha vem primeiro.
 */
export default function FolhaFormatoMesas({
  aoEscolher,
  aoFechar,
  completo = false,
  formatos = ['ventos', 'nomes'],
}: {
  aoEscolher: (formato: FormatoTextoMesas) => void
  aoFechar: () => void
  /** Torneio sem ventos no app: o texto de sempre é "Completo" (status e resultados). */
  completo?: boolean
  /** Os que a tela oferece. A tabela, em texto e em imagem, é só do Clube. */
  formatos?: readonly FormatoTextoMesas[]
}) {
  const { t } = useI18n()
  const todas: { formato: FormatoTextoMesas; icone: string; rotulo: string; ajuda: string }[] = [
    {
      formato: 'ventos',
      icone: 'fa-compass',
      rotulo: t(completo ? 'match.club.shareFormat.full' : 'match.club.shareFormat.winds'),
      ajuda: t(completo ? 'match.club.shareFormat.fullHelp' : 'match.club.shareFormat.windsHelp'),
    },
    {
      formato: 'nomes',
      icone: 'fa-align-left',
      rotulo: t('match.club.shareFormat.names'),
      ajuda: t('match.club.shareFormat.namesHelp'),
    },
    {
      formato: 'imagem',
      icone: 'fa-image',
      rotulo: t('match.club.shareFormat.tableImage'),
      ajuda: t('match.club.shareFormat.tableImageHelp'),
    },
    {
      formato: 'tabela',
      icone: 'fa-table',
      rotulo: t('match.club.shareFormat.tableText'),
      ajuda: t('match.club.shareFormat.tableTextHelp'),
    },
  ]
  const ultimo = lerFormatoTextoMesas()
  const opcoes = todas
    .filter(({ formato }) => formatos.includes(formato))
    .sort((uma, outra) => Number(outra.formato === ultimo) - Number(uma.formato === ultimo))

  return (
    <Modal
      titulo={t('match.club.shareFormat.title')}
      aoFechar={aoFechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
    >
      <ul className="trn-menu trn-compartilhar">
        {opcoes.map((opcao) => (
          <li key={opcao.formato}>
            <button
              type="button"
              aria-label={`${opcao.rotulo}. ${opcao.ajuda}`}
              onClick={() => {
                gravarFormatoTextoMesas(opcao.formato)
                aoEscolher(opcao.formato)
              }}
            >
              <i className={`fas ${opcao.icone}`} aria-hidden="true" />
              <span>
                {opcao.rotulo}
                <small>{opcao.ajuda}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
