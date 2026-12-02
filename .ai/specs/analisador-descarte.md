# Brief — Discard Analyzer (Tile Efficiency + Yaku Target) & Wait Shapes Education

> ## ⚠️ NON-REGRESSION — READ FIRST
> The **Calculadora de Mão is a CLOSED module**. Do NOT refactor it, do NOT change its scoring logic, hand state shape, yaku detection, furiten logic or layout.
> The analyzer is a **new, independent domain**. The calculator only gets a thin integration layer: one button, one highlight style on hand tiles, and one status line.
> Do NOT touch Han e Fu, Torneio Fast, Sorteador de Ventos, Centerpiece or Partida.
> Existing layouts on iPhone SE, iPad Mini, iPad Air and iPad Pro must not change except for the new elements.

---

## Context

When the hand has 14 tiles but is not complete (e.g. `6m 99m 444p 577p 45s 666s`, which is 1-shanten), the calculator currently has nothing useful to say. We want it to tell the player **which tile to discard**, make that tile glow, and optionally steer toward a **target yaku** (Honitsu, Tanyao, etc).

The analyzer must read data the calculator already has (hand, melds, dora indicators, aka dora, own discards) and must never create a second source of truth for it.

---

## Goals

1. **New domain** `src/dominios/analisador-descarte/` with `logica/` and `interface/`. Pure TypeScript logic, no React inside `logica/`.
2. **Shanten calculation** for three forms, using the minimum:
   - standard (4 sets + pair), accounting for open melds (each meld = 1 completed set)
   - chiitoitsu (closed hands only)
   - kokushi musou (closed hands only)
   - Result: `-1` complete, `0` tenpai, `n` = n-shanten
3. **Ukeire (tile acceptance)** for every possible discard:
   - list of tile types that reduce shanten
   - remaining count per tile = `4 − visible copies`
   - visible copies = own hand + own melds + dora indicators + own discards + **all other players' discards and melds** (see Goal 6)
