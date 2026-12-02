# Brief — Learn/Quiz Split, Player Profile, Ranks (XP) and Daily Discard Challenge

> ## ⚠️ NON-REGRESSION — READ FIRST
> Do NOT touch Calculadora de Mão, Han e Fu, Torneio Fast, Sorteador de Ventos, Centerpiece or Partida.
> The app already has: 82 levels, stars, "questões para revisar", Treinador de descarte (Fundamentos / Defesa) and the **Estatísticas** screen. **Reuse all of it.** Do not recreate, rename or reset any existing progress data. Existing users must keep their stars, answers and errors after the update (write a migration if storage keys change).
> Do NOT change the bottom navigation again: it was already reorganized in **Prompt 02** (Perfil · Aprender · Calculadora · Han e Fu · Partida · Mais).

This is **Prompt 04**. It builds on Prompt 01 (discard analyzer engine), 02 (navigation) and 03 (quiz bank).
**Scope of this prompt: Goals 1, 2, 3, 5 and 6 only.**
- Goal 4 (daily challenge) is **NOT** built here. It is built in Prompt 05 (10 puzzles/day bank already provided). Only leave a placeholder card "Desafio do dia — em breve" in Perfil
- Goal 7 (saved hands) is **NOT** built here. It is Prompt 07

---

## Decisions (already approved)

- **Ranking:** local only. No backend, no login, everything in `localStorage`
- **Rank names:** Mahjong Soul style with sub-levels
- **Profile:** one profile per device
- **Daily challenge:** 10 puzzles per day, same for everyone, lives in Perfil (Prompt 05)
- **Structure:** Aprender is a hub like Partida (Partida / Torneio) with **Tutorial · Quiz · Treino**

---

## Goals

### 1. Aprender hub

```
┌─────────────────────────────────────┐
│             Aprender                │
├─────────────────────────────────────┤
│  [ 📖 Tutorial ]                     │
│  [ ❓ Quiz      ]                     │  ← big cards, same pattern as the Partida hub
│  [ 🎯 Treino    ]  (em breve)         │  ← placeholder, built in Prompt 05
└─────────────────────────────────────┘
```

- Copy the visual pattern of the Partida hub (reuse its components/styles, do not change Partida)
- **Tutorial:** lesson cards only (title, text, Pontos-chave, Exemplos, Contraexemplos). **Remove the "Iniciar Quiz" button from inside lessons.** At the end of each chapter's last lesson show one CTA: "Fazer o quiz deste capítulo"
- **Quiz:** chapter list → levels, sequential unlock (≥ 70%), "Teste Geral" per chapter, "Revisar erros" entry (reuse existing "questões para revisar"). Accessible anytime, not only after lessons
- Lessons are never locked by quiz results. Quiz levels unlock sequentially

### 2. Player profile

- **First launch** (or first time after update): a friendly modal "Como você quer ser chamado?" with text input + "Começar". Can be skipped ("Depois"), default name "Jogador"
- Name editable later in the profile
- **Access:** the **Perfil** tab in the bottom navigation (created in Prompt 02). Replace its placeholder with this screen
- **Profile screen:**

```
┌─────────────────────────────────────┐
│ ←            Perfil                 │
├─────────────────────────────────────┤
│   (L)  Lucas                ✎       │
│   🀄 Adept 2                         │
│   ████████░░░░  1.640 / 2.000 XP    │
│   Próximo: Adept 3                  │
├─────────────────────────────────────┤
│ 🔥 Sequência diária: 5 dias          │
│ Desafio de hoje: ✓ concluído        │
├─────────────────────────────────────┤
│ Resumo                              │
│  Taxa de acerto       87%           │
│  Níveis concluídos    9 / 82        │
│  Estrelas             18 / 246      │
│  Descarte certo       60%           │
│              [ Ver estatísticas › ] │  ← existing screen
├─────────────────────────────────────┤
│ Conquistas (badges)                 │
└─────────────────────────────────────┘
```

- Section "Mãos salvas" and "Seu jogo" (see Goal 7, Phase 2)

### 3. Ranks and XP

Ranks (no XP loss, friendlier than Mahjong Soul):

