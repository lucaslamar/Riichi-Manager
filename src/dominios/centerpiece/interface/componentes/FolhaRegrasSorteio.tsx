import '@/dominios/configuracoes/interface/pagina-regras.css'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { useModoJogoAtual } from '@/compartilhado/modo-jogo/ModoJogoProvider'
import { CartaoSwitch } from '@/dominios/configuracoes/interface/ListaAjustesApp'
import { useConfigClube } from '../hooks/useConfigClube'

/** Regras do sorteio do clube: sortear os ventos, a mesa de Sanma quando sobram 3 (só no Riichi) e o cronômetro. */
export default function FolhaRegrasSorteio({ aoFechar }: { aoFechar: () => void }) {
  const { t } = useI18n()
  const { config, mudarConfig } = useConfigClube()
  const chines = useModoJogoAtual() === 'mcr'

  return (
    <Modal titulo={t('match.club.drawRules')} aoFechar={aoFechar} rotuloFechar={t('actions.close')} tamanho="pequena">
      <div className="clb-regras-sorteio">
        <CartaoSwitch
          icone="fa-compass"
          titulo={t('match.club.drawWinds')}
          descricao={t('match.club.drawWindsHelp')}
          ligado={config.ventos}
          aoMudar={(ventos) => mudarConfig({ ventos })}
        />
        {!chines && (
          <CartaoSwitch
            icone="fa-users"
            titulo={t('match.club.sanmaLeftover')}
            descricao={t('match.club.sanmaLeftoverHelp')}
            ligado={config.sanma}
            aoMudar={(sanma) => mudarConfig({ sanma })}
          />
        )}
        <CartaoSwitch
          icone="fa-stopwatch"
          titulo={t('match.club.stopwatch')}
          descricao={t('match.club.stopwatchHelp')}
          ligado={config.cronometro}
          aoMudar={(cronometro) => mudarConfig({ cronometro })}
        />
      </div>
    </Modal>
  )
}
