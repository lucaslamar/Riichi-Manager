# Brief — Centro de Treinamento + Desafio Diário (5 anos) + Gamificação completa

> ## ⚠️ NON-REGRESSION — READ FIRST
> Do NOT touch Calculadora de Mão logic or layout, Han e Fu, Torneio Fast, Sorteador de Ventos, Centerpiece or Partida.
> Keep all existing progress (82 levels, stars, "questões para revisar", Treinador de descarte stats). Never wipe or rewrite existing storage keys. Do NOT change the bottom navigation.
> The yaku/score engine of the calculator may be **imported read-only**. Do not edit it.

This brief **consolidates and extends** `brief-gamificacao.md`, `brief-quiz.md` and `brief-analisador-descarte.md`. Where it conflicts with them, this brief wins. In particular, the daily challenge is now a **set of 10 puzzles per day** (replaces "1 hand per day").

Design note: inspired by training sites like mjlab, but **use our own layout, texts and names**. Do not copy their UI or copy.

---

## App structure (approved — overrides any earlier placement)

```
Aprender  (hub, same pattern as "Partida" → Partida / Torneio)
 ├─ Tutorial      lessons only, no quiz inside
 ├─ Quiz          120+ questions, chapters, Revisar erros
 └─ Treino        concept training modes (shanten, esperas, ukeire, descarte, yaku, pontos)

Perfil
 ├─ Name, rank, XP bar, badges
 ├─ ★ Desafio do dia   (lives HERE, not in Treino)
 │    ├─ Resolução: esperas, shanten, ukeire, descarte
 │    └─ Batida: yaku and pontuação of a winning hand
 ├─ Seu jogo (saved hands, Phase 2)
 └─ Estatísticas (existing screen)
```

- **Aprender hub:** three big cards (Tutorial, Quiz, Treino), copying the visual pattern of the Partida hub. Reuse its components and styles, do not change Partida
- **Everything earns points:** Tutorial (lesson completed = 5 XP, first time only), Quiz, Treino, Desafio do dia, saved hands → all feed the same XP and rank in Perfil
- Aprender hub may show a small shortcut "Desafio do dia" that opens it inside Perfil. Bottom navigation stays unchanged

---

## Attached assets

```
public/desafios/indice.json          index: start/end dates, months, composition
public/desafios/2026-12.json … 2031-11.json   60 monthly files, 10 puzzles per day
scripts/motor.py            reference engine (shanten, waits, ukeire, discards)
scripts/batida.py           winning-hand generators (tanyao, pinfu, yakuhai, honitsu, chinitsu, iipeikou, sanshoku, ittsu, chiitoitsu, toitoi, chanta, mixed)
scripts/gerar_desafios.py   deterministic generator (seed = date)
scripts/validar.py          independent brute-force validator
```

- **1.826 days** (2026-12-01 → 2031-11-30), **18.260 puzzles** (10.956 resolução + 7.304 batida)
- Resolução answers validated by an independent brute-force solver. All batida hands validated as complete, winning tile in hand, tile counts ≤ 4 including dora/ura indicators
- No repeated hand within a day
- Keep the Python scripts in `scripts/` so the bank can be extended after 2031 (`python3 scripts/gerar_desafios.py 2031-12-01 1826 public/desafios-tmp`)

### Puzzle format

```jsonc
// public/desafios/2026-12.json
{ "versao": 1, "mes": "2026-12", "dias": { "2026-12-01": [ /* 10 puzzles */ ] } }

{ "id": "20261201-01", "tipo": "esperas",  "dificuldade": 1, "mao": "77888m12334s666z", "resposta": ["2s","5s"] }
{ "id": "20261201-04", "tipo": "shanten",  "dificuldade": 1, "mao": "...", "resposta": 1, "opcoes": [0,1,2,3,4], "formaMaisProxima": "normal" | "chiitoitsu" }
{ "id": "20261201-06", "tipo": "descarte", "dificuldade": 1, "mao": "...14 tiles", "resposta": "5z",
  "aceitaveis": ["..."], "shantenInicial": 1,
  "analise": [ { "pedra": "5z", "shanten": 1, "ukeire": 20, "pedrasUteis": ["..."] } /* top 4 */ ] }
{ "id": "20261201-09", "tipo": "ukeire",   "dificuldade": 1, "mao": "...", "resposta": ["8m","1p","5z"], "total": 9, "shanten": 1 }
{ "id": "20261203-09", "tipo": "pontuacao" | "yaku", "dificuldade": 1, "mao": "123334455m44s777z",
  "modelo": "yakuhai", "pedraVencedora": "1m", "vitoria": "tsumo" | "ron",
  "ventoRodada": "1z", "ventoAssento": "1z", "oya": true, "riichi": true,
  "indicadorDora": "1s", "indicadorUra": "9p" | null, "honba": 0,
  "resposta": null }   // filled by the calculator engine, see below
```