| Rank | XP needed |
|---|---|
| Novice 1 / 2 / 3 | 0 / 200 / 500 |
| Adept 1 / 2 / 3 | 900 / 1.400 / 2.000 |
| Expert 1 / 2 / 3 | 2.800 / 3.700 / 4.800 |
| Master 1 / 2 / 3 | 6.000 / 7.500 / 9.200 |
| Saint 1 / 2 / 3 | 11.000 / 13.500 / 16.000 |
| Celestial | 20.000 |

XP sources:

| Action | XP |
|---|---|
| Quiz answer correct (first time) | 10 × difficulty (1–3) |
| Quiz answer correct (repeat) | 2 |
| Wrong answer fixed in "Revisar erros" | 5 |
| Level completed: 1 / 2 / 3 stars (first time per star) | 10 / 20 / 30 |
| Teste Geral passed | 100 |
| Tutorial lesson completed (first time) | 5 |
| Treinador de descarte correct | 15 |

Daily challenge, Treino and Simulador XP rules are defined in Prompts 05 and 06. Build the XP module so new sources can be added with an id and an optional daily cap.

- **Retroactive XP:** on first run after update, compute XP from existing progress (stars, correct answers) so current players don't start at zero
- Rank-up: small celebration toast/modal ("Você subiu para Adept 1!"), respecting `prefers-reduced-motion`
- XP logic in pure TS, idempotent: each XP event has an id so it is never counted twice

### 4. Daily challenge — NOT IN THIS PROMPT

Built in Prompt 05. Here only: placeholder card "Desafio do dia — em breve" in Perfil.

### 5. Statistics screen (existing)

Add only:
- Rank + XP line at the top of "Desempenho geral"
- ("Desafio diário" and "Treino" sections come in Prompt 05)

### 6. Badges (simple, local)

Examples: "Primeiro Tenpai" (first quiz level), "Leitor de esperas" (chapter Esperas 100%), "Sem furiten" (chapter Furiten 3 stars), "7 dias seguidos", "Expert". Store unlocked ids + date.

### 7. Saved hands and game statistics → profile and rank (PHASE 2 — PROMPT 07)

> **Do NOT implement Goal 7 in Prompt 04.** It is executed later as Prompt 07. In Prompt 04 only create the empty `maosSalvas: []` field in the profile model.

**Saving hands**
- Up to **50 saved hands** per profile (oldest removed first, with a warning at 45)
- Thin integration in the calculator **result modal only**: a "Salvar mão" button. No other calculator change
- Saved data comes from the calculator's final result (read-only): tiles, melds, winning tile, Ron/Tsumo, seat/round wind, riichi, dora/ura/aka, yaku list, han, fu, points, limit name, wait type, date
- Optional fields at save time: "Partida real" or "Estudo" (only real games count for rank), opponent/table note

**"Seu jogo" statistics (profile + Estatísticas)**
- Hands won, Ron vs Tsumo %, Riichi %, open vs closed %
- Average han and average points
- Most frequent yaku (top 5) and rarest yaku achieved
- Wait types used (ryanmen, kanchan, penchan, shanpon, tanki…), shown as "Suas esperas"
- Biggest hand (points and limit) and count of Mangan+, Haneman+, Yakuman
- Dora per hand average

**XP from saved hands (only "Partida real")**

| Action | XP |
|---|---|
| Hand saved | 10 |
| Mangan / Haneman / Baiman / Sanbaiman | +20 / +30 / +40 / +60 |
| Yakuman | +150 |
| First time achieving a yaku | +25 |
| Win with ryanmen wait | +5 |

- Daily cap: max **100 XP/day** from saved hands (avoids inflating rank with repeated saves)
- Same hand saved twice (same tiles + date) does not give XP again
- Deleting a hand does not remove XP already earned

**New badges:** "Primeiro Mangan", "Yakuman!", "Colecionador" (10 different yaku), "Mão de ouro" (biggest hand ever)

**Data model**

