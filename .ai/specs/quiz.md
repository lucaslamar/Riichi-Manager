# Brief — Quiz Expansion (120 questions, 9 chapters, progression)

> ## ⚠️ NON-REGRESSION — READ FIRST
> Do NOT touch Calculadora de Mão, Han e Fu, Torneio Fast, Sorteador de Ventos or the discard analyzer.
> Keep the current "Aprender" screens (lesson card → Pontos-chave → Exemplos/Contraexemplos → Iniciar Quiz) and the quiz UI (A–D cards, ✓/✗ buttons, score pills, progress bar, Anterior/Próximo) exactly as they look today. This brief adds content and progression, not a redesign.

---

## Context

The current quiz (Nível 1-5, 1-6, 1-7, 2-1…) works well but has few questions. The attached `quiz-riichi.json` contains **120 questions** in pt-BR, organized in a progression:

| # | Chapter | Questions |
|---|---|---|
| 1 | Fundamentos (pedras, grupos, chamadas, mesa) | 19 |
| 2 | Yaku básicos (Riichi, Tsumo, Tanyao, Yakuhai, Pinfu, Iipeikou, especiais) | 20 |
| 3 | Esperas (Ryanmen, Kanchan, Penchan, Shanpon, Tanki, Nobetan, Sanmenchan, leitura de mão) | 15 |
| 4 | Furiten | 6 |
| 5 | Dora (indicadores, Ura, Kan Dora, Aka) | 9 |
| 6 | Yaku intermediários (Honitsu, Chinitsu, Toitoi, Sanshoku, Ittsu, Chanta/Junchan, Chiitoitsu…) | 16 |
| 7 | Pontuação (fu, limites, tabela, honba, noten bappu) | 17 |
| 8 | Eficiência (shanten, ukeire, melhor descarte) | 10 |
| 9 | Yakuman | 8 |

All hand-based answers (waits, completeness, best discard) were verified with a solver.

---

## Data format

```jsonc
{
  "versao": 1,
  "notacao": "...",
  "capitulos": [{
    "id": 1, "titulo": "Fundamentos", "descricao": "...",
    "niveis": [{
      "id": "1-1", "titulo": "As pedras",
      "perguntas": [{
        "id": "q001",
        "tipo": "multipla" | "vf",
        "pergunta": "Texto com tokens [3s]",
        "mao": "123m456p789s11122z",   // optional, compact notation
        "opcoes": ["...", "..."],      // only for "multipla"
        "correta": 1 | true | false,   // index for multipla, boolean for vf
        "explicacao": "...",
        "dificuldade": 1 | 2 | 3,
        "tags": ["esperas", "ryanmen"]
      }]
    }]
  }]
}
```

- **Notation:** `m` manzu, `p` pinzu, `s` souzu, `z` honors (`1z` Leste, `2z` Sul, `3z` Oeste, `4z` Norte, `5z` Haku, `6z` Hatsu, `7z` Chun)
- **Tile tokens:** `[3s]` inside `pergunta`, `opcoes` and `explicacao` must render as inline tile images (same style as the current "Tenpai: falta apenas um [9p]" example)
- **`mao`:** render as a tile row under the question (same as "Mão:" in Nível 1-7 Q8)

---

## Goals

1. Place the file at `public/quiz/pt-BR/quiz-riichi.json` and load it with `import.meta.env.BASE_URL` (GitHub Pages safe). Quiz content stays in this data file, not in `pt-BR.json` (only UI strings go to locales).
2. Create a parser `compartilhado/mahjong/notacao.ts` → `parseMao("123m55z"): Pedra[]` and a `TextoComPedras` component that turns `[3s]` tokens into tile images. Reuse existing tile assets.
3. **Merge with existing quiz content:** keep current lessons (Nível 1-1 … 2-1) and their questions. Map existing levels into the new chapters and drop exact duplicates. Do not lose any current lesson text or example.
4. **Progression:**
   - Chapters unlock in order. A level unlocks when the previous one is passed with **≥ 70%**
   - Each chapter ends with a "Teste Geral" that draws 8 random questions from that chapter
   - Progress saved in `localStorage` (`riichi-quiz-progresso-v1`), with a reset option
5. **Quiz behavior:**
   - Shuffle option order for `multipla` (keep `correta` mapping correct)
   - Show `explicacao` after answering (current "Correto!" card)
   - New **"Revisar erros"** mode: replays only questions answered wrong, from all unlocked chapters
6. **Bug fix:** the Riichi card (Nível 2-1) shows `门清限定` (Chinese simplified). Replace with `門前限定` or the pt-BR label "Só mão fechada".
7. **Link with Guia de Bolso:** questions tagged `esperas`, `eficiencia` and `furiten` should offer a "Ver no Guia" link to the matching section (Formas de espera, Eficiência, Furiten) created in the discard analyzer brief.

---

## Acceptance Criteria

- [ ] 120 new questions load from the JSON and render correctly
- [ ] `[Xs]` tokens render as tiles in question, options and explanation
- [ ] `mao` renders as a tile row and wraps correctly on iPhone SE
- [ ] Existing lessons and questions still present (merged, no duplicates)
- [ ] Level unlock at ≥ 70%, saved in `localStorage`, reset works
- [ ] Option shuffle keeps the correct answer correct
- [ ] "Revisar erros" mode works
- [ ] `门清限定` fixed
- [ ] New UI strings in `public/locales/pt-BR.json` via `useI18n`
- [ ] All new buttons have `aria-label`, keyboard focus and ≥ 44px touch area
- [ ] Unit test: every question's `correta` is valid (index in range or boolean) and every `mao` parses

---

## `.ai` folder — MANDATORY UPDATE

- **ARCHITECTURE:** quiz data file location, loader, notation parser, `TextoComPedras`
- **BUSINESS:** chapter list, progression rules (70%, Teste Geral, Revisar erros), rule choices used in answers (kuitan allowed, kuikae forbidden, 3 aka dora, Chiitoitsu with distinct pairs)
- **CHECKLIST:** quiz validation test and visual checks
- **DESIGN:** inline tile tokens, hand row in questions
- **PATTERNS:** "educational content lives in versioned JSON data files; UI strings in locales"

## Version

Bump the **minor** version in `package.json`.

---

## Files

**Create**
- `public/quiz/pt-BR/quiz-riichi.json` (attached)
- `src/compartilhado/mahjong/notacao.ts`
- `src/compartilhado/interface/TextoComPedras.tsx`
- quiz progress/persistence module inside the Aprender domain
- tests for the JSON validation

**Modify (minimal)**
- Aprender/quiz loader and level list
- Riichi lesson card label (`门清限定`)
- `public/locales/pt-BR.json`
- `package.json`
- `.ai/*`

## Commit Messages

```
feat: adiciona banco de 120 perguntas com progressao por capitulo
feat: renderiza pedras inline nos textos do quiz
feat: adiciona modo revisar erros e desbloqueio por nivel
fix: corrige rotulo menzen no card de riichi
docs: atualiza arquivos .ai com estrutura do quiz
chore: atualiza versao
```

## Testing Checklist

```bash
npm run lint
npm run build
npm run test
```

- [ ] iPhone SE / Android médio, retrato e paisagem
- [ ] iPad Mini (referência travada), iPad Air, iPad Pro, desktop
- [ ] Play one full chapter, fail one level (< 70%), retry, unlock next
- [ ] Revisar erros only shows wrong answers
- [ ] Existing Nível 1-5, 1-6, 1-7 and 2-1 still work

> ## ⚠️ NON-REGRESSION — REMINDER
> Content and progression only. If the existing quiz UI needs structural changes to support this, STOP and report.
