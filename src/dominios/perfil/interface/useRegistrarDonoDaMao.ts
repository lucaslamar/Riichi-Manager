import { useEffect } from 'react'
import { useEu } from '@/dominios/jogadores/interface/hooks/useEu'
import type { MaoMinha } from '../logica/perfil'
import { definirMaoFantasma } from '../persistencia/perfisFantasmaLocal'
import { definirMaoMinha } from '../persistencia/xpLocal'

/** Um id por mão (pela assinatura): calcular de novo a mesma mão não conta duas vezes. */
const IDS_DAS_MAOS = new Map<string, string>()

function idDaMao(assinatura: string): string {
  const salvo = IDS_DAS_MAOS.get(assinatura)
  if (salvo) return salvo
  const novo = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  IDS_DAS_MAOS.set(assinatura, novo)
  return novo
}

/** Onde cada mão (pelo id) ficou guardada: no seu Perfil ou no perfil fantasma de um jogador. */
type Registro = { perfil: 'eu' } | { perfil: 'fantasma'; jogadorId: string }
const REGISTROS = new Map<string, Registro>()

function registroDo(dono: string | null, euId: string | null): Registro | null {
  if (!dono) return null
  return dono === euId ? { perfil: 'eu' } : { perfil: 'fantasma', jogadorId: dono }
}

const mesmoRegistro = (um: Registro | null, outro: Registro | null) => JSON.stringify(um) === JSON.stringify(outro)

function guardar(registro: Registro, mao: MaoMinha, guardarMao: boolean) {
  if (registro.perfil === 'eu') definirMaoMinha(mao, guardarMao)
  else definirMaoFantasma(registro.jogadorId, mao, guardarMao)
}

/**
 * Ao abrir o resultado: a mão vai para quem foi escolhido em "De quem é a mão?".
 * Você: entra nas conquistas do Perfil. Outro jogador: fica no perfil fantasma
 * dele. Trocar a dona (ou voltar a Ninguém) e calcular a mesma mão de novo tira
 * a mão de quem tinha antes (as conquistas que ela deu ficam).
 */
export function useRegistrarDonoDaMao(
  assinatura: string,
  dono: string | null,
  resumo: () => Omit<MaoMinha, 'id' | 'data'>,
) {
  const { euId } = useEu()
  useEffect(() => {
    const id = idDaMao(assinatura)
    const novo = registroDo(dono, euId)
    const anterior = REGISTROS.get(id) ?? null
    if (mesmoRegistro(novo, anterior)) return
    const mao: MaoMinha = { id, data: new Date().toISOString(), ...resumo() }
    if (anterior) guardar(anterior, mao, false)
    if (novo) {
      guardar(novo, mao, true)
      REGISTROS.set(id, novo)
    } else REGISTROS.delete(id)
    // O resumo sai da mesma mão da assinatura: só ela e a dona mudam o registro.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assinatura, dono, euId])
}
