import type { TomEtapa } from '@/dominios/centro-treinamento/interface/ModalEtapa'
import type { Resultado } from '../logica/tipos'

/** Título e cor da folha da correção para certo, meio ponto e errado. */
export const TITULO_DO_RESULTADO: Record<Resultado, string> = {
  certa: 'training.feedback.right',
  aceitavel: 'daily.feedback.half',
  errada: 'training.feedback.wrong',
}

export const TOM_DO_RESULTADO: Record<Resultado, TomEtapa> = {
  certa: 'certa',
  aceitavel: 'aceitavel',
  errada: 'errada',
}
