import { expect, test, type Page } from '@playwright/test'
import { abrirApp, esperarTela, FOLHAS, prontoParaMedir, TELAS, type Caminho } from './apoio'

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

const CHAVES = {
  texto: 'riichi-manager-tamanho-texto',
  contraste: 'riichi-manager-contraste',
  contrasteAntigo: 'riichi-manager-alto-contraste',
  daltonismo: 'riichi-manager-daltonismo',
  movimento: 'riichi-manager-movimento',
  toque: 'riichi-manager-toque-ampliado',
  avisos: 'riichi-manager-tempo-avisos',
}

interface ResultadoAxe {
  violations: { id: string; impact: string; nodes: { target: string[] }[] }[]
}

/** Violações sérias e críticas do axe-core (WCAG 2.2 A e AA). */
async function violacoes(page: Page) {
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  return page.evaluate(async () => {
    const { axe } = window as unknown as {
      axe: { run: (alvo: Document, opcoes: object) => Promise<ResultadoAxe> }
    }
    const { violations } = await axe.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
      resultTypes: ['violations'],
    })
    return violations
      .filter(({ impact }) => impact === 'serious' || impact === 'critical')
      .map(
        ({ id, nodes }) =>
          `${id}: ${nodes
            .slice(0, 3)
            .map(({ target }) => target.join(' '))
            .join(' | ')}`,
      )
  })
}

async function conferir(page: Page, nome: string, abrir: Caminho) {
  await abrir(page)
  await esperarTela(page)
  expect.soft(await violacoes(page), nome).toEqual([])
  expect.soft(await page.locator('h1').count(), `um h1: ${nome}`).toBe(1)
}

for (const tema of ['escuro', 'claro'] as const) {
  for (const modo of ['riichi', 'mcr'] as const) {
    test(`telas sem violação · ${modo} · ${tema}`, async ({ page }) => {
      test.setTimeout(120_000)
      await abrirApp(page, { modo, tema })
      for (const [nome, abrir] of Object.entries(TELAS[modo])) await conferir(page, nome, abrir)
    })
  }

  for (const [nome, abrir] of Object.entries(FOLHAS)) {
    test(`folha sem violação · ${nome} · ${tema}`, async ({ page }) => {
      await abrirApp(page, { tema })
      await conferir(page, nome, abrir)
    })
  }

  test(`tudo ligado ao mesmo tempo · ${tema}`, async ({ page }) => {
    test.setTimeout(120_000)
    await abrirApp(page, {
      tema,
      chaves: {
        [CHAVES.texto]: 'maximo',
        [CHAVES.contraste]: 'ligado',
        [CHAVES.daltonismo]: 'true',
        [CHAVES.movimento]: 'reduzido',
        [CHAVES.toque]: 'true',
        [CHAVES.avisos]: 'manual',
      },
    })
    for (const nome of [
      'Calculadora de Mão',
      'Han e Fu',
      'Partida',
      'Ranking',
      'Histórico',
      'Perfil',
    ]) {
      await conferir(page, nome, TELAS.riichi[nome])
    }
  })
}

