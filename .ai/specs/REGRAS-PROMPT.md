# Rules for every small prompt (Riichi Manager)

Each prompt = **one feature = one branch = one PR**. Prompts run in separate chats, so all context lives in this repo.

## Start
```bash
git checkout main && git pull
git checkout -b <branch from the prompt>
```
- Read **only** the spec sections named in the prompt (`.ai/specs/*.md`) plus the `.ai` files
- Do **only** what the prompt asks. If something from a previous step is missing, STOP and report

## Non-regression (always)
- Calculadora de Mão is closed: only the exact change a prompt allows. Its engine may be imported read-only
- Never wipe or rewrite existing progress in `localStorage` (82 levels, stars, errors, trainer stats). Migrate with backup
- Don't touch modules the prompt doesn't name
- Mobile-first, `aria-label` on buttons, ≥ 44px touch, strings in `public/locales/pt-BR.json` via `useI18n`

## Finish
1. Update `.ai` files (ARCHITECTURE, BUSINESS, CHECKLIST, DESIGN, PATTERNS) with what this step decided
2. Mark this step as done in `.ai/specs/PROMPTS.md`: change its title line `## NN · ...` to `## ✅ NN · ...`
3. Bump `package.json` version: **minor** for `feat`, **patch** for `fix`/`docs`/`refactor`
4. `npm run lint && npm run build && npm run test` (all green)
5. Commit (semantic, pt-BR, as in the prompt) and push the branch
6. **Do NOT open or merge the PR.** Lucas tests on the phone, asks for adjustments, then opens the PR and merges to main himself
7. Reply with: what was done, version, branch name, and a short list of what to check on the phone

## Adjustments
- While Lucas asks for adjustments, keep working **on the same branch**. Each adjustment = small commit + push
- Adjustments never touch other steps' features

## "Vamos pra próxima funcionalidade"
When Lucas says this (or similar: "próxima", "próximo prompt"), it means the PR was merged. Then:
1. Do NOT start coding the next step in this session
2. Read `.ai/specs/PROMPTS.md`, find the **first step without ✅**, skipping steps marked ⏸ (Claude suggestions Lucas has not approved yet)
3. Reply only with that step's prompt inside a code block, ready to copy, plus one line: "Cole este prompt em uma nova sessão."
4. If all steps have ✅, say that the plan is complete

## Spec files
| File | Content |
|---|---|
| `analisador-descarte.md` | shanten/ukeire engine, discard analyzer, wait shapes in Guia |
| `navegacao.md` | bottom bar, start tab, MPSZ swipe |
| `quiz.md` | 120-question bank, progression |
| `gamificacao.md` | Aprender hub, Perfil, XP, ranks, badges, saved hands (Goal 7) |
| `centro-treinamento.md` | Treino modes, Desafio do dia, Desafio Amigo, final XP table |
| `simulador.md` | efficiency simulator |

When specs mention other "briefs" or "prompts", they mean these files. When two specs conflict, the later file in this list wins.
Assets already in the repo: `scripts/*.py` (reference engine and generators), `public/quiz/pt-BR/quiz-riichi.json`, `public/desafios/*.json`.
