/**
 * Paletas de tema do app, sem dependência de CSS ou DOM: a mesma tabela serve
 * para a web (via variáveis CSS em `tema-escuro.css`) e para um futuro app em
 * React Native (via StyleSheet).
 *
 * `scripts/verificar-tema.ts` confere que `tema-escuro.css` e `tema-claro.css`
 * usam exatamente estes valores e que os pares principais passam no WCAG AA.
 */

export type PreferenciaTema = 'claro' | 'escuro' | 'automatico' | 'azul'
export type TemaEfetivo = 'claro' | 'escuro'

export interface PaletaTema {
  /** Fundo da tela. */
  background: string
  /** Cards. */
  surface: string
  /** Inputs, select, áreas internas. */
  surfaceAlt: string
  /** Bordas de cards e inputs. */
  border: string
  /** Bordas de controles (switch desligado, select): 3:1 sobre `surface`. */
  borderControl: string
  text: string
  textMuted: string
  primary: string
  onPrimary: string
  /** Fundo suave do estado ativo (chips, abas). */
  primarySoft: string
  primaryBorder: string
  secondary: string
  /** `secondary` clareado para quando ele vira texto. */
  secondaryText: string
  accent: string
  accentSoft: string
  accentBorder: string
  focus: string
  danger: string
  dangerSoft: string
  dangerBorder: string
  success: string
  successSoft: string
  successBorder: string
  warning: string
  warningSoft: string
  warningBorder: string
  /** Barra inferior e cabeçalho. */
  navBackground: string
}

/** Velvet Darkness: quase todo preto com leve tom roxo; lavanda, roxo e rosa só como acento. */
export const VELVET_DARKNESS: PaletaTema = {
  background: '#0B090F',
  surface: '#141019',
  surfaceAlt: '#1C1724',
  border: '#2C2438',
  borderControl: '#7A6C94',
  text: '#ECE6F0',
  textMuted: '#A398B8',
  primary: '#B9A3E3',
  onPrimary: '#1A1424',
  primarySoft: '#251D35',
  primaryBorder: '#57487A',
  secondary: '#8A4FD1',
  secondaryText: '#C29BF2',
  accent: '#E06AB0',
  accentSoft: '#2A1524',
  accentBorder: '#6A2E55',
  focus: '#F4B7C6',
  danger: '#FF6B7A',
  dangerSoft: '#2B1219',
  dangerBorder: '#702A36',
  success: '#6FD6A8',
  successSoft: '#10241C',
  successBorder: '#255C45',
  warning: '#F27CC4',
  warningSoft: '#2E1428',
  warningBorder: '#7A2E60',
  navBackground: '#070609',
}

/** Velvet Darkness + Contraste: só o que não chegava a 7:1 no texto e 3:1 na borda. */
export const VELVET_DARKNESS_ALTO_CONTRASTE: Partial<PaletaTema> = {
  text: '#FFFFFF',
  textMuted: '#E2DAF0',
  border: '#8A7AA8',
  accent: '#E78BC1',
  danger: '#FF7D8A',
  warning: '#F384C8',
}

/** Tema claro: bege da mesa com verde do feltro. */
export const TEMA_CLARO: PaletaTema = {
  background: '#EFE8DA',
  surface: '#F2EFE6',
  surfaceAlt: '#F4EFE3',
  border: '#D8CFBB',
  borderControl: '#857C66',
  text: '#25302A',
  textMuted: '#5C5A4B',
  primary: '#1C6454',
  onPrimary: '#FFFFFF',
  primarySoft: '#DCEBE1',
  primaryBorder: '#8FB8A3',
  secondary: '#14503C',
  secondaryText: '#17684A',
  accent: '#8A5A00',
  accentSoft: '#F6E7C8',
  accentBorder: '#CDA95C',
  focus: '#1C6454',
  danger: '#A8281F',
  dangerSoft: '#F8E0DB',
  dangerBorder: '#DCA79E',
  success: '#17683F',
  successSoft: '#DCEFDF',
  successBorder: '#9CC8A8',
  warning: '#8A4B00',
  warningSoft: '#F7E6CC',
  warningBorder: '#D9B27C',
  navBackground: '#F7F2E7',
}

/** Tema azul: o claro com azul forte, creme e um ponto de vermelho (só as cores mudam). */
export const TEMA_AZUL: PaletaTema = {
  ...TEMA_CLARO,
  background: '#F3F2DA',
  surface: '#FAFAE8',
  surfaceAlt: '#F6F5E2',
  border: '#D9D8BE',
  borderControl: '#7C7B66',
  text: '#16224A',
  textMuted: '#4F5470',
  primary: '#1F4FC9',
  onPrimary: '#FFFFFF',
  primarySoft: '#DFE6F8',
  primaryBorder: '#9DB2E6',
  secondary: '#173C9A',
  secondaryText: '#1C47B3',
  accent: '#B8302E',
  accentSoft: '#F8DEDA',
  accentBorder: '#E2A29C',
  focus: '#1F4FC9',
  navBackground: '#1F4FC9',
}

/** Azul + Contraste: texto em 7:1 e bordas em 3:1. */
export const TEMA_AZUL_ALTO_CONTRASTE: Partial<PaletaTema> = {
  border: '#8B8A7A',
  textMuted: '#43475F',
  primary: '#1941A5',
  accent: '#882422',
  danger: '#8A2119',
  success: '#135735',
  warning: '#713E00',
}

/** Cores para daltonismo: ganho em azul e perda em laranja (`daltonismo.css`). */
export const CORES_DALTONISMO = {
  escuro: { success: '#7CC4FF', danger: '#FFB067' },
  claro: { success: '#0B5CAD', danger: '#944500' },
  claroComContraste: { success: '#084683', danger: '#703400' },
} as const

/** `meta theme-color` de cada tema. */
export const COR_BARRA_NAVEGADOR: Record<TemaEfetivo, string> = {
  claro: TEMA_CLARO.navBackground,
  escuro: VELVET_DARKNESS.background,
}

export function resolverTema(preferencia: PreferenciaTema, sistemaEscuro: boolean): TemaEfetivo {
  if (preferencia === 'automatico') return sistemaEscuro ? 'escuro' : 'claro'
  // O azul é o claro com outras cores (data-cor="azul").
  if (preferencia === 'azul') return 'claro'
  return preferencia
}
