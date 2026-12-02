# Brief — New Bottom Navigation (Perfil first) + Remove swipe-to-MPSZ

> ## ⚠️ NON-REGRESSION — READ FIRST
> This brief **explicitly authorizes** two changes that earlier briefs forbade: changing the bottom navigation, and removing one gesture from the Calculadora de Mão.
> Nothing else in the calculator changes: no scoring, hand state, buttons, tile keyboard or layout changes.
> Han e Fu, Torneio Fast, Sorteador de Ventos, Centerpiece and Partida keep their screens and logic. Only their place in the navigation may change.
> If this conflicts with `brief-gamificacao.md` or `brief-centro-treinamento.md` ("do not change the bottom navigation"), **this brief wins**.

---

## Current state

```
[ Calculadora ][ Han e Fu ][ Centerpiece ][ Partida ][ Mais ]
```

- App opens on Calculadora
- In the Calculadora, swiping left opens the MPSZ input

## Goals

### 1. New bottom navigation order

```
[ Perfil ][ Aprender ][ Calculadora ][ Han e Fu ][ Partida ][ Mais ]
```

- **Perfil:** profile screen (rank, XP, Desafio do dia, Seu jogo, Estatísticas)
- **Aprender:** hub with Tutorial, Quiz and Treino
- **Centerpiece** leaves the bar and becomes an item inside **Mais** (keep its screen and route unchanged)
- Remove the now duplicated "Perfil" and "Aprender" entries from Mais, if they exist
- Icons: Perfil = person/avatar, Aprender = graduation cap (same icon already used in the calculator header). Keep the current icon style, colors and active state

### 2. Calculadora stays the start screen

- On app open (cold start and PWA launch) the **Calculadora** tab is shown and active, even though it is the 3rd item
- Deep links and existing routes keep working (`/calculadora`, `/han-fu`, `/partida`, etc.)
- If the app uses a "last tab" memory, ignore it on cold start: always open Calculadora

### 3. Remove swipe-to-MPSZ in the Calculadora

- Swiping left in the Calculadora **does nothing** now
- MPSZ opens **only** through the `MPSZ` button
- Remove the gesture handler only. Keep the MPSZ input screen, its logic and the button exactly as they are
- Make sure no other swipe navigation between tabs is introduced by accident

### 4. Six items on small screens

- Each item gets `flex: 1`, min touch area 44×44px
- iPhone SE (320–375px wide): icon 22px, label 10–11px, no truncation. If a label doesn't fit, use short labels: "Perfil", "Aprender", "Calc", "Han Fu", "Partida", "Mais"
- Labels in `public/locales/pt-BR.json`
- Respect safe-area inset at the bottom (`env(safe-area-inset-bottom)`)
- Tablet/desktop: keep current behavior (bar centered with max-width, like the screenshot)

```
iPhone SE portrait (≈ 53px per item)
┌──────┬──────┬──────┬──────┬──────┬──────┐
│  👤  │  🎓  │  ◎   │  ▭   │  🎮  │ ···  │
│Perfil│Apren.│ Calc │HanFu │Partid│ Mais │
└──────┴──────┴──────┴──────┴──────┴──────┘
          ▲ app opens here: Calc active
```

### 5. Accessibility

- `aria-label` on every nav item, `aria-current="page"` on the active one
- Keyboard: Tab moves through items in visual order, Enter activates

---

## Acceptance Criteria

- [ ] Bar order: Perfil, Aprender, Calculadora, Han e Fu, Partida, Mais
- [ ] Centerpiece reachable from Mais, screen unchanged
- [ ] App opens on Calculadora (cold start and PWA)
- [ ] Swipe left in Calculadora does nothing. MPSZ button still opens MPSZ
- [ ] No label truncation on iPhone SE portrait, touch areas ≥ 44px
- [ ] Existing routes and deep links still work
- [ ] Calculator scoring, layout and other gestures unchanged

## `.ai` folder — MANDATORY UPDATE

- **ARCHITECTURE:** new nav order, Centerpiece moved to Mais, default start tab
- **BUSINESS:** "Calculadora is always the start screen", "MPSZ only by button"
- **DESIGN:** 6-item bar sizing rules, short labels for small screens
- **CHECKLIST:** add nav and swipe checks

## Version

Bump the **minor** version in `package.json`.

## Files to Modify (minimal)

- Bottom navigation component and its styles
- Router / app shell default tab
- Mais menu (add Centerpiece, remove duplicates)
- Calculadora: remove the swipe-left handler only
- `public/locales/pt-BR.json`
- `package.json`, `.ai/*`

## Commit Messages

```
feat: reorganiza navegacao inferior com perfil e aprender
refactor: move centerpiece para o menu mais
fix: remove gesto de deslizar para mpsz na calculadora
docs: atualiza arquivos .ai com nova navegacao
chore: atualiza versao
```

## Testing Checklist

```bash
npm run lint
npm run build
```

- [ ] Cold start → Calculadora active
- [ ] Tap each of the 6 items, then back button behavior
- [ ] Swipe left/right in Calculadora: nothing happens
- [ ] MPSZ button opens MPSZ
- [ ] iPhone SE, Android médio, retrato e paisagem
- [ ] iPad Mini (referência travada), iPad Air, iPad Pro, desktop

> ## ⚠️ NON-REGRESSION — REMINDER
> Only the navigation bar, the start tab and the swipe gesture change. Everything else in the calculator stays identical.