```ts
interface MaoSalva {
  id: string;
  data: string;
  tipo: 'real' | 'estudo';
  pedras: string;            // compact notation
  melds: { tipo: 'chi' | 'pon' | 'kan' | 'ankan'; pedras: string }[];
  pedraVencedora: string;
  vitoria: 'ron' | 'tsumo';
  ventoAssento: string; ventoRodada: string;
  riichi: boolean;
  dora: number; uraDora: number; akaDora: number;
  yaku: { nome: string; han: number }[];
  han: number; fu: number; pontos: number;
  limite?: 'mangan' | 'haneman' | 'baiman' | 'sanbaiman' | 'yakuman';
  espera: 'ryanmen' | 'kanchan' | 'penchan' | 'shanpon' | 'tanki' | 'outra';
  nota?: string;
}
```

Saved hands are included in Export/Import progress.

---

## Storage

- Single versioned key: `riichi-perfil-v1`

```ts
interface PerfilJogador {
  versao: 1;
  nome: string;
  criadoEm: string;
  xp: number;
  eventosXp: string[];          // ids already counted
  conquistas: { id: string; data: string }[];
  maosSalvas: MaoSalva[];       // Phase 2, max 50
}
```

- Read existing quiz/stars/trainer keys **read-only** to compute stats and retroactive XP
- Provide "Exportar progresso" / "Importar progresso" (JSON file) in the profile, so the player doesn't lose data when changing phones

---

## Domains

```
src/dominios/perfil/          logica/ interface/ persistencia/
src/dominios/gamificacao/     logica/ (xp.ts, ranks.ts, conquistas.ts)
```

Aprender/Quiz changes stay inside the existing Aprender domain.

---

## Acceptance Criteria

- [ ] Aprender is a hub (Tutorial, Quiz, Treino placeholder) following the Partida hub pattern
- [ ] Lessons have no quiz button inside. Last lesson of a chapter shows "Fazer o quiz deste capítulo"
- [ ] Quiz accessible anytime, sequential unlock, Teste Geral and Revisar erros work
- [ ] Name modal on first launch, skippable, editable later
- [ ] Profile screen in the Perfil tab, with "Desafio do dia — em breve" placeholder
- [ ] Rank and XP bar correct; retroactive XP computed once; no double counting
- [ ] Existing stars, answers, errors and trainer stats preserved after update
- [ ] Export/import progress works
- [ ] All UI strings in `public/locales/pt-BR.json` via `useI18n`
- [ ] New buttons have `aria-label`, keyboard focus, ≥ 44px touch area
- [ ] Unit tests: XP rules, rank thresholds, retroactive XP, storage migration
- [ ] **Prompt 07 only:** "Salvar mão" in result modal only, 50-hand limit, "Seu jogo" stats, XP only for "Partida real" with 100 XP/day cap, no duplicate XP, saved hands in export/import

---

## `.ai` folder — MANDATORY UPDATE

- **ARCHITECTURE:** perfil and gamificacao domains; storage key and migration
- **BUSINESS:** rank table, XP table, badges, "no backend, local only" decision, saved hands rules (planned for Prompt 07)
- **CHECKLIST:** non-regression of existing progress
- **DESIGN:** Aprender hub, profile layout, rank-up toast
- **PATTERNS:** idempotent XP events, versioned local storage with migration

## Version

Bump the **minor** version in `package.json`.

## Commit Messages

```
refactor: transforma aprender em hub com tutorial quiz e treino
feat: adiciona perfil do jogador com nome e resumo
feat: adiciona ranks e sistema de xp local
feat: adiciona conquistas e exportacao de progresso
# Prompt 07 only: feat: adiciona maos salvas com estatisticas e xp no perfil
docs: atualiza arquivos .ai com gamificacao
chore: atualiza versao
```

## Testing Checklist

```bash
npm run lint
npm run build
npm run test
```

- [ ] Fresh install: name modal → profile → Novice 1
- [ ] Existing install with progress: stars kept, retroactive XP applied once
- [ ] iPhone SE / Android médio, retrato e paisagem
- [ ] iPad Mini (referência travada), iPad Air, iPad Pro, desktop

> ## ⚠️ NON-REGRESSION — REMINDER
> Never wipe or rewrite existing progress keys. If a migration is needed, keep a backup copy of the old data before writing.
