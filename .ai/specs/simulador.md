# Brief — Treino: Simulador de Eficiência (jogar a mão e receber feedback a cada descarte)

> ## ⚠️ NON-REGRESSION — READ FIRST
> New mode inside **Aprender → Treino** only. Do NOT touch Calculadora de Mão, Han e Fu, Partida, Torneio or the navigation.
> Reuse the TS engine ported from `scripts/motor.py` (see `brief-centro-treinamento.md`). If the port doesn't exist yet, do that brief first.
> Inspired by efficiency trainers found online, but **use our own layout, texts and colors** (Riichi Manager theme).

---

## Concept

The player plays a hand alone: draws a tile, picks a discard, and gets instant feedback (good / ok / bad) comparing his choice with the most efficient discard. Repeats until tenpai/agari or the turns run out.

## Goals

### 1. Start a hand

Start screen with three options:
- **Mão aleatória:** deals 14 tiles from a shuffled 136-tile wall (dead wall of 14 reserved)
- **Mão específica:** text field with MPSZ notation (`1124458m268p488s44z`) + "Carregar". Accept 13 tiles (draw the 14th) or 14. Validate with `parseMao()`, max 4 copies, show friendly error
- **Do desafio/treino:** "Jogar esta mão" button on any discard/ukeire puzzle opens the simulator with that hand

Options:
- **Duração:** "Partida real" (18 draws, close to a real game) or "Até tenpai" (no limit until wall ends)
- **Contexto:** round wind, seat wind and dora indicator (random by default, editable). Shown at the top as tiles
- **Mostrar dicas antes:** off by default. When on, the best discard glows before choosing (learning mode)

### 2. Shanten question before starting (mandatory)

Before the first discard, the hand is shown and the player must answer:

```
┌─────────────────────────────────────┐
│ Antes de começar:                   │
│ Quantos shanten esta mão tem?       │
│ [1m][2m][2m][3m][4m][4m][5m][4p]... │
│  ( 0 )( 1 )( 2 )( 3 )( 4 )( 5+ )    │  ← big buttons, ≥ 44px
└─────────────────────────────────────┘
```

- Shanten is measured on the 13 tiles **before** the first draw (or on the 14 tiles with "best discard" if the hand was loaded with 14, label it "depois do melhor descarte")
- Feedback: ✓ "Certo! 2-shanten" or ✕ "Era 2-shanten" + short explanation of the best decomposition (groups, blocks, pair) with tile images. If chiitoitsu or kokushi is the closest form, say so
- Then the play loop starts. The answer does not block the game
- **XP:** correct = 3 (does not count when "Mostrar dicas antes" is on)
- Summary at the end shows "Shanten inicial: acertou / errou"
- Option in settings: **"Perguntar shanten a cada turno"** (off by default). When on, every turn asks the shanten after the draw, before the discard. Correct = 1 XP. Stats: "precisão de shanten" in Perfil

### 3. Play loop

1. Hand shown sorted, drawn tile separated on the right
2. Player taps a tile → "Descartar" (or double tap)
3. Engine compares with all discards (shanten, ukeire counting visible tiles)
4. Feedback card appended to the history
5. Next tile drawn from the wall. Loop

### 4. Feedback rules

| Color | When | Message (pt-BR, i18n) |
|---|---|---|
| 🟩 **Melhor escolha** | same shanten as best and ukeire = best | "Ótimo! [8s] mantém 30 pedras úteis." |
| 🟨 **Boa, mas não a melhor** | same shanten, ukeire lower than best | "[8p] deixa 26 pedras úteis. A melhor era [1m] com 29." |
| 🟥 **Recuou** | shanten increased | "[2m] aumentou seu shanten. A melhor era [4m] com 10 pedras úteis." |

- Each card shows the discarded tile, shanten after, ukeire total and an expandable **"Pedras úteis"** row with tile images (not a text list)
- When the best line has useful tiles already in the player's own discards: warning "Cuidado com furiten: [4m] já está nos seus descartes"
- When tenpai: card "Tenpai! Esperando [3s][6s]" with wait type (ryanmen, kanchan…)
- When the drawn tile completes the hand: "Tsumo!" + button "Ver pontuação" that opens the calculator engine result (read-only) in a modal

### 5. Screen layout (mobile portrait)

```
┌─────────────────────────────────────┐
│ ✕  Simulador        Turno 7/18  🀫 52│  ← turns and tiles left in wall
│ Rodada [S]  Assento [N]  Dora ind [3m]│
├─────────────────────────────────────┤
│ [1m][2m][2m][3m][4m][4m][5m][4p][8p]│
│ [8s][8s][N][N]        |  [1p]       │  ← drawn tile apart
│          [ Descartar ]              │
├─────────────────────────────────────┤
│ ( Histórico )  ( Descartes )        │  ← tabs
│ 🟩 [6s] 30 pedras úteis · melhor     │
│ 🟨 [8p] 26 · melhor era [1m] (29)    │
│ 🟥 [2m] recuou · melhor era [4m]     │
│   ▸ Pedras úteis                    │
└─────────────────────────────────────┘
```