test('o primeiro Tab leva ao conteúdo', async ({ page }) => {
  await abrirApp(page)
  await page.keyboard.press('Tab')
  await expect(page.locator('.pular-para-conteudo')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
})

test.describe('ajustes', () => {
  const abrirAjustes = async (page: Page, chaves: Record<string, string> = {}) => {
    await abrirApp(page, { chaves })
    await FOLHAS.Configurações(page)
  }
  const escolher = (page: Page, grupo: string, opcao: string) =>
    page
      .getByRole('radiogroup', { name: grupo })
      .getByRole('radio', { name: opcao, exact: true })
      .check({ force: true })
  const ligar = (page: Page, nome: string) => page.getByRole('switch', { name: nome }).click()
  const recarregar = async (page: Page) => {
    await page.reload()
    await prontoParaMedir(page)
  }
  const corDe = (page: Page, variavel: string) =>
    page.evaluate((nome) => getComputedStyle(document.body).getPropertyValue(nome).trim(), variavel)

  test('Tamanho do texto aumenta a letra', async ({ page }) => {
    await abrirAjustes(page)
    const raiz = page.locator('html')
    await expect(raiz).toHaveCSS('font-size', '16px')
    for (const [opcao, tamanho] of [
      ['Grande', '18px'],
      ['Maior', '20px'],
      ['Máximo', '24px'],
    ]) {
      await escolher(page, 'Tamanho do texto', opcao)
      await expect(raiz).toHaveCSS('font-size', tamanho)
    }
    await recarregar(page)
    await expect(raiz).toHaveCSS('font-size', '24px')
  })

  /** O emulateMedia desta versão do Playwright ainda não tem prefers-contrast. */
  const aparelhoPede = async (page: Page, value: 'more' | 'no-preference') => {
    const sessao = await page.context().newCDPSession(page)
    await sessao.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-contrast', value }],
    })
  }

  test('Contraste liga, desliga e segue o aparelho', async ({ page }) => {
    await aparelhoPede(page, 'more')
    await abrirAjustes(page)
    const corpo = page.locator('body')
    await expect(corpo).toHaveClass(/alto-contraste/)
    const forte = await corDe(page, '--texto-apoio')
    await escolher(page, 'Contraste', 'Desligado')
    await expect(corpo).not.toHaveClass(/alto-contraste/)
    expect(await corDe(page, '--texto-apoio')).not.toBe(forte)

    await aparelhoPede(page, 'no-preference')
    await escolher(page, 'Contraste', 'Ligado')
    await expect(corpo).toHaveClass(/alto-contraste/)
    await recarregar(page)
    await expect(corpo).toHaveClass(/alto-contraste/)
    expect(await corDe(page, '--texto-apoio')).toBe(forte)
  })

  test('Alto contraste de versões anteriores vira Contraste ligado', async ({ page }) => {
    await abrirAjustes(page, { [CHAVES.contrasteAntigo]: 'true' })
    await expect(page.locator('body')).toHaveClass(/alto-contraste/)
    await expect(
      page
        .getByRole('radiogroup', { name: 'Contraste' })
        .getByRole('radio', { name: 'Ligado', exact: true }),
    ).toBeChecked()
  })

  test('Cores para daltonismo troca o verde e o vermelho', async ({ page }) => {
    await abrirAjustes(page)
    const antes = [await corDe(page, '--cor-sucesso'), await corDe(page, '--cor-perigo')]
    await ligar(page, 'Cores para daltonismo')
    await expect(page.locator('html')).toHaveAttribute('data-daltonismo', '')
    await recarregar(page)
    const depois = [await corDe(page, '--cor-sucesso'), await corDe(page, '--cor-perigo')]
    expect(depois[0]).not.toBe(antes[0])
    expect(depois[1]).not.toBe(antes[1])
  })

  test('Movimento reduzido vale pela escolha', async ({ page }) => {
    await abrirAjustes(page)
    await escolher(page, 'Movimento', 'Reduzido')
    await expect(page.locator('body')).toHaveClass(/menos-movimento/)
    await recarregar(page)
    await expect(page.locator('body')).toHaveClass(/menos-movimento/)
  })

  test('Área de toque ampliada deixa os botões com 48px', async ({ page }) => {
    await abrirAjustes(page)
    await ligar(page, 'Área de toque ampliada')
    await recarregar(page)
    await TELAS.riichi.Histórico(page)
    await esperarTela(page)
    const menores = await page
      .locator('main button:visible')
      .evaluateAll(
        (botoes) =>
          botoes
            .map((botao) => botao.getBoundingClientRect())
            .filter(({ width, height }) => width < 47.5 || height < 47.5).length,
      )
    expect(menores).toBe(0)
  })

  test.describe('Tempo dos avisos', () => {
    const avisoAoCompartilhar = async (page: Page, tempo: string) => {
      await page.clock.install()
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'share', { value: undefined })
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } })
      })
      await abrirApp(page, { chaves: { [CHAVES.avisos]: tempo } })
      await TELAS.riichi.Histórico(page)
      await esperarTela(page)
      // Relógio parado antes do toque: o tempo do aviso só anda com o runFor.
      await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 5000)))
      await page.locator('main button[title="Compartilhar"]').first().click()
      const aviso = page.locator('.ptd-aviso')
      await expect(aviso).toBeVisible()
      return aviso
    }

    test('Padrão some em 2,5 s', async ({ page }) => {
      const aviso = await avisoAoCompartilhar(page, 'padrao')
      await page.clock.runFor(2600)
      await expect(aviso).toBeHidden()
    })

    test('Dobro some em 5 s', async ({ page }) => {
      const aviso = await avisoAoCompartilhar(page, 'dobro')
      await page.clock.runFor(3000)
      await expect(aviso).toBeVisible()
      await page.clock.runFor(2000)
      await expect(aviso).toBeHidden()
    })

    test('Até eu fechar espera o Fechar', async ({ page }) => {
      const aviso = await avisoAoCompartilhar(page, 'manual')
      await page.clock.runFor(60_000)
      await expect(aviso).toBeVisible()
      await aviso.getByRole('button', { name: 'Fechar' }).click()
      await expect(aviso).toBeHidden()
    })
  })
})
