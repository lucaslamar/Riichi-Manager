import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { BotaoToggle } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/Botoes'
import BotaoAjuda from '@/dominios/calculadora-mao/interface/modais/ajuda-secoes/BotaoAjuda'

/**
 * "Essa mão é minha" na finalização das calculadoras (pedido do usuário em
 * 03/12/2026): uma seção depois das Condições, com o "?" e o botão de lá.
 * Vem desligado, para não contar mão de estudo nem a dos outros.
 */
export default function SecaoMaoMinha({
  className,
  minha,
  aoAlternar,
}: {
  className: string
  minha: boolean
  aoAlternar: () => void
}) {
  const { t } = useI18n()
  return (
    <section id="secao-mao-minha" className={className}>
      <span className="rotulo-bloco-opcoes rotulo-com-ajuda">
        {t('profile.badges.title')}
        <BotaoAjuda topico="maoMinha" />
      </span>
      <div className="linha-opcoes-mao">
        <BotaoToggle rotulo={t('profile.myHand.label')} ativo={minha} desabilitado={false} aoClicar={aoAlternar} />
      </div>
    </section>
  )
}