4. **Discard ranking**, ordered by:
   1. lowest resulting shanten
   2. highest total ukeire
   3. tie-break by **wait quality** (look one step ahead: prefer discards that lead to ryanmen/multi-sided tenpai over kanchan/penchan/tanki)
   4. tie-break by **improvement tiles** (tiles that don't lower shanten but improve shape, e.g. kanchan → ryanmen)
   5. tie-break by **value**: avoid discarding dora / aka dora / yakuhai pairs when efficiency difference is small (configurable via priority toggle)
5. **Target yaku mode** ("Mirar em"):
   - `eficiencia` (default), `honitsu`, `chinitsu`, `tanyao`, `chiitoitsu`, `toitoi`, `yakuhai`
   - Implemented as a filtered shanten: e.g. Honitsu treats off-suit number tiles as dead weight and auto-picks the best suit; Tanyao treats terminals/honors as dead weight
   - Always show the comparison: `Eficiência: 1-shanten · Honitsu (souzu): 4-shanten`
6. **Analysis modal** with:
   - **Target selector** (Mirar em)
   - **Priority toggle**: `Velocidade` / `Valor`
   - **Dora**: read-only display of indicators already set in the calculator, with a shortcut to edit them in the existing calculator flow (do NOT duplicate the input)
   - **Discards of the whole game**: reuse the existing discards component/pattern from the calculator. Own discards come from the calculator state. Add sections for **Shimocha / Toimen / Kamicha** discards (and their open melds, optional). This extra data lives in the analyzer domain state only, it does not alter the calculator's hand state.
   - **Apply** button: closes modal, highlights recommended tile
7. **Warnings**:
   - **Furiten**: if the resulting tenpai wait includes a tile in own discards, flag it (reuse existing furiten logic read-only, do not modify it)
   - **Tenpai without yaku**: if hand is open and the resulting tenpai has no yaku, flag it (e.g. "Tenpai sem yaku — só vence com Haitei/Rinshan/Chankan")
8. **Calculator integration (thin layer only)**:
   - When hand = 14 tiles and not complete, show status line: `1-shanten · Melhor descarte: 6m`
   - Recommended tile in the hand gets a **glow** (green border + soft shadow), clearly different from the existing BATIDA highlight
   - Tapping the status line or a new button opens a detail sheet: top 3–5 discards, each with shanten, ukeire tiles (as small tile images) and total count
   - New icon button in the hand header row (next to the graduation-cap / sliders / trash icons) opens the Analysis modal
9. **Education — Guia de Bolso and Aprender**: add a section **"Formas de espera"** explaining:
   - Ryanmen (two-sided) — e.g. 45s waits on 3s/6s, 8 tiles
   - Kanchan (closed/middle) — e.g. 57p waits on 6p, 4 tiles
   - Penchan (edge) — e.g. 12m waits on 3m, 4 tiles
   - Shanpon (dual pair) — e.g. 77p + 99m waits on 7p/9m
   - Tanki (single tile / pair wait)
   - Nobetan, Sanmenchan and Entotsu as "advanced"
   - Plus short entries on **Shanten**, **Ukeire** and **Tile efficiency** (why ryanmen > kanchan, why isolated honors/terminals go first)
   - Use tile images, not just text. Locate the existing Guia de Bolso and Aprender components and follow their current structure and style.
10. **Limits stated in UI**: a small note in the modal: "A sugestão considera eficiência e valor, não defesa."

---

## Logic API (suggested)

```ts
// src/dominios/analisador-descarte/logica/tipos.ts
export type AlvoYaku = 'eficiencia' | 'honitsu' | 'chinitsu' | 'tanyao' | 'chiitoitsu' | 'toitoi' | 'yakuhai';
export type Prioridade = 'velocidade' | 'valor';
export type FormaEspera = 'ryanmen' | 'kanchan' | 'penchan' | 'shanpon' | 'tanki' | 'multipla';

export interface EntradaAnalise {
  mao: Pedra[];              // 14 tiles (closed part)
  meldsAbertos: Meld[];
  indicadoresDora: Pedra[];
  akaDora: Pedra[];
  descartesProprios: Pedra[];
  descartesOutros: Pedra[];  // all other players' discards + their visible melds
  alvo: AlvoYaku;
  prioridade: Prioridade;
}

export interface OpcaoDescarte {
  pedra: Pedra;
  shanten: number;
  ukeire: { pedra: Pedra; restantes: number }[];
  totalUkeire: number;
  melhorEsperaPossivel?: FormaEspera;
  avisos: ('furiten' | 'sem-yaku' | 'descarta-dora')[];
}

export interface ResultadoAnalise {
  shantenAtual: number;
  opcoes: OpcaoDescarte[];   // sorted, best first
  comparacaoAlvo?: { alvo: AlvoYaku; naipe?: 'm' | 'p' | 's'; shanten: number };
}

export function analisarDescartes(entrada: EntradaAnalise): ResultadoAnalise;
export function calcularShanten(mao: Pedra[], meldsAbertos: number): number;
```

Use a 34-length count array internally. Standard shanten via recursive set/taatsu decomposition with memoization. Must run under 50ms on mid-range phones.

---

## Layout (mobile portrait)

```
┌─────────────────────────────────────┐
│ MÃO 14/14  (?)     🎓  ⚙  🎯  🗑    │  ← 🎯 = new analyzer button
├─────────────────────────────────────┤
│ [6m][9m][9m][4p][4p][4p]            │
│ [5p][7p][7p][4s][5s][6s]            │
│ [6s][6s]                            │
│  ^6m glows green                    │
├─────────────────────────────────────┤
│ 1-shanten · Melhor descarte: [6m] › │  ← status line, tappable
└─────────────────────────────────────┘

Analysis modal (bottom sheet on mobile):
┌─────────────────────────────────────┐
│ Análise de descarte              ✕  │
│ Mirar em: [Eficiência▾]             │
│ Prioridade: (Velocidade)(Valor)     │
│ Dora: [ind 5s] → 6s     Editar ›    │
│ Descartes                           │
│  Você      [..][..][..]             │
│  Shimocha  [+ adicionar]            │
│  Toimen    [+ adicionar]            │
│  Kamicha   [+ adicionar]            │
│ ─────────────────────────────────── │
│ 1. [6m] 1-sh · 22 pedras  ✓ melhor  │
│    [3s][6s][6p][7p][9m]             │
│ 2. [5p] 1-sh · 18 pedras            │
│ 3. ...                              │
│ ⓘ Não considera defesa              │
│        [ Aplicar ]                  │
└─────────────────────────────────────┘
```

## CSS Guidance

- Glow: `outline: 3px solid var(--cor-sucesso, #1a7f37); box-shadow: 0 0 10px rgba(26,127,55,.55); border-radius: 8px;` — must not conflict with BATIDA styles; batida + recommended on the same tile shows both
- Status line: min-height 44px, full-width, tappable, font 15–16px
- Modal: bottom sheet on mobile (max-height 85vh, internal scroll), centered dialog ≥ 768px (max-width 520px)
- Ukeire tiles in the list: 28–32px wide on mobile
- All new buttons ≥ 44×44px touch area
- Styles live in the analyzer domain stylesheet. No global CSS changes. Keep app primary colors.

---

## Acceptance Criteria

- [ ] `6m 99m 444p 577p 45s 666s` returns 1-shanten and recommends 6m
- [ ] Complete hand returns shanten −1 and no recommendation is shown
- [ ] Chiitoitsu and kokushi shanten are correct and ignored for open hands
- [ ] Visible tiles (dora indicators, all discards, melds) reduce remaining counts
- [ ] Recommended tile glows in the hand; glow updates when the hand changes
- [ ] Target yaku changes the recommendation and shows the comparison line
- [ ] Dora is read from calculator state; no duplicate dora input exists
- [ ] Own discards come from the existing calculator discards; other players' discards are added in the modal reusing the same discard UI pattern
- [ ] Furiten and tenpai-without-yaku warnings appear when applicable
- [ ] "Formas de espera", Shanten and Ukeire content added to Guia de Bolso and Aprender, with tile images
- [ ] Calculator scoring, yaku, furiten and layout unchanged (non-regression)
- [ ] All new strings in `public/locales/pt-BR.json` via `useI18n`
- [ ] All new buttons have `aria-label` and keyboard focus
- [ ] Unit tests for shanten, ukeire and ranking with at least 15 known hands

---

## `.ai` folder — MANDATORY UPDATE

Update the project `.ai` files with everything decided here:
- **ARCHITECTURE**: new `analisador-descarte` domain, read-only integration with the calculator, state ownership (other players' discards live in analyzer state)
- **BUSINESS**: shanten/ukeire rules, ranking order, target yaku list, visible-tile counting, warnings, "no defense" limit
- **CHECKLIST**: analyzer test hands and non-regression checks
- **DESIGN**: glow style, status line, bottom sheet modal, education section layout
- **PATTERNS**: "new features consume closed modules read-only via a thin integration layer"

## Version

Bump the **minor** version in `package.json` (new feature).

---

## Files to Create / Modify

**Create**
- `src/dominios/analisador-descarte/logica/tipos.ts`
- `src/dominios/analisador-descarte/logica/shanten.ts`
- `src/dominios/analisador-descarte/logica/ukeire.ts`
- `src/dominios/analisador-descarte/logica/alvos.ts`
- `src/dominios/analisador-descarte/logica/ranking.ts`
- `src/dominios/analisador-descarte/logica/__tests__/*.test.ts`
- `src/dominios/analisador-descarte/interface/ModalAnalise.tsx`
- `src/dominios/analisador-descarte/interface/LinhaStatusDescarte.tsx`
- `src/dominios/analisador-descarte/interface/ListaOpcoesDescarte.tsx`
- `src/dominios/analisador-descarte/interface/DescartesJogadores.tsx`
- `src/dominios/analisador-descarte/interface/analisador.css`

**Modify (minimal)**
- Calculadora de Mão hand header: add analyzer button
- Calculadora de Mão hand tile render: accept an optional `destaqueRecomendado` flag (no other changes)
- Guia de Bolso and Aprender components: add "Formas de espera" section
- `public/locales/pt-BR.json`
- `package.json` (version)
- `.ai/*`

---

## Commit Messages

```
feat: adiciona analisador de descarte com shanten e ukeire
feat: adiciona alvo de yaku e descartes de todos os jogadores no analisador
feat: integra destaque de descarte recomendado na calculadora
docs: adiciona formas de espera ao guia de bolso e aprender
docs: atualiza arquivos .ai com analisador de descarte
chore: atualiza versao
```

## Testing Checklist

```bash
npm run lint
npm run build
npm run test
```

- [ ] iPhone SE portrait / landscape
- [ ] Mid-size Android portrait / landscape
- [ ] iPad Mini (locked reference), iPad Air, iPad Pro
- [ ] Desktop
- [ ] Keyboard focus through modal and status line
- [ ] Full calculator flow (Ron/Tsumo, dora, riichi, Finalizar mão) still works identically

> ## ⚠️ NON-REGRESSION — REMINDER
> If any change requires modifying calculator logic beyond the button, the tile highlight flag and the status line, STOP and report instead of refactoring.