- Daily composition: **Resolução** 2 esperas, 1 shanten, 1 ukeire, 2 descarte · **Batida** 2 yaku, 2 pontuação
- Batida hands are always closed. A Ron hand always has Riichi, so every hand has at least one yaku
- **Batida answers:** create `scripts/preencher-batidas.ts` that imports the calculator engine **read-only**, computes yaku list, han, fu and points for every batida puzzle and writes `resposta: { yaku: [{nome, han}], han, fu, pontos, limite? }` into the monthly files. Ron = paid by one player, Tsumo = split payment (show `x / y`). Run once and commit the filled files. A test must fail if any batida `resposta` is null
- Yaku puzzle: player selects all yaku from a checklist (include Riichi, Menzen Tsumo, Dora as separate items with counts). Pontuação puzzle: player picks han, fu and total points (4 options generated from neighbor values in the score table)
- Weekly difficulty ramp (by weekday): Mon/Tue easy · Wed/Thu/Fri medium · Sat/Sun hard
- Notation: `m p s z` (`1z` Leste … `7z` Chun). Reuse `parseMao()` from the quiz brief
- Load only the current month file (`import.meta.env.BASE_URL + 'desafios/2026-12.json'`), cache it

---

## Goals

### 1. Treino (inside the Aprender hub)

Entry: "Treino" card in the Aprender hub.

```
┌─────────────────────────────────────┐
│ Treino                              │
├─────────────────────────────────────┤
│ Trilha sugerida                     │
│ 1 Contar shanten        Iniciante › │
│ 2 Esperas               Iniciante › │
│ 3 Pedras úteis          Intermed. › │
│ 4 Melhor descarte       Intermed. › │
│ 5 Descarte iishanten    Avançado  › │
│ 6 Reconhecer yaku       Intermed. › │
│ 7 Calcular pontos       Avançado  › │
├─────────────────────────────────────┤
│ 🤝 Desafiar um amigo              › │
└─────────────────────────────────────┘
```

Each mode card: icon, name, short description, difficulty chip, estimated time, sample tile row, link "Ver no Guia" (Guia de Bolso section).

### 2. Training modes (free play, unlimited, generated at runtime)

Port `scripts/motor.py` to TypeScript in the analyzer domain (`analisador-descarte/logica/`) and reuse it. Runtime generation uses the same construction approach as `gerar_desafios.py` with `Math.random`.

| Mode | Hand | Player does | Check |
|---|---|---|---|
| **Contar shanten** | 13 tiles | picks 0–4 | `shanten()` incl. chiitoitsu/kokushi |
| **Esperas** | 13 tiles tenpai | selects **all** waits on a tile keyboard | exact set |
| **Pedras úteis (ukeire)** | 13 tiles iishanten | selects all tiles that reduce shanten | exact set, shows total count |
| **Melhor descarte** | 14 tiles | taps one tile | best / acceptable / wrong |
| **Descarte iishanten** | 14 tiles, all discards keep shanten 1 | picks widest ukeire | best / acceptable / wrong |
| **Reconhecer yaku** | complete hand + context (Ron/Tsumo, winds, riichi) | selects all yaku | calculator engine (read-only) |
| **Calcular pontos** | complete hand + context | picks han, fu and points | calculator engine (read-only) |

