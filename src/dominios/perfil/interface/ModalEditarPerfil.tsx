import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import FormJogador from '@/dominios/jogadores/interface/componentes/FormJogador'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import { acoesJogadores, useJogadores } from '@/dominios/jogadores/interface/hooks/useJogadores'
import { TAMANHO_MAXIMO_NOME } from '../logica/perfil'
import { marcarNomePerguntado, salvarIdentidade, unirAoJogador } from '../persistencia/perfilLocal'
import EscolherEu from './EscolherEu'
import { usePerfil } from './usePerfil'

/**
 * Editar perfil, que também abre no primeiro acesso ao Perfil com o formulário
 * inteiro (pedido do usuário em 05/12/2026). "Quem é você nas partidas?" vem
 * primeiro: escolher o jogador traz o nome, o apelido, o clube e os nicks dele,
 * e dá para mudar. Com jogador escolhido, o Salvar grava no cadastro dele e no
 * Perfil, que são a mesma pessoa. Sem jogador, só no Perfil. No primeiro acesso,
 * pular (Depois, X, Esc ou toque fora) não volta a perguntar.
 */
export default function ModalEditarPerfil({ primeiraVez, aoFechar }: { primeiraVez: boolean; aoFechar: () => void }) {
  const { t } = useI18n()
  const perfil = usePerfil()
  const { jogadores } = useJogadores()
  const { euId } = useEu()
  const eu = jogadores.find((jogador) => jogador.id === euId)

  const fechar = () => {
    if (primeiraVez) marcarNomePerguntado()
    aoFechar()
  }

  return (
    <Modal
      titulo={t(primeiraVez ? 'profile.nameQuestion' : 'profile.editName')}
      subtitulo={primeiraVez ? t('profile.nameHelp') : undefined}
      aoFechar={fechar}
      rotuloFechar={t('actions.close')}
      tamanho="pequena"
    >
      <FormJogador
        // Trocar o jogador recomeça o formulário com os dados dele.
        key={eu?.id ?? 'sem-jogador'}
        inicial={eu ?? perfil ?? undefined}
        nomeOpcional={eu ? undefined : { tamanhoMaximo: TAMANHO_MAXIMO_NOME, padrao: t('profile.defaultName') }}
        antesDoNome={<EscolherEu aoEscolher={(jogador) => jogador && unirAoJogador(jogador)} />}
        rotuloCancelar={primeiraVez ? t('profile.later') : undefined}
        rotuloSalvar={primeiraVez ? t('profile.start') : undefined}
        aoSalvar={(dados) => {
          if (eu) {
            const resultado = acoesJogadores.editar(eu.id, dados)
            if (!resultado.ok) return resultado
          }
          salvarIdentidade(dados)
          aoFechar()
          return { ok: true }
        }}
        aoCancelar={fechar}
      />
    </Modal>
  )
}
