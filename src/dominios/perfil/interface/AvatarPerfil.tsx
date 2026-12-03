import { urlPedra } from '@/dominios/calculadora-mao/interface/constantes'
import type { Avatar } from '../logica/avatares'
import DesenhoAvatar from './DesenhoAvatar'

/**
 * O conteúdo da foto do Perfil, dentro do círculo de quem chama. Sem foto
 * escolhida, a inicial do nome.
 */
export default function AvatarPerfil({ avatar, inicial }: { avatar?: Avatar; inicial: string }) {
  if (!avatar) return <>{inicial}</>
  const { desenho } = avatar

  switch (desenho.tipo) {
    case 'pedra':
      return (
        <span className="avatar-pedra">
          <img src={urlPedra(desenho.arquivo, 'svg')} alt="" />
        </span>
      )
    case 'icone':
      return <i className={`fas ${desenho.classe} avatar-icone`} aria-hidden="true" />
    case 'carta':
      return (
        <span className="avatar-carta">
          <span className="avatar-carta__numeral">{desenho.numeral}</span>
          <i className={`fas ${desenho.classe}`} aria-hidden="true" />
        </span>
      )
    case 'imagem':
      return <img className="avatar-imagem" src={`${import.meta.env.BASE_URL}${desenho.arquivo}`} alt="" />
    case 'desenho':
      return <DesenhoAvatar id={avatar.id} cheio={desenho.cheio} />
  }
}
