/**
 * Confere os temas Velvet Darkness e claro:
 * - `tema-escuro.css` e `tema-claro.css` usam exatamente os valores de `temas.ts`;
 * - os pares principais passam no WCAG AA (4,5:1 para texto, 3:1 para bordas
 *   de controles e acentos não textuais), com e sem Alto contraste.
 *
 * Uso: npm run test:tema
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  CORES_DALTONISMO,
  TEMA_AZUL,
  TEMA_AZUL_ALTO_CONTRASTE,
  TEMA_CLARO,
  VELVET_DARKNESS,
  VELVET_DARKNESS_ALTO_CONTRASTE,
  type PaletaTema,
} from '../src/compartilhado/tema/temas'

const css = ['tema-escuro.css', 'tema-claro.css', 'tema-azul.css', 'daltonismo.css']
  .map((arquivo) => readFileSync(resolve(import.meta.dirname, '../src/compartilhado/tema', arquivo), 'utf8'))
  .join('\n')
const erros: string[] = []

/** Token da paleta → variável CSS. */
const VARIAVEIS: Record<keyof PaletaTema, string> = {
  background: '--cor-fundo',
  surface: '--cor-superficie',
  surfaceAlt: '--cor-superficie-alt',
  border: '--cor-borda',
  borderControl: '--cor-borda-controle',
  text: '--cor-texto',
  textMuted: '--cor-texto-suave',
  primary: '--cor-primario',
  onPrimary: '--cor-sobre-primario',
  primarySoft: '--cor-primario-suave',
  primaryBorder: '--cor-primario-borda',
  secondary: '--cor-secundario',
  secondaryText: '--cor-secundario-texto',
  accent: '--cor-destaque',
  accentSoft: '--cor-destaque-suave',
  accentBorder: '--cor-destaque-borda',
  focus: '--cor-foco',
  danger: '--cor-perigo',
  dangerSoft: '--cor-perigo-suave',
  dangerBorder: '--cor-perigo-borda',
  success: '--cor-sucesso',
  successSoft: '--cor-sucesso-suave',
  successBorder: '--cor-sucesso-borda',
  warning: '--cor-aviso',
  warningSoft: '--cor-aviso-suave',
  warningBorder: '--cor-aviso-borda',
  navBackground: '--cor-nav',
}

function bloco(seletor: string) {
  const inicio = css.indexOf(`${seletor} {`)
  return inicio < 0 ? '' : css.slice(inicio, css.indexOf('}', inicio))
}

function conferir(seletor: string, paleta: Partial<PaletaTema>) {
  const texto = bloco(seletor)
  for (const [token, cor] of Object.entries(paleta)) {
    const variavel = VARIAVEIS[token as keyof PaletaTema]
    const achado = texto.match(new RegExp(`${variavel}:\\s*(#[0-9a-fA-F]{6})`))
    if (!achado) erros.push(`${seletor}: falta ${variavel}`)
    else if (achado[1].toLowerCase() !== cor.toLowerCase()) {
      erros.push(`${seletor}: ${variavel} é ${achado[1]}, temas.ts diz ${cor}`)
    }
  }
}

conferir(":root[data-tema='escuro']", VELVET_DARKNESS)
conferir(":root[data-tema='escuro']:has(body.alto-contraste)", VELVET_DARKNESS_ALTO_CONTRASTE)
conferir(":root[data-tema='claro'][data-cor='azul']:has(body.alto-contraste)", TEMA_AZUL_ALTO_CONTRASTE)
conferir(":root[data-daltonismo][data-tema='escuro']", CORES_DALTONISMO.escuro)
conferir(":root[data-daltonismo][data-tema='claro']", CORES_DALTONISMO.claro)
conferir(":root[data-daltonismo][data-tema='claro']:has(body.alto-contraste)", CORES_DALTONISMO.claroComContraste)
conferir(":root[data-tema='claro']", TEMA_CLARO)

