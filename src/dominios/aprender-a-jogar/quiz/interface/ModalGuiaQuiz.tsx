import Modal from '@/compartilhado/interface/componentes/modal/Modal'
import { useI18n } from '@/compartilhado/i18n/I18nProvider'
import { buscarTermoGlossario } from '@/dominios/calculadora-mao/logica/glossario'
import BlocoGlossario from '@/dominios/calculadora-mao/interface/modais/glossario/BlocoGlossario'
import { ConteudoTermo, TituloTermo } from '@/dominios/calculadora-mao/interface/modais/glossario/ModalTermo'
import type { LugarNoGuia } from '../logica/guia'

/**
 * "Ver no Guia": o bloco do Guia de bolso da pergunta numa modal por cima da
 * correção, como os termos destacados do app (ModalTermo), com o item já à vista.
 */
export function ModalGuiaQuiz({ lugar, aoFechar }: { lugar: LugarNoGuia; aoFechar: () => void }) {
  const { t, idioma } = useI18n()
  const encontrado = buscarTermoGlossario(lugar.termo, idioma)
  return (
    <Modal titulo={<TituloTermo termo={lugar.termo} />} aoFechar={aoFechar} rotuloFechar={t('actions.close')} tamanho="pequena">
      {lugar.destacar ? (
        <ConteudoTermo termo={lugar.termo} />
      ) : (
        encontrado && <BlocoGlossario secao={encontrado.secao} comTitulo={false} />
      )}
    </Modal>
  )
}