- Tablet/desktop: history and discard pond side by side
- Newest feedback on top. Colors must also have an icon (✓ / ~ / ✕) for color-blind users

### 6. Toolbar

- **Nova mão**, **Copiar mão** (current hand in MPSZ to clipboard), **Carregar mão**
- **Desfazer** last discard (learning mode only, no XP for that turn)
- **Analisar** opens the discard analyzer with the current hand

### 7. End of hand summary

- Result: Tsumo / Tenpai / Noten
- Counts: 🟩 x · 🟨 y · 🟥 z and **precisão** = 🟩 / total
- Average ukeire lost per turn vs best
- Worst decision highlighted with "Rever esta jogada" (reopens that position)
- Buttons: "Jogar de novo a mesma mão" (same wall, same draws) and "Nova mão"
- Share text: `Riichi Manager · Simulador · 🟩12 🟨4 🟥2 · Tenpai no turno 15`

### 8. Determinism

- Each random hand has a **seed**. The wall order comes from the seed, so "Jogar de novo a mesma mão" gives the same draws
- Copy link: `#/treino/simulador?seed=…` or `?m=1124458m268p488s44z&seed=…` (works with Desafio Amigo)

### 9. Points

| Action | XP |
|---|---|
| 🟩 discard | 2 |
| 🟨 discard | 1 |
| Hand reaches tenpai | +10 |
| Tsumo | +20 |
| Hand finished with precisão ≥ 80% | +15 |

- Counts toward the Treino daily cap (150 XP/day). No XP in learning mode turns that used "Desfazer" or "Mostrar dicas antes"
- Stats in Perfil: hands played, average precision, best precision, tenpai rate

### 10. Engine details

- Ukeire counts remaining copies: 4 − (hand + own discards + dora indicator)
- Compare discards by: lower shanten first, then higher ukeire
- Ties in ukeire: all tied tiles count as 🟩
- Chiitoitsu and kokushi included in shanten (as in `motor.py`)
- Must answer in < 50 ms per turn on mid-range phones

---

## Domain

```
src/dominios/centro-treinamento/simulador/
  logica/   (muralha com seed, turno, classificacao, resumo)
  interface/ (TelaSimulador, CartaoFeedback, PilhaDescartes, ResumoMao)
```

Storage: `riichi-treino-v1` → `simulador: { jogadas, precisaoMedia, melhorPrecisao, tenpais }`.

## Acceptance Criteria

- [ ] Random hand, MPSZ hand (13 or 14 tiles) and "Jogar esta mão" from puzzles all work
- [ ] Shanten question shown before the first discard, correct answer and explanation, XP once
- [ ] Optional per-turn shanten question works and feeds "precisão de shanten"
- [ ] Every discard gets 🟩/🟨/🟥 feedback with correct best discard and ukeire
- [ ] Useful tiles shown as images, furiten warning, tenpai and tsumo detection
- [ ] Same seed → same draws. Copy hand and link work
- [ ] Summary with precision, worst decision and replay
- [ ] XP rules and daily cap respected
- [ ] Unit tests: classification (green/yellow/red), seeded wall, visible-tile counting, using fixed hands such as `699m444577p45666s` (best discard 6m)
- [ ] Strings in `pt-BR.json`, `aria-label` on buttons, ≥ 44px touch, works on iPhone SE portrait

## `.ai` folder — MANDATORY UPDATE

- **BUSINESS:** initial shanten question, feedback rules, colors, XP, determinism by seed
- **DESIGN:** simulator layout, feedback card, summary
- **ARCHITECTURE:** simulator inside centro-treinamento, engine reuse
- **CHECKLIST:** simulator tests

## Version

Bump the **minor** version in `package.json`.

## Commit Messages

```
feat: adiciona simulador de eficiencia no treino
feat: adiciona pergunta de shanten antes de iniciar a mao
feat: adiciona feedback por descarte e resumo da mao
feat: adiciona carregar e copiar mao no simulador
docs: atualiza arquivos .ai com simulador
chore: atualiza versao
```

## Testing Checklist

```bash
npm run lint
npm run build
npm run test
```

- [ ] Play a full "Partida real" hand, check summary
- [ ] Load `1124458m268p488s44z`, discard and compare with analyzer
- [ ] Replay same seed: identical draws
- [ ] iPhone SE / Android médio, retrato e paisagem · iPad Mini (referência travada), iPad Air, iPad Pro, desktop

> ## ⚠️ NON-REGRESSION — REMINDER
> Only new files inside Treino plus i18n, version and `.ai`. Nothing else changes.