function luminancia(hex: string) {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [vermelho, verde, azul] = canais.map((canal) =>
    canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * vermelho + 0.7152 * verde + 0.0722 * azul
}

function contraste(a: string, b: string) {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (claro + 0.05) / (escuro + 0.05)
}

const TEXTO = 4.5
const NAO_TEXTO = 3
/** Texto com Contraste ligado (WCAG AAA). */
const TEXTO_REFORCADO = 7

function pares(paleta: PaletaTema, nome: string) {
  const verificar: [keyof PaletaTema, keyof PaletaTema, number][] = [
    ['text', 'background', TEXTO],
    ['text', 'surface', TEXTO],
    ['text', 'surfaceAlt', TEXTO],
    ['text', 'navBackground', TEXTO],
    ['textMuted', 'background', TEXTO],
    ['textMuted', 'surface', TEXTO],
    ['textMuted', 'surfaceAlt', TEXTO],
    ['primary', 'background', TEXTO],
    ['primary', 'surface', TEXTO],
    ['primary', 'navBackground', TEXTO],
    ['onPrimary', 'primary', TEXTO],
    ['secondaryText', 'surface', TEXTO],
    ['accent', 'surface', TEXTO],
    ['accent', 'accentSoft', TEXTO],
    ['danger', 'surface', TEXTO],
    ['danger', 'dangerSoft', TEXTO],
    ['success', 'surface', TEXTO],
    ['success', 'successSoft', TEXTO],
    ['warning', 'surface', TEXTO],
    ['warning', 'warningSoft', TEXTO],
    ['primary', 'primarySoft', TEXTO],
    ['borderControl', 'surface', NAO_TEXTO],
    ['borderControl', 'surfaceAlt', NAO_TEXTO],
    ['focus', 'background', NAO_TEXTO],
    ['focus', 'surface', NAO_TEXTO],
    ['secondary', 'surface', NAO_TEXTO],
  ]
  for (const [frente, fundo, minimo] of verificar) {
    const razao = contraste(paleta[frente], paleta[fundo])
    if (razao < minimo) {
      erros.push(`${nome}: ${frente} sobre ${fundo} = ${razao.toFixed(2)}:1 (mínimo ${minimo}:1)`)
    }
  }
}

pares(VELVET_DARKNESS, 'Velvet Darkness')
pares(TEMA_CLARO, 'Tema claro')

/** Cor declarada numa regra de um arquivo do app. */
function corDaRegra(arquivo: string, seletor: string) {
  const texto = readFileSync(resolve(import.meta.dirname, '../src', arquivo), 'utf8')
  const inicio = texto.indexOf(`\n${seletor} {`)
  return texto.slice(inicio, texto.indexOf('}', inicio)).match(/\n\s+color:\s*([^;]+);/)?.[1]
}

function conferirPar(nome: string, frente: string, fundo: string, minimo = TEXTO) {
  const razao = contraste(frente, fundo)
  if (razao < minimo) erros.push(`${nome} = ${razao.toFixed(2)}:1 (mínimo ${minimo}:1)`)
}

/** Pares fora da paleta: +5 min do relógio, selo de tenpai e rótulo da mão. */
const TINTA_LED = corDaRegra('dominios/torneio/interface/torneio.css', '.lcd-mais') ?? ''
const LED = [...readFileSync(resolve(import.meta.dirname, '../src/compartilhado/interface/estilos/base/tokens.css'), 'utf8')
  .matchAll(/--led-timer:\s*(#[0-9a-f]{6})/g)].map((achado) => achado[1])
if (!/^#[0-9a-f]{6}$/.test(TINTA_LED)) erros.push('.lcd-mais: a cor precisa ser uma tinta fixa')
else {
  for (const led of LED) {
    // O botão é um degradê até 80% do LED sobre preto.
    const base = `#${[1, 3, 5].map((i) => Math.round(parseInt(led.slice(i, i + 2), 16) * 0.8).toString(16).padStart(2, '0')).join('')}`
    conferirPar(`.lcd-mais sobre ${led}`, TINTA_LED, led)
    conferirPar(`.lcd-mais sobre ${base}`, TINTA_LED, base)
  }
}
if (corDaRegra('dominios/analisador-descarte/interface/analisador.css', '.selo-shanten--tenpai') !== 'var(--sobre-primario)') {
  erros.push('.selo-shanten--tenpai: a cor precisa ser var(--sobre-primario)')
}
if (corDaRegra('compartilhado/interface/estilos/dominios/calculadoras/opcoes.css', '.barra-resumo-rotulo') !== 'var(--texto-apoio)') {
  erros.push('.barra-resumo-rotulo: a cor precisa ser var(--texto-apoio)')
}
for (const [nome, paleta] of [['escuro', VELVET_DARKNESS], ['claro', TEMA_CLARO], ['azul', TEMA_AZUL]] as const) {
  conferirPar(`Tenpai no tema ${nome}`, paleta.onPrimary, paleta.success)
  for (const fundo of ['background', 'surface', 'surfaceAlt'] as const) {
    conferirPar(`Rótulo da mão no tema ${nome} (${fundo})`, paleta.textMuted, paleta[fundo])
  }
}

const FUNDO_SUAVE = { primary: 'primarySoft', accent: 'accentSoft', danger: 'dangerSoft', success: 'successSoft', warning: 'warningSoft' } as const
const FUNDOS = ['background', 'surface', 'surfaceAlt'] as const

/** Contraste ligado: todo texto da paleta em 7:1, bordas e controles em 3:1. */
function paresReforcados(paleta: PaletaTema, nome: string) {
  pares(paleta, nome)
  for (const texto of ['text', 'textMuted', 'primary', 'secondaryText', 'accent', 'danger', 'success', 'warning'] as const) {
    const suave = texto in FUNDO_SUAVE ? [FUNDO_SUAVE[texto as keyof typeof FUNDO_SUAVE]] : []
    for (const fundo of [...FUNDOS, ...suave]) {
      conferirPar(`${nome}: ${texto} sobre ${fundo}`, paleta[texto], paleta[fundo], TEXTO_REFORCADO)
    }
  }
  conferirPar(`${nome}: textMuted sobre primarySoft`, paleta.textMuted, paleta.primarySoft, TEXTO_REFORCADO)
  conferirPar(`${nome}: onPrimary sobre primary`, paleta.onPrimary, paleta.primary, TEXTO_REFORCADO)
  for (const borda of ['border', 'borderControl'] as const) {
    for (const fundo of FUNDOS) conferirPar(`${nome}: ${borda} sobre ${fundo}`, paleta[borda], paleta[fundo], NAO_TEXTO)
  }
}

const ESCURO_REFORCADO = { ...VELVET_DARKNESS, ...VELVET_DARKNESS_ALTO_CONTRASTE }
const AZUL_REFORCADO = { ...TEMA_AZUL, ...TEMA_AZUL_ALTO_CONTRASTE, navBackground: TEMA_AZUL.surface }
paresReforcados(ESCURO_REFORCADO, 'Velvet Darkness + Contraste')
paresReforcados(AZUL_REFORCADO, 'Azul + Contraste')

/** O mesmo `color-mix` em srgb do CSS. */
function misturar(cor: string, base: string, parte: number) {
  const canal = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16)
  return `#${[1, 3, 5].map((i) => Math.round(canal(cor, i) * parte + canal(base, i) * (1 - parte)).toString(16).padStart(2, '0')).join('')}`
}

/** Cores para daltonismo: o par novo sobre os fundos do tema e sobre o próprio fundo suave. */
for (const [nome, paleta, par, minimo] of [
  ['escuro', VELVET_DARKNESS, CORES_DALTONISMO.escuro, TEXTO],
  ['azul', TEMA_AZUL, CORES_DALTONISMO.claro, TEXTO],
  ['escuro com Contraste', ESCURO_REFORCADO, CORES_DALTONISMO.escuro, TEXTO_REFORCADO],
  ['azul com Contraste', AZUL_REFORCADO, CORES_DALTONISMO.claroComContraste, TEXTO_REFORCADO],
] as const) {
  for (const papel of ['success', 'danger'] as const) {
    const cor = par[papel]
    for (const fundo of [...FUNDOS.map((chave) => paleta[chave]), misturar(cor, paleta.surface, 0.14)]) {
      conferirPar(`Daltonismo, ${nome}: ${papel} sobre ${fundo}`, cor, fundo, minimo)
    }
    conferirPar(`Daltonismo, ${nome}: onPrimary sobre ${papel}`, paleta.onPrimary, cor)
  }
}

if (erros.length) {
  console.error(`Tema com problema (${erros.length}):\n${erros.join('\n')}`)
  process.exit(1)
}
console.log('Tema ok: Velvet Darkness e claro batem com temas.ts e passam no WCAG AA.')
