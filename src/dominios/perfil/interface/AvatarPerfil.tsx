import { usePreferencias } from '@/compartilhado/preferencias/PreferenciasProvider'
import { urlPedra } from '@/dominios/calculadora-mao/interface/constantes'
import type { Avatar } from '../logica/avatares'
import CartaTaro from './CartaTaro'
import DesenhoAvatar from './DesenhoAvatar'

/**
 * A pedra na cor das pedras do app (pretas no claro, brancas no escuro, ou a dos
 * Ajustes), como na Calculadora: a arte e a face da bola combinam.
 */
function AvatarPedra({ arquivo }: { arquivo: string }) {
  const { pedrasEfetivas, temaEfetivo } = usePreferencias()
  return (
    <span className={`avatar-pedra ${arquivo === 'Haku' ? 'avatar-pedra--haku' : ''}`}>
      <img src={urlPedra(arquivo, 'svg', pedrasEfetivas, temaEfetivo === 'escuro')} alt="" />
    </span>
  )
}

/**
 * O conteúdo da foto do Perfil, dentro do círculo de quem chama. Sem foto
 * escolhida, a inicial do nome.
 */
export default function AvatarPerfil({ avatar, inicial }: { avatar?: Avatar; inicial: string }) {
  if (!avatar) return <>{inicial}</>
  const { desenho } = avatar

  switch (desenho.tipo) {
    case 'pedra':
      return <AvatarPedra arquivo={desenho.arquivo} />
    case 'icone':
      return <i className={`fas ${desenho.classe} avatar-icone`} aria-hidden="true" />
    case 'carta':
      return <CartaTaro id={avatar.id} numeral={desenho.numeral} />
    case 'imagem':
      return <img className="avatar-imagem" src={`${import.meta.env.BASE_URL}${desenho.arquivo}`} alt="" />
    case 'desenho':
      return <DesenhoAvatar id={avatar.id} cheio={desenho.cheio} />
  }
}
