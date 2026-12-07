import { parseMao } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import { PedraYaku } from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'

/** A mão da pergunta em destaque: pedras grandes, 7 por linha no celular em pé e 13 no largo. */
export function MaoTreino({ mao }: { mao: string }) {
  const pedras = parseMao(mao)
  return (
    <div className="treino-mao" role="img" aria-label={pedras.map(nomePedraAcessivel).join(', ')}>
      {pedras.map((pedra, indice) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a mão não muda durante a pergunta
        <PedraYaku key={indice} pedra={pedra} />
      ))}
    </div>
  )
}
