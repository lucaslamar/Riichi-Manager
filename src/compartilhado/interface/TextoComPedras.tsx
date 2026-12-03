import { Fragment } from 'react'
import { dividirTextoComPedras, parseMao, parseMaoGrupos } from '@/compartilhado/mahjong/notacao'
import { nomePedraAcessivel } from '@/dominios/calculadora-mao/interface/constantes'
import {
  PedraYaku,
  PedrasExemplo,
} from '@/dominios/calculadora-mao/interface/modais/yakus/PedrasExemplo'
import './texto-com-pedras.css'

/**
 * Texto com tokens de pedra (`[3s]`, `[5z]`) desenhados como pedras na linha.
 * O leitor de tela lê o nome da pedra no lugar do token.
 */
export function TextoComPedras({ texto }: { texto: string }) {
  return (
    <>
      {dividirTextoComPedras(texto).map((trecho, indice) =>
        'pedra' in trecho ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: texto fixo
          <span key={indice} className="texto-pedra">
            <PedraYaku pedra={trecho.pedra} />
          </span>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: texto fixo
          <Fragment key={indice}>{trecho.texto}</Fragment>
        ),
      )}
    </>
  )
}

/** Mão em notação compacta ("123m456p789s11122z") como fileira de pedras, como as do Guia. */
export function FileiraPedras({ mao }: { mao: string }) {
  return (
    <div className="fileira-pedras">
      <PedrasExemplo
        grupos={parseMaoGrupos(mao)}
        rotulo={parseMao(mao).map(nomePedraAcessivel).join(', ')}
      />
    </div>
  )
}
