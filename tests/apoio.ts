import { execFileSync } from 'node:child_process'
import type { Page } from '@playwright/test'

/** A semente roda no tsx, como os testes de scripts/: o carregador do Playwright não lê os JSON do app. */
const dadosDeTeste = (): Record<string, string> =>
  JSON.parse(
    execFileSync(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'tests/semente.ts'], {
      maxBuffer: 64 * 1024 * 1024,
    }).toString(),
  )

const PERFIL = JSON.stringify({
  versao: 1,
  nome: '',
  nomePerguntado: true,
  criadoEm: '2026-01-01T00:00:00.000Z',
  xp: 0,
  eventosXp: [],
  conquistas: [],
  maosSalvas: [],
})

let guardados: Record<string, string> | null = null

export interface OpcoesDoApp {
  /** Com jogadores, partidas, torneio e clube de teste. */
  dados?: boolean
  modo?: 'riichi' | 'mcr'
  tema?: 'escuro' | 'claro'
  /** Outras chaves do localStorage, como os ajustes de acessibilidade. */
  chaves?: Record<string, string>
}

/** Abre o app já com os dados e os ajustes gravados, sem animação e sem as dicas do primeiro acesso. */
export async function abrirApp(
  page: Page,
  { dados = true, modo = 'riichi', tema = 'escuro', chaves = {} }: OpcoesDoApp = {},
) {
  if (dados) guardados ??= dadosDeTeste()
  await page.addInitScript(
    (itens) => {
      // Só na primeira abertura: recarregar mantém o que o app gravou.
      if (localStorage.getItem('teste-preparado')) return
      localStorage.setItem('teste-preparado', '1')
      for (const [chave, valor] of Object.entries(itens)) localStorage.setItem(chave, valor)
    },
    {
      'riichi-manager-dica-tela-cheia': '1',
      'riichi-perfil-v1': PERFIL,
      'riichi-manager-tema': tema,
      'rm.modoJogo': modo,
      ...(dados ? guardados : {}),
      ...chaves,
    },
  )
  await page.goto('/Riichi-Manager/')
  await prontoParaMedir(page)
}

export async function prontoParaMedir(page: Page) {
  await page.waitForSelector('.item-tab-inferior, .item-menu-global', { state: 'attached' })
  await page.waitForFunction(() => document.fonts.status === 'loaded')
  await page.addStyleTag({
    content: '*, *::before, *::after { animation: none !important; transition: none !important; }',
  })
}

/** Toca no primeiro botão visível com este nome acessível ou texto (também os do menu). */
export async function tocar(page: Page, nome: string) {
  await page.waitForFunction(
    (alvo) => {
      const nomes = (b: Element) => [
        b.getAttribute('aria-label'),
        b.getAttribute('title'),
        b.textContent,
        b.querySelector('strong')?.textContent,
      ]
      const botoes = [...document.querySelectorAll<HTMLElement>('button, [role="button"], a')]
      const botao =
        botoes.find((b) => nomes(b).some((n) => n?.trim() === alvo) && b.offsetParent) ??
        botoes.find((b) => nomes(b).some((n) => n?.trim() === alvo))
      botao?.click()
      return !!botao
    },
    nome,
    { timeout: 5000 },
  )
  await page.waitForTimeout(150)
}

/** Caminho de toques até uma tela ou folha. O menu está sempre no documento, então dá para ir de uma à outra. */
export type Caminho = (page: Page) => Promise<void>
const pelo =
  (...nomes: string[]): Caminho =>
  async (page) => {
    for (const nome of nomes) await tocar(page, nome)
  }

/** No modo chinês, estas abrem de dentro do Placar, que lembra a última tela. */
const peloPlacar =
  (nome: string): Caminho =>
  async (page) => {
    await tocar(page, 'Placar')
    const voltar = page.locator('.botao-voltar-tela:visible')
    if (await voltar.count()) await voltar.first().click()
    await tocar(page, nome)
  }

export const TELAS: Record<'riichi' | 'mcr', Record<string, Caminho>> = {
  riichi: {
    'Calculadora de Mão': pelo('Calculadora de Mão'),
    'Han e Fu': pelo('Calculadora de Han e Fu'),
    Partida: pelo('Partida'),
    'Nova partida': pelo('Nova partida'),
    'Registrar partida finalizada': pelo('Registrar partida finalizada'),
    Ranking: pelo('Ranking'),
    Jogador: async (page) => {
      await tocar(page, 'Ranking')
      await page.locator('.ptd-ranking-abrir').first().click()
    },
    Jogadores: pelo('Jogadores'),
    Histórico: pelo('Histórico'),
    'Em andamento': pelo('Em andamento'),
    Rodada: async (page) => {
      await tocar(page, 'Em andamento')
      await page.getByText('Liga de Quinta').first().click()
    },
    'Mesas sorteadas': async (page) => {
      await tocar(page, 'Em andamento')
      await page.getByText('Encontro do clube').first().click()
    },
    'Encontro do clube': pelo('Organizar mesas do clube'),
    Torneio: pelo('Torneio'),
    'Sorteador de Ventos': pelo('Sorteador de Ventos'),
    Centerpiece: pelo('Centerpiece'),
    Perfil: pelo('Perfil'),
    Aprender: pelo('Aprender'),
  },
  mcr: {
    'Calculadora de Mão': pelo('Calculadora de Mão Chinesa'),
    Placar: pelo('Placar'),
    'Nova partida': peloPlacar('Nova partida'),
    Histórico: peloPlacar('Histórico'),
    Ranking: pelo('Ranking'),
    Perfil: pelo('Perfil'),
    Aprender: pelo('Aprender'),
  },
}

export const FOLHAS: Record<string, Caminho> = {
  Configurações: pelo('Calculadora de Mão', 'Configurações'),
  'Regras de cálculo': pelo('Calculadora de Mão', 'Abrir regras de cálculo'),
  'Filtros do Ranking': pelo('Ranking', 'Filtros'),
  'Guia de bolso': pelo('Aprender', 'Guia de bolso'),
  Mais: pelo('Mais'),
}

/** Espera a tela carregar (as páginas vêm sob demanda) e parar de mudar. */
export async function esperarTela(page: Page) {
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(250)
}