- Session = 10 questions, difficulty selector (Fácil / Médio / Difícil)
- After each answer: feedback card with correct answer (glowing tiles), shanten, ukeire tiles and counts, and "Analisar mão" button that opens the discard analyzer with that hand
- Yaku/score modes: generate complete hands, run the calculator engine, keep only hands with ≥ 1 yaku. If the engine can't be imported without modifying it, **skip these two modes and report**

### 3. Desafio do dia (10 puzzles, inside Perfil)

- Lives in **Perfil**, split in two blocks on screen: "Resolução" (6) and "Batida" (4)
- Picked by **local date** (`YYYY-MM-DD` on the device). Same set for everyone in the same date
- Timer runs for the whole set. Show `n / 10` and elapsed time
- **One official attempt per day.** After finishing, the set can be replayed in "treino" mode (no XP, no record)
- Esperas and ukeire: answer must be the **exact set**
- Descarte: `resposta` = correct, tile in `aceitaveis` = half point
- Result screen: score, time, per-puzzle row, share button
- **Share text** (Web Share API, clipboard fallback):

```
Riichi Manager · Desafio 01/12/2026
8/10 · 3:42
🟩🟩🟥🟩🟨🟩🟩🟩🟥🟩
```

- **Personal history** (local leaderboard): calendar heatmap of played days, best score, best time, average time, current and best streak
- Outside the bank range: message "Novos desafios em breve" and fall back to runtime generation

### 4. Desafio Amigo (no backend)

- From any training/daily puzzle: "Desafiar amigo" creates a link with the puzzle in the URL hash:
  `…/#/desafio-amigo?t=descarte&m=699m444577p45666s&n=Lucas`
- The receiver opens the link, solves it and sees the answer + "Lucas desafiou você"
- Optional short result to send back (same share text format)
- Validate all URL params (`parseMao` must succeed, tile counts ≤ 4, size 13/14). Invalid link → friendly error

### 5. Gamification — final rules (supersedes previous XP table where different)

Ranks (unchanged): Novice 1–3, Adept 1–3, Expert 1–3, Master 1–3, Saint 1–3, Celestial — thresholds in `brief-gamificacao.md`.

| Source | XP |
|---|---|
| Tutorial lesson completed (first time) | 5 |
| Quiz answer correct (first time) | 10 × difficulty |
| Quiz answer correct (repeat) | 2 |
| Revisar erros fixed | 5 |
| Quiz level stars (first time per star) | 10 / 20 / 30 |
| Teste Geral passed | 100 |
| **Daily set:** each correct puzzle | 5 × difficulty |
| **Daily set:** acceptable discard | 2 × difficulty |
| **Daily set:** 10/10 bonus | +50 |
| **Daily set:** under 5 min with ≥ 8/10 | +20 |
| Daily streak bonus | +10 per day, max +70 |
| **Training modes:** correct answer | 2 × difficulty, max **150 XP/day** across modes |
| **Training session** 10/10 | +10 |
| Desafio Amigo solved | 10 (max 5 per day) |
| Treinador de descarte (existing) correct | 15 |
| Saved hands (Phase 2) | as in `brief-gamificacao.md`, cap 100/day |

- All XP events are idempotent (unique event id)
- Daily caps reset at local midnight

**New badges:** "Primeiro desafio", "Semana perfeita" (7 days in a row), "Mês completo", "10/10", "Relâmpago" (10/10 under 3 min), "Leitor de esperas" (100 correct esperas), "Contador" (100 correct ukeire), "Embaixador" (5 friend challenges sent).

**Profile additions:** daily heatmap, accuracy per mode (shanten, esperas, ukeire, descarte, yaku, pontos), weakest mode highlighted with "Treinar agora" button.

### 6. Statistics screen (existing)

Add sections: "Desafio diário" (days, average score, best time, streaks) and "Treino" (accuracy per mode). Keep current sections unchanged.

---

## Domains

```
src/dominios/centro-treinamento/   logica/ (geradores, correcao) interface/ (modos, cards)
src/dominios/desafio-diario/       logica/ (carregar mes, data→set, pontuacao) interface/ persistencia/
src/dominios/desafio-amigo/        logica/ (codificar/decodificar link) interface/
src/dominios/gamificacao/          logica/ (xp, ranks, conquistas, limites diarios)
src/dominios/perfil/               (from brief-gamificacao)
src/dominios/analisador-descarte/  logica/ motor (port of motor.py)
```

