import { useState } from 'react'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { BotaoToggle } from '@/dominios/calculadora-mao/interface/compartilhado/componentes/Botoes'
import BotaoAjuda from '@/dominios/calculadora-mao/interface/modais/ajuda-secoes/BotaoAjuda'
import SeletorJogador from '@/dominios/jogadores/interface/componentes/SeletorJogador'
import { useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import { partesDoNome } from '@/dominios/jogadores/logica/jogadores'
import { lembrarDono, lerDonosRecentes } from '../persistencia/perfisFantasmaLocal'

/**
 * "De quem é a mão?" na finalização das calculadoras (pedido do usuário em
 * 03/12/2026, no lugar do "Essa mão é minha"): o botão mostra a dona da mão e
 * abre a escolha de jogador, com você, os 4 últimos escolhidos aqui, os
 * favoritos e todos. Vem em Ninguém, para não contar mão de estudo. Tocar de
 * novo em quem já está escolhido volta para Ninguém.
 */
export default function SecaoDonoMao({
  className,
  dono,
  aoEscolher,
}: {
  className: string
  dono: string | null
  aoEscolher: (jogadorId: string | null) => void
}) {
  const { t } = useI18n()
  const { jogadores } = useJogadores()
  const [aberto, setAberto] = useState(false)
  const escolhido = jogadores.find((jogador) => jogador.id === dono)

  const escolher = (jogadorId: string | null) => {
    if (jogadorId) lembrarDono(jogadorId)
    aoEscolher(jogadorId)
    setAberto(false)
  }

  return (
    <section id="secao-mao-minha" className={className}>
      <span className="rotulo-bloco-opcoes rotulo-com-ajuda">
        {t('profile.myHand.label')}
        <BotaoAjuda topico="maoMinha" />
      </span>
      <div className="linha-opcoes-mao">
        <BotaoToggle
          rotulo={escolhido ? partesDoNome(escolhido).principal : t('profile.myHand.none')}
          ativo={!!escolhido}
          desabilitado={false}
          aoClicar={() => setAberto(true)}
        />
      </div>
      {aberto && (
        <SeletorJogador
          titulo={t('profile.myHand.label')}
          idsEscolhidos={escolhido ? [escolhido.id] : []}
          idsRecentes={lerDonosRecentes()}
          aoDesmarcar={() => escolher(null)}
          aoEscolher={(jogador) => escolher(jogador.id)}
          aoFechar={() => setAberto(false)}
        />
      )}
    </section>
  )
}