## Storage

- `riichi-perfil-v1` (profile, XP, badges, saved hands)
- `riichi-desafio-v1`: `{ [data]: { acertos, tempoMs, respostas[], concluido } }`
- `riichi-treino-v1`: per-mode counters and daily XP totals
- Export/import includes all three

---

## Acceptance Criteria

- [ ] Aprender is a hub (Tutorial, Quiz, Treino) using the Partida hub pattern; Partida unchanged
- [ ] Desafio do dia lives in Perfil with Resolução and Batida blocks
- [ ] All batida puzzles have `resposta` filled by the calculator engine (test fails on null)
- [ ] Tutorial lessons give XP once
- [ ] 7 training modes work at 3 difficulties (yaku/score skipped and reported if engine can't be reused read-only)
- [ ] TS engine matches `motor.py` on the whole bank: test loads all 60 files and checks every answer
- [ ] Daily set loads only the current month, same set for the same date, one official attempt, timer, share text
- [ ] Heatmap, streaks, best score/time saved locally
- [ ] Friend challenge link works on another device, invalid links handled
- [ ] XP table, caps and idempotency covered by unit tests
- [ ] Existing progress intact after update
- [ ] Strings in `public/locales/pt-BR.json`, `aria-label` on all buttons, keyboard focus, ≥ 44px touch targets
- [ ] Tile keyboard for multi-select (esperas/ukeire) usable on iPhone SE portrait without horizontal scroll

---

## Layout — daily puzzle (mobile portrait)

```
┌─────────────────────────────────────┐
│ ✕  Desafio 01/12        3/10  1:24  │
├─────────────────────────────────────┤
│ Quais pedras completam esta mão?    │
│ Selecione todas as esperas.         │
│ [7m][7m][8m][8m][8m][1s][2s][3s]... │  ← hand, wraps in 2 rows
├─────────────────────────────────────┤
│ m [1][2][3][4][5][6][7][8][9]       │
│ p [1][2][3][4][5][6][7][8][9]       │  ← multi-select keyboard
│ s [1][2][3][4][5][6][7][8][9]       │
│ z [E][S][W][N][⬜][發][中]            │
├─────────────────────────────────────┤
│            [ Confirmar ]            │
└─────────────────────────────────────┘
```

Reuse the existing tile keyboard style from the calculator (visual only, no logic coupling).

---

## `.ai` folder — MANDATORY UPDATE

- **ARCHITECTURE:** new domains, monthly challenge files, engine port, friend link format
- **BUSINESS:** daily composition and ramp, scoring rules, XP table and caps, badges, local-date rule, bank range and how to extend it
- **CHECKLIST:** engine-vs-bank test, determinism, non-regression of progress
- **DESIGN:** Treino hub, puzzle screen, result/share screen, heatmap
- **PATTERNS:** precomputed content in static JSON + runtime generator fallback; idempotent XP with daily caps

## Version

Bump the **minor** version in `package.json`.

## Commit Messages

```
feat: adiciona motor de shanten e ukeire em typescript
feat: adiciona banco de desafios diarios ate 2031
feat: adiciona desafio diario com timer e compartilhamento
feat: adiciona centro de treinamento com modos de eficiencia
feat: adiciona modos de yaku e pontuacao no treino
feat: adiciona desafio amigo por link
feat: integra treino e desafio diario ao xp e conquistas
docs: atualiza arquivos .ai com centro de treinamento
chore: atualiza versao
```

## Testing Checklist

```bash
npm run lint
npm run build
npm run test
```

- [ ] Change device date to 2027-06-15 and 2031-11-30: correct set loads; 2031-12-01 shows fallback
- [ ] Play a full daily set, share, reopen app: attempt locked, history saved
- [ ] Friend link opened in another browser
- [ ] iPhone SE / Android médio, retrato e paisagem
- [ ] iPad Mini (referência travada), iPad Air, iPad Pro, desktop

> ## ⚠️ NON-REGRESSION — REMINDER
> The calculator engine is read-only. Existing progress is never wiped. If anything requires touching closed modules, STOP and report.
