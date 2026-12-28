# Prompts pequenos — Aprendizado e Gamificação

**Antes do 00:** descompacte o zip na raiz do repositório (ele cria `.ai/specs/` com este arquivo, `scripts/`, `public/quiz/`, `public/desafios/`).

Fluxo de cada passo:
1. Cole o prompt numa sessão nova
2. O Code faz na branch, marca ✅ aqui, dá commit e push (não abre PR)
3. Você testa e pede ajustes na mesma sessão
4. Você abre o PR e mergeia na main
5. Diga **"vamos pra próxima funcionalidade"**: ele responde com o próximo prompt pronto pra copiar

---

## ✅ 00 · Specs e arquivos
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: docs/specs-gamificacao.
I added to the repo: .ai/specs/*.md, scripts/*.py, public/quiz/pt-BR/quiz-riichi.json, public/desafios/*.json.
Only commit them as they are (no code changes). Add a line in .ai/ARCHITECTURE pointing to .ai/specs/.
Also add to CLAUDE.md (create if missing): "Small-prompt workflow: always follow .ai/specs/REGRAS-PROMPT.md. When Lucas says 'vamos pra próxima funcionalidade', reply with the next prompt from .ai/specs/PROMPTS.md (first step without ✅) in a code block, without coding it."
Commit: "docs: adiciona specs de aprendizado e gamificacao". Patch version.
```

## ✅ 01 · Motor de shanten (TS)
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/motor-shanten.
Port scripts/motor.py to TypeScript in src/dominios/analisador-descarte/logica/ (shanten normal/chiitoitsu/kokushi, esperas, ukeire, descartes).
Spec: analisador-descarte.md → "Logic API". Add parseMao() in src/compartilhado/mahjong/notacao.ts.
Tests: 699m444577p45666s → 1-shanten, best discard 6m. 11123m456p789s55z → waits 1m 4m 5z. 1112345678999p → 9 waits.
No UI. Commit: "feat: adiciona motor de shanten e ukeire".
```

## ✅ 02 · Analisador de descarte (modal)
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/analisador-modal.
Spec: analisador-descarte.md → Goals 4, 5, 6, 7, 10 and "Layout", "CSS Guidance". Use the engine from step 01.
Build only the analyzer modal (target yaku, priority, dora read-only, discards of all players, top discards list). Not yet inside the calculator.
Commit: "feat: adiciona modal do analisador de descarte".
```

## ✅ 03 · Analisador na calculadora
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/analisador-na-calculadora.
Spec: analisador-descarte.md → Goal 8. Allowed calculator changes ONLY: header button, recommended-tile glow, status line "1-shanten · Melhor descarte".
Commit: "feat: integra analisador de descarte na calculadora".
```

## ✅ 04 · Formas de espera no Guia
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/guia-formas-de-espera.
Spec: analisador-descarte.md → Goal 9. Add "Formas de espera", Shanten and Ukeire to Guia de Bolso and Aprender lessons, with tile images.
Commit: "docs: adiciona formas de espera ao guia de bolso e aprender".
```

## ✅ 05 · Barra de navegação
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/navegacao-perfil-aprender.
Spec: navegacao.md → Goals 1, 2, 4, 5. Order: Perfil · Aprender · Calculadora · Han e Fu · Partida · Mais. Centerpiece goes to Mais. App opens on Calculadora.
If Perfil/Aprender screens don't exist, create simple placeholders. Do NOT do the swipe change here.
Commit: "feat: reorganiza navegacao inferior com perfil e aprender".
```

## ✅ 06 · Tirar swipe do MPSZ
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: fix/remove-swipe-mpsz.
Spec: navegacao.md → Goal 3. Remove only the swipe-left gesture in the calculator. MPSZ opens only by its button.
Commit: "fix: remove gesto de deslizar para mpsz na calculadora".
```

## ✅ 07 · Pedras dentro do texto
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/texto-com-pedras.
Spec: quiz.md → "Data format" and Goal 2. Create TextoComPedras ([3s] tokens → tile images) and a tile-row component for "mao" strings. Use parseMao from step 01.
Commit: "feat: renderiza pedras inline nos textos".
```

## ✅ 08 · Banco de 120 perguntas
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/quiz-banco-120.
Spec: quiz.md → Goals 1 and 3. Load public/quiz/pt-BR/quiz-riichi.json via BASE_URL, merge with existing levels (no duplicates, keep current lessons and progress), shuffle options.
Test: every question has valid "correta" and parseable "mao".
Commit: "feat: adiciona banco de 120 perguntas".
```

## ✅ 09 · Progressão do quiz
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/quiz-progressao.
Spec: quiz.md → Goal 4. Sequential unlock at ≥ 70%, "Teste Geral" per chapter (8 random questions), progress saved locally with reset.
Commit: "feat: adiciona desbloqueio por nivel e teste geral".
```

## ✅ 10 · Revisar erros + correção 门清限定
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/quiz-revisar-erros.
Spec: quiz.md → Goals 5, 6, 7. "Revisar erros" mode (reuse existing "questões para revisar"), fix 门清限定 → 門前限定 on the Riichi card, "Ver no Guia" links.
Commit: "feat: adiciona revisar erros e corrige rotulo menzen".
```

## ✅ 11 · Hub Aprender
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/aprender-hub.
Spec: gamificacao.md → Goal 1. Aprender becomes a hub (Tutorial · Quiz · Treino placeholder) using the Partida hub pattern. Remove "Iniciar Quiz" from inside lessons, add "Fazer o quiz deste capítulo" at chapter end.
Commit: "refactor: transforma aprender em hub".
```

## ✅ 12 · Perfil
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/perfil.
Spec: gamificacao.md → Goal 2 and "Storage". Name modal on first launch (skippable), profile screen in the Perfil tab, placeholder "Desafio do dia — em breve". No XP yet (show 0).
Commit: "feat: adiciona perfil do jogador".
```

## ✅ 13 · XP e ranks
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/xp-ranks.
Spec: gamificacao.md → Goal 3 and Goal 5. Idempotent XP events with optional daily caps, ranks Novice→Celestial, retroactive XP from existing progress, rank-up toast, XP line in Estatísticas. Hook quiz + tutorial + existing trainer.
Commit: "feat: adiciona xp e ranks".
```

## ✅ 14 · Conquistas e backup
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/conquistas-backup.
Spec: gamificacao.md → Goal 6 and export/import in "Storage". Badges list in Perfil, export/import progress as JSON.
Commit: "feat: adiciona conquistas e exportacao de progresso".
```

## ✅ 15 · Treino: hub + Contar shanten
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/treino-shanten.
Spec: centro-treinamento.md → Goal 1 and "Contar shanten" row of Goal 2. Treino hub with mode cards (others "em breve"), 10-question sessions, 3 difficulties, feedback card. XP per Goal 5.
Commit: "feat: adiciona treino de contar shanten".
```

## ✅ 16 · Treino: Esperas
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/treino-esperas.
Spec: centro-treinamento.md → "Esperas" row of Goal 2 and "Layout — daily puzzle". Multi-select tile keyboard (reusable), exact-set check.
Commit: "feat: adiciona treino de esperas".
```

## ✅ 17 · Treino: Pedras úteis
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/treino-ukeire.
Spec: centro-treinamento.md → "Pedras úteis (ukeire)" row of Goal 2. Reuse the keyboard from step 16, show total count.
Commit: "feat: adiciona treino de pedras uteis".
```

## ✅ 18 · Treino: Descarte
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/treino-descarte.
Spec: centro-treinamento.md → "Melhor descarte" and "Descarte iishanten" rows of Goal 2. Best / acceptable / wrong, "Analisar mão" button.
Commit: "feat: adiciona treino de descarte".
```

## ✅ 19 · Respostas das batidas
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/respostas-batidas.
Spec: centro-treinamento.md → "Puzzle format" (batida items). Create scripts/preencher-batidas.ts using the calculator engine READ-ONLY, fill "resposta" in all public/desafios/*.json, add a test that fails on null.
If the engine can't be imported without editing it, STOP and report.
Commit: "feat: preenche respostas das maos de batida".
```

## ✅ 20 · Treino: Yaku e Pontos
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/treino-yaku-pontos.
Spec: centro-treinamento.md → "Reconhecer yaku" and "Calcular pontos" rows of Goal 2. Runtime hands, calculator engine read-only.
Commit: "feat: adiciona treino de yaku e pontuacao".
```

## ✅ 21 · Desafio do dia
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/desafio-do-dia.
Spec: centro-treinamento.md → Goal 3 (except share/history), "Puzzle format", "Storage". Load only current month file, local date, 10 puzzles (Resolução + Batida) inside Perfil, timer, one official attempt, XP per Goal 5.
Test: TS engine matches every esperas/shanten/ukeire/descarte answer in all 60 files.
Commit: "feat: adiciona desafio do dia".
```

## ✅ 22 · Histórico e compartilhar
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/desafio-historico.
Spec: centro-treinamento.md → Goal 3 (share text, history, heatmap, streaks) and Goal 6.
Commit: "feat: adiciona historico e compartilhamento do desafio".
```

## ✅ 23 · Desafio Amigo
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/desafio-amigo.
Spec: centro-treinamento.md → Goal 4. Link in URL hash, validation, friendly errors.
Commit: "feat: adiciona desafio amigo por link".
```

## ✅ 24 · Simulador: jogo
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/simulador-base.
Spec: simulador.md → Goals 1, 3, 4, 5, 6, 10. Random/MPSZ hand, play loop, 🟩🟨🟥 feedback with useful tiles, toolbar.
Commit: "feat: adiciona simulador de eficiencia".
```

## ✅ 25 · Simulador: shanten, resumo e seed
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/simulador-resumo.
Spec: simulador.md → Goals 2, 7, 8, 9. Shanten question before starting (+ optional per turn), end summary, seed replay and link, XP.
Commit: "feat: adiciona pergunta de shanten e resumo no simulador".
```

## ✅ 26 · Mãos salvas
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/maos-salvas.
Spec: gamificacao.md → Goal 7 (saving + data model only). Only calculator change allowed: "Salvar mão" button in the result modal. Max 50, real/estudo, list and delete in Perfil.
Commit: "feat: adiciona maos salvas".
```

## ✅ 27 · Seu jogo
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/seu-jogo.
Spec: gamificacao.md → Goal 7 (statistics, XP, badges). "Seu jogo" in Perfil and Estatísticas, "Suas esperas", XP only for real games with 100/day cap, saved hands in export/import.
Commit: "feat: adiciona estatisticas de seu jogo e xp das partidas".
```

## ✅ 28 · Quiz com lição, barra e opções A–D
```
Follow .ai/specs/REGRAS-PROMPT.md. Pedido do usuário em 10/12/2026 (prints de outro app como inspiração).
Lição antes de cada nível (resumo, pontos-chave, mão de exemplo, Começar o quiz), barra fina de progresso na rodada, opções em cartões com letra A–D e cartão Continuar no topo do Aprender.
Commit: "feat: licao antes do nivel, barra e opcoes a-d no quiz".
```

## ✅ 29 · Melhor descarte: layout da mão e placar
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/descarte-layout. User request 17/12/2026 (screenshots of Aprender > Melhor descarte).
Scope: the discard question screen used by Melhor descarte, Descarte iishanten and the discard puzzles of Desafio do dia (RespostaDescarte / MaoTreino / SessaoTreino). Do not touch other Treino modes except the shared scoreboard.
1. Landscape phone, tablet and desktop: the 14 tiles in ONE row (today it wraps 13 + 1). Tiles grow to fill the card width, max 52px. Portrait stays 7 + 7 (max 60px).
2. The 14th tile (the draw) is separated by a gap (12px, like the Simulador) and the hand is read as 13 + draw. In portrait the draw is the last tile of row 2, still with the gap. Generated hands: pick the draw at random among the 14 and keep the 13 sorted.
3. Scoreboard of the Treino session becomes one discreet line under the header: "3 de 5 certas · 🔥 2" (streak part only when > 0). Screen reader keeps the full sentence. Applies to all Treino modes (shared component); Calcular pontos keeps its Mão/Pontos meaning in the same line format.
4. Landscape/desktop: free space goes to a side column (used by the Dica in step 31); for now just keep the hand card centered and wider, no empty half screen.
Check iPhone SE portrait, Android landscape, iPad Mini (locked reference), desktop 1360px.
Commit: "style: mao do descarte em uma linha e placar compacto no treino". Minor version.
```

---

# Gestão de mesas do clube (pedido do usuário em 21/12/2026)

Ideias do Lucas: copiar as mesas sem os ventos, sortear quem fica de fora, staff para fechar mesa no torneio e relógio estilo xadrez. Prioridade do usuário (21/12/2026): os passos 34 a 38 vêm ANTES dos passos abertos 30, 31 e 33, para sair ainda em dezembro.

> ## ⚠️ NON-REGRESSION, READ BEFORE EVERY PROMPT ⚠️
>
> - **Calculadora de Mão is closed.** Import its engine read-only. Never change its state, calculation or layout.
> - Every other module is extended by a **thin layer**: optional props, a hook in the new domain, styles in the new domain's CSS (`.ai/PATTERNS.md`, "Módulos fechados"). If a change needs to alter state, calculation or layout of an existing module, **STOP and ask Lucas**.
> - **Riichi and Chinese (MCR) share every feature.** Same screens, same components; only scoring and yaku/fan change. Never build a separate version for one mode.
> - Never wipe or rewrite saved data (`localStorage`, IndexedDB, backups). New fields are optional: missing = old behavior.
> - Locked visual references: iPad mini and iPad Pro 13 (`npm run test:ipad` screenshots must stay identical unless the prompt says otherwise). iPad 10.2" to 11" is the most common club device: every main action must stay visible in portrait.
> - Inspiration only: Riichi Book I, the Feljong manual and the club pocket guide are **never copied** (no text, art, layout, numbering or specific systems). Write everything from scratch in the app's voice.
> - The repo is public: no names or results of real people in code, tests, `.ai` or changelog (use placeholders like "Jogador A").

Every step below also: updates the `.ai` files, bumps `package.json` and adds the `changelog.md` entry in the same commit.

## ✅ 34 · Copy tables without winds

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/copiar-mesas-sem-ventos. User request 21/12/2026.

⚠️ NON-REGRESSION: the current share text (with winds) stays exactly as it is and stays the default. Riichi and MCR share this feature (the club pages are the same in both modes). Do not touch the draw logic.

Context: the club result (PaginaMesasSorteadas) shares `textoDasMesas` (listaClube.ts) with winds only. The tournament already has `textoDaRodada(..., { ventos: false })` (torneio/logica/mesas.ts) but prints one bullet per line.

Goal: a compact text to paste in WhatsApp, one table per line, no winds:
  Mesa 1: Jogador A, Jogador B, Jogador C, Jogador D
  Mesa 2: Jogador E, Jogador F, Jogador G, Jogador H

1. One pure function for both screens (e.g. `textoCompactoDasMesas` in src/compartilhado/relatorio or src/compartilhado/sorteio), receiving tables as lists of names in seat order plus labels. The club and the tournament call it; do not duplicate the format in two places. Names keep the seat order of the draw (so East is still first, without saying it).
2. Club result: the share button opens a small action sheet (HIG action sheet, 44px rows) with "Com ventos" (today's text) and "Só os nomes" (compact). Remember the last choice in localStorage (versioned key, e.g. `riichi-manager-formato-texto-mesas-v1`) and show it first. Same sheet in the tournament round share (Compartilhar > texto), replacing the bullet-per-line "sem ventos" with the compact line format.
3. Desktop / no Web Share: it copies and shows the existing "copiado" toast.
4. Strings in the 7 locales (`test:i18n`). aria-labels.
5. Tests in scripts/verificar-clube.ts and verificar-torneio.ts: compact text for 2 tables, 1 table, names with commas/accents, Sanma table in tournament (empty North seat skipped).

Commit: "feat: copia mesas sem os ventos no clube e no torneio". Minor version.
```

## ✅ 35 · Club: draw who sits out

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/clube-fica-de-fora. User request 21/12/2026 ("se tiver 13 pessoas, sortear alguém pra ficar de fora").

⚠️ NON-REGRESSION: with a multiple of 4 nothing changes (same screen, same draw, same history). The mitigated draw (src/compartilhado/sorteio) is reused, never forked. Riichi and MCR share it.

Context: today `sortearMesas` refuses when the list is not a multiple of 4 (`naoMultiplo`) and the footer only says "faltam N, sobram M".

DECIDED by Lucas (21/12/2026): whoever sits out waits and plays in the next round, guaranteed. Within the same club day, people who sat out fewer times are drawn first to sit out; whoever sat out in the previous round can never sit out again in the next one (ties random).
CONFIRM WITH LUCAS BEFORE CODING (ask once; defaults below are a proposal):
  b) "Não sortear" marks: the organizer can mark people who must play (e.g. who came from far) or volunteers who prefer to sit out (default: both exist, as a long-press/⋯ on the name line).
  c) Sitting out shows in the shared text as a last line "Fica de fora: Jogador M" (default: yes).

1. When the list has 5+ people and is not a multiple of 4, the footer shows "13 pessoas · 3 mesas · 1 fica de fora" and the Sortear button stays enabled.
2. Pure logic in centerpiece/logica (e.g. `quemFicaDeFora.ts`): picks `total % 4` people using the rules above and an injected `InteiroAleatorio`; then the remaining list goes to the existing draw unchanged.
3. The result screen shows a "Fica de fora" card under the tables (name + "Sortear de novo quem fica de fora" secondary action, only before any table starts). The re-draw of the tables keeps the same people out unless the person asks to redraw who sits out.
4. The day history stores who sat out in each round (optional field in the meeting; old data = nobody sat out), so rule (a) works across rounds of the same day. "Começar do zero" also resets it.
5. Backup: the field is optional, no schema bump.
6. Tests in verificar-clube.ts: 13, 14, 15 and 17 people; whoever sat out plays the next round; rotation across 3 rounds of 13 (nobody sits out twice before everyone sat out once); marks respected; seed determinism.

Update BUSINESS (Clube), DESIGN, ROADMAP (remove the idea). Commit: "feat: sorteia quem fica de fora no clube". Minor version.
```

## 36 · Tournament: staff to complete tables

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/torneio-staff. User request 21/12/2026 ("indicar pessoas da staff caso precise fechar").

⚠️ NON-REGRESSION: tournaments without staff behave exactly as today (formats, grids, ranking, prize, WO, export). Grids keep the rule: never permute seats inside a table. Riichi and MCR share it.

Context: the tournament is always 4 per table (8, 12, 16…). With 13 entrants or a no-show the organizer has nothing but WO.

CONFIRM WITH LUCAS BEFORE CODING (defaults are a proposal):
  a) Staff results: the staff member's game counts normally for the other 3 players (their score, uma, placement). The staff member does NOT appear in the tournament ranking, prize or podium distance (default).
  b) Ranking geral (club ranking): staff game counts like any other game for everyone, staff included (default) — or not?
  c) Staff can be swapped between rounds (default: yes, the app suggests whoever played fewer staff games).

1. Tournament config: a "Staff" list (players from the register or guests), optional, empty by default. Field optional in `Torneio` (missing = no staff).
2. When generating a round and the active entrants are not a multiple of 4, the round sheet proposes: "Faltam 3 para fechar a mesa 5: chamar staff?" with the staff names to pick (or auto-pick, rule c). Also offered in the existing WO/"Remontar" flow as an alternative to WO.
3. Staff seats are marked with a small "Staff" badge (text + icon, never color only) on the table card, the round text/image and exports.
4. Ranking, prize, podium distance and season logic skip staff ids (pure filter in torneio/logica, tested).
5. Export/import package and backup carry the field; old packages load without staff.
6. Tests in verificar-torneio.ts / verificar-wo.ts: 13 entrants + 3 staff, staff excluded from classification and prize, others' results unchanged, swap suggestion, old package import.

Update BUSINESS (Torneio), DESIGN, ARCHITECTURE. Commit: "feat: staff completa mesas no torneio". Minor version.
```

## 37 · Chess-style clock at the table

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/relogio-xadrez. User request 21/12/2026 ("cronômetro estilo xadrez").

⚠️ NON-REGRESSION: today's per-turn timer (`timerVez`, centerpiece/logica/vez.ts, `useRelogioVez`) stays the default and stays identical. The tournament round clock (RelogioLcd) is not touched. Riichi table, Centerpiece simples and the MCR Placar all get the new option through the same hook.

Context: today the table has a shot clock (each turn restarts the same countdown). A chess clock gives each player their own time reserve.

CONFIRM WITH LUCAS BEFORE CODING (defaults are a proposal):
  a) Model: "delay" clock. Each turn has N free seconds (default 5) that do not touch the reserve; after that the player's reserve (default 3:00 for the whole game, configurable 1 to 10 min) starts draining.
  b) Out of reserve: only warns (alarm + vibration + red seat), never penalizes or ends the game, same principle as the tournament "fim do tempo" rule.
  c) Reserve per game or refilled each hand (default: per game).

1. Timer config gets a segmented control "Por vez" (current) | "Xadrez". Chess shows the two fields (free seconds, reserve).
2. Pure logic in a new file (e.g. centerpiece/logica/relogioXadrez.ts), same stored-instant pattern as vez.ts/relogio.ts (never accumulate with setInterval): 3 or 4 reserves, active seat, `passarPara(cadeira)`, `pausar`, `retomar`, `restante(cadeira, agora)`. Survives closing the app.
3. Interaction (HIG: big targets, one action per tap): tapping the active player's plate passes to the next seat in turn order; for Pon/Chi/Kan, tapping any other seat's plate passes straight to that seat (calls skip players). Pause pauses everyone. Opening the score/hand modals pauses, like today.
4. Each plate shows its own reserve (mm:ss, tabular digits), the active one highlighted (outline + "Vez" text, not color only); last 30 s in the alert tone; `aria-live` only every 30 s and the last 10 s.
5. Saved with the paused game (optional field). Sanma: 3 reserves.
6. Tests: new scripts/verificar-relogio-xadrez.ts (delay does not consume reserve, reserve drains, pass to called seat, pause/resume across "app closed", Sanma) and add it to `npm test`.

Update BUSINESS, DESIGN (seat states), PATTERNS (clock pattern now in 3 places). Commit: "feat: relogio estilo xadrez na mesa". Minor version.
```

## ✅ 38 · Club: Sanma table when exactly 3 are left over (setting)

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/clube-sanma-sobra-3. Lucas approved on 21/12/2026 as an OPTION in Ajustes, off by default. Needs step 35.

⚠️ NON-REGRESSION: with the option off (default) nothing changes: leftovers sit out (step 35). Tournament stays 4 only (BUSINESS: confirmed 22/11/2026, do not change). Riichi only: in MCR the option is hidden (no 3-player rules) and the club behaves as off.

1. New switch in Ajustes, near the Sanma settings: "Clube: mesa de Sanma quando sobrarem 3" (off by default, saved with a versioned key, e.g. `riichi-manager-clube-sanma-sobra-v1`). The ? explains: only when exactly 3 people are left over; with 1 or 2 left over they sit out as usual.
2. Club draw with the switch on and `total % 4 === 3` (e.g. 7, 11, 15): the 3 extra form ONE Sanma table and nobody sits out. Any other remainder: step 35 rules, unchanged. Do not generalize to several tables of 3.
3. Who goes to the Sanma table is drawn by the shared mitigated draw (src/compartilhado/sorteio already accepts 3-seat tables), with the same day rotation idea as step 35: who already played Sanma today has the lowest chance of playing it again.
4. The Sanma table uses the Sanma rules from Ajustes (`useConfigSanma`), saved in the game at creation like today. Result screen, shared text (step 34) and telão show it as "Mesa 4 (Sanma)".
5. Pure function + tests in verificar-clube.ts: 7, 11, 15 with switch on (1 Sanma table, nobody out), 13 and 14 with switch on (sit out, no Sanma), switch off (identical to step 35), rotation across rounds, MCR ignores the switch.
Update BUSINESS (Clube), DESIGN (Ajustes), ROADMAP. Commit: "feat: mesa de sanma no clube quando sobram 3". Minor version.
```

## ✅ 44 · Clube: registrar a mesa de Sanma

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/registrar-sanma-clube. User request 24/12/2026.
If .ai/specs/PROMPTS.md has no step 44, add "## 44 · Clube: registrar a mesa de Sanma" with this prompt under "Gestão de mesas do clube", then mark it ✅ when done.

⚠️ NON-REGRESSION: every 4-player path of RegistrarFinalizada (avulsa, clube, torneio) and the whole MCR path stay exactly as they are. The Tournament stays 4 only. Sanma stays out of the Ranking geral and its statistics (current rule in filtrosRanking.ts and ranking.ts). Calculadora de Mão is closed. Saved data is never rewritten.

Context: since 8.22.0 the club draw can create one Sanma table (3 seats, `ehMesaSanma` in encontroClube.ts), but PaginaMesasSorteadas shows "O registro de Sanma ainda não existe" instead of the button. The engine is ready: `criarPartida(..., { regras })` creates a Sanma game with an empty 4th id, and `calcularResultado` already handles Sanma (`calcularResultadoSanma`). What is missing is the form and `criarPartidaManual`.

Scope: ONLY the Sanma table that comes from the club draw. Registering a loose Sanma game is out of this step.

1. `criarPartidaManual`: optional Sanma rules. With them it creates the game with `variante: 'sanma'` + `regrasSanma`, 3 real seats and '' in seat 3, points of seat 3 = 0. Without them, identical to today.
2. RegistrarFinalizada, when the club table has 3 seats:
   - Show only Leste, Sul and Oeste. `LUGARES`, the "next seat" loops (`% 4`), the table total and "completo" are hardcoded for 4: derive them from the number of seats instead of scattering `if sanma`.
   - Rules come from `useConfigSanma()` (starting points, return, uma), copied into the game on save. Table total = starting points × 3.
   - `completarQuarto` only works with 4 fields: generalize it so that with 2 filled the 3rd gets the rest. The 4-player tests must pass unchanged.
   - The rules card is read-only: "Sanma" + starting points, return and uma, and says the rules come from Ajustes. Hide the presets (Clube/EMA/WRC) and the rules icon in the footer.
   - Hide W.O. no meio da partida and "Salvar para continuar": `calcularResultadoSanma` ignores who left, and the paused game does not store the variant. Hide the bet too in this step.
3. ConfirmarRegistro: 3 lines with points, uma and oka. `mudancaNoRanking` returns [] for Sanma, so show one line: "Partidas de Sanma não contam no Ranking geral."
4. PaginaMesasSorteadas: replace the notice with the same "Registrar resultado" button and the same registered state. Remove `mesasComRegistro`: the Sanma table now counts for "encontro concluído". Delete `match.club.sanmaNoRegister` from the 7 locales.
5. Check, and fix only if broken: the registered Sanma game in the Histórico (list, detail, delete, backup and restore), the day rotation (`historicoDoDia` must count the draw as played when only the Sanma table was registered) and the achievements based on finished games.
6. New strings in the 7 locales (`test:i18n`). aria-labels, 44px, 3 seats comfortable at 320px and on iPad portrait.
7. Tests:
   - verificar-sanma.ts: manual game with default rules (105.000 total). 45.000 / 35.000 / 25.000 must give +35 / −5 / −30 (return 40.000, uma +15/0/−15, oka +15 to 1st). Also a tie for 1st and a negative score.
   - verificar-clube.ts: 7 people, both tables registered = encontro concluído; only the Sanma table registered = the draw counts in the day rotation.
   - verificar-ranking.ts: the manual Sanma game does not change the Ranking.

Update BUSINESS (Clube: remove "A mesa de Sanma não tem Registrar resultado" and write the new rule), DESIGN, ARCHITECTURE, CHECKLIST, and remove the item from ROADMAP. Bump package.json (minor) and add the changelog.md entry in the same commit.
Commit: "feat: registra o resultado da mesa de sanma no clube".
```

## ✅ 45 · Partida: pao (responsabilidade no yakuman)

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/pao. User request 24/12/2026.
If .ai/specs/PROMPTS.md has no step 45, add "## 45 · Partida: pao" with this prompt after step 44, then mark it ✅ when done.

⚠️ NON-REGRESSION: without pao, `registrarRon` and `registrarTsumo` return exactly the same result as today. Calculadora de Mão and Han e Fu are not touched: pao is chosen in the win flow of the match (ModalBatida), never in the calculators. Riichi only (Yonma and Sanma); the MCR Placar has no pao.

Rule, written in our own words (sources to list in REFERENCES.md: WRC Rules 2022, 9.1.1 and 11.2.1; Riichi Rulebook 2025 v1.1, 3.3.7):
- Whoever feeds the last visible set that completes Daisangen (3rd dragon set) or Daisuushii (4th wind set) becomes responsible for that yakuman. WRC 2022 also includes Suukantsu; other rule sets do not.
- Tsumo: the responsible player alone pays the full value of that yakuman, honba included.
- Ron on another player: the responsible player and the discarder pay half each of that yakuman. Only the discarder pays the honba.
- Ron on the responsible player: normal ron.
- Several yakuman in the hand: pao covers only the fed yakuman. The others are paid normally. Honba is paid once: on tsumo each payer pays their own share (the responsible player pays theirs), on ron the discarder pays it.
- Riichi sticks, dealer repeat, honba count and tobi follow the same path as today.

1. Pure logic in a new file, centerpiece/logica/pao.ts: from winner, discarder (ron), responsible player, total yakuman count, fed yakuman count, honba and the normal payments, return the variation per seat. `registrarRon` and `registrarTsumo` receive an optional `pao` per winner and use it. Always zero-sum before the sticks.
   Sanma: on tsumo, the responsible player pays the sum of what the 2 payers would pay for the fed yakuman, respecting `pagamentoTsumo` (tsumo-son or divisao-norte).
2. ModalBatida, confirmation step: only for a winner with `resultado.yakuman >= 1`, a row "Pao (responsável)" with "Ninguém" (default) and the other players at the table, except the winner. On ron, picking the discarder changes nothing: leave that player out of the list. If the hand has 2 or more yakuman, also ask how many were fed (default 1).
   A ? explains the rule in 2 or 3 short sentences and says that Suukantsu depends on the rules of the table.
   With double ron, each winner has their own pao.
3. The confirmation shows who pays how much before Aplicar, calculated by the same pure function used to register.
   Existing bug to fix here: `totalRecebido` always counts 3 payers on tsumo, so in Sanma the confirmation shows more than what is actually registered. Derive the number from the real variation.
4. Save it in the event as an optional `detalhe.pao` (winner, responsible player, fed yakuman). Old games simply do not have it. The hand history and the action log show "Pao: <name>". Undo works as today.
5. Statistics: the deal-in still belongs only to the discarder. Pao does not count as deal-in.
6. Glossary: add a "Pao" entry to the Guia de bolso (Riichi) in the 7 languages, text written from scratch.
7. Tests in verificar-partida.ts and verificar-sanma.ts:
   - Dealer Daisangen, tsumo, 1 honba: responsible pays 48.300, the others 0.
   - Dealer Daisangen, ron on another player, 1 honba: responsible 24.000, discarder 24.300.
   - Dealer Daisangen + Tsuuiisou, tsumo, 1 honba, 1 fed yakuman: responsible 64.100, the others 16.100 each.
   - Same hand by ron: responsible 24.000, discarder 72.300.
   - Non-dealer, tsumo, no honba: responsible pays 32.000. Non-dealer, ron: 16.000 + 16.000.
   - Responsible = discarder: same as a normal ron.
   - Riichi sticks on the table, double ron with pao on one winner, Sanma with both tsumo modes, undo restores the score.

Strings in the 7 locales, aria-labels, 44px. Update BUSINESS, DESIGN, ARCHITECTURE, CHECKLIST and REFERENCES. Bump package.json (minor) and add the changelog.md entry in the same commit.
Commit: "feat: adiciona pao na batida de yakuman".
```

## ✅ 46 · Registro final: chombo e penalidade do juiz

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/penalidades-registro. User request 24/12/2026.
If .ai/specs/PROMPTS.md has no step 46, add "## 46 · Registro final: chombo e penalidade do juiz" with this prompt after step 45, then mark it ✅ when done.

⚠️ NON-REGRESSION: with no penalty, results, ranking, exports and bets are identical to today. Late minutes (atraso), WO and W.O. no meio da partida keep their rules and values. The MCR path does not change.

Context: a chombo only exists in the hand-by-hand match (`registrarChombo`). Tournament tables and "Registrar partida finalizada" save only the final score, so the organizer cannot record a chombo or a referee penalty there.

CONFIRM WITH LUCAS BEFORE CODING (ask once; these defaults are a proposal):
  a) The penalty is subtracted from the final score after uma, never changes the placement at the table and is not given to the other players (default: yes, as the fixed chombo works today).
  b) With a bet on, the settlement uses the final score with the penalty included (default: yes, BUSINESS says the base is `final`).
  c) A referee penalty has a free value in ranking points and an optional short reason (default: yes).

1. Data: optional `penalidades` in `Partida`, a list of { cadeira, tipo: 'chombo' | 'juiz', valor, motivo? }, with `valor` in ranking points (20 = −20,0). Keep it at the top level of the game and NOT in `eventos`: old games lose the hand-by-hand details (partidaArmazenada.ts), and the penalty must survive. `calcularResultado` and `calcularResultadoSanma` add it to the existing `multa`. Missing = none.
2. Chombo value:
   - Rule with fixed chombo: use `config.chombo.valor / 1000`, multiplied by how many chombo the player made.
   - Rule with mangan or yakuman reverso: the points were already paid at the table and are inside the final score. Do not subtract again: hide the chombo counter and explain it in one line. The referee penalty stays available.
   - The tournament uses the chombo of its own `config`. Check that WRC gives 30 and EMA gives 20.
3. UI in RegistrarFinalizada (avulsa, clube and torneio, Riichi only): a closed "Penalidades" section next to the late minutes, following the AtrasoRegistro pattern. One line per player: chombo counter (0 to 9) and referee penalty (value and reason). Opens by itself when there is a value.
   The penalty belongs to the person: key it by player id, so swapping seats carries it along, as `atrasos` does. "Limpar" clears it, and it counts as "something typed".
4. Correcting a tournament table must reload the saved penalties (`penalidadesIniciais`, like `saidasIniciais`). "Salvar para continuar" stores them in an optional field of PartidaPausada; old saved games load without it.
5. Show it everywhere the result appears:
   - ConfirmarRegistro today shows `multa` only when `linha.saiu`: show it for any penalty. Do not show the same value twice for someone with W.O.
   - Histórico, tournament table card and the round text and image (`relatorioDaRodada` only marks atraso and saiu).
   - The reason is visible in the app only, never in the shared text or image.
6. Export/import of the tournament and backup carry the field; old files load without it, with no schema bump.
7. Tests:
   - verificar-partida.ts: fixed chombo ×1 and ×2, referee penalty, both together with W.O., placement unchanged, Sanma.
   - verificar-torneio.ts: the ranking drops by the penalty, correcting a table keeps it, WRC = 30 and EMA = 20, mangan reverso does not subtract twice.
   - verificar-exportacao.ts, verificar-backup.ts and verificar-partida-pausada.ts: round trip with and without the field.

Strings in the 7 locales, aria-labels, 44px. Update BUSINESS (Torneio and Registro), DESIGN, ARCHITECTURE and CHECKLIST. Bump package.json (minor) and add the changelog.md entry in the same commit.
Commit: "feat: registra chombo e penalidade no resultado final".
```

---

## 30 · Melhor descarte: confirmar e correção na mão
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/descarte-confirmar. Needs step 29.
Same scope as step 29 (Melhor descarte, Descarte iishanten, Desafio do dia discards).
1. Tap a tile: it rises 6px (like the Simulador) and a primary button "Descartar 5p" (tile name via i18n) appears under the hand, 48px, full width on phone. Tap another tile switches; tap the raised one again lowers it. Only the button answers.
2. Keyboard: arrows move between tiles, Enter/Space raises, Enter on the button answers. aria-pressed on the raised tile.
3. After answering, the correction sheet (ModalEtapa) stays as it is. When it closes, the hand shows the result in place: best tile(s) with green outline, the chosen tile with ✓ (best), ~ (aceitável, yellow) or ✕ (red), always icon + color (never color alone). "Próxima" stays at the end of the screen.
4. Nothing changes in grading, XP, half point for aceitável, or the Desafio do dia rules.
Commit: "feat: confirma descarte e mostra correcao na mao". Minor version.
```

## 31 · Melhor descarte: Dica
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/descarte-dica. Needs step 30.
Treino only (Melhor descarte and Descarte iishanten). NOT in Desafio do dia (official attempt, same for everyone).
1. "Dica" button (secondary, 44px, lightbulb icon) under the hand in portrait, in the side column in landscape/desktop.
2. 1st tap: highlights the complete blocks (groups and pairs already formed, from the analyzer engine) with a soft green background, and a one-line text "Blocos prontos ficam na mão".
3. 2nd tap: the 3 tiles whose discard is worst (higher shanten or fewest useful tiles) fade to 40% and become non-selectable. Button then reads "Sem mais dicas" (disabled).
4. A correct answer after any hint gives half the XP (round down) and counts as a hit; aceitável after a hint gives a quarter. Streak rules unchanged. Correction sheet shows "Com dica".
5. Strings in pt-BR.json, aria-label on the button, text never depends on color only.
Update BUSINESS (XP rule) and DESIGN.
Commit: "feat: adiciona dica no treino de descarte". Minor version.
```

## ✅ 32 · Guia de bolso no Aprender
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/guia-no-aprender.
In the PaginaAprender hub add a "Guia de bolso" card (same ptd-card-inicio size), right after Tutorial and Quiz, open-book or hat icon (the same one of BotaoYakus).
It opens the SAME modal the Calculadora opens (ModalYakus): in Riichi the Riichi guide, in the Chinese mode ConteudoGuiaMcr. No new screen, no copy of the guide, no change in the Calculadora.
aria-label, 44px, label in pt-BR.json. Update DESIGN (hub order) and ARCHITECTURE.
Commit: "feat: abre o guia de bolso pelo aprender". Minor version.
```

## 33 · Já sei jogar (nivelamento)
```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/ja-sei-jogar. User request 17/12/2026: people who already know the rules can skip the Tutorial without a "zeroed" profile.
1. In the Aprender hub, while the Riichi Tutorial is not complete, a secondary card "Já sei jogar" under the Tutorial card. Riichi only (Chinese mode: hidden).
2. Placement test: 12 questions drawn from public/quiz/pt-BR/quiz-riichi.json, mixing chapters (Yaku, shanten, waits, scoring), same quiz UI (A–D options, progress bar). No lesson before.
3. Pass with 80% (10 of 12). Passing: marks every Riichi Tutorial module as read and unlocks ALL Quiz levels (no stars, levels not counted as passed in Continuar). It gives NO XP and NO Tutorial achievements (it must not become a rank shortcut). Show "Tudo liberado" with what was unlocked.
4. Failing: show the score and the topics missed with links to the Tutorial/Guia; the test can be retaken after 24h (local date/time stored).
5. Persist in the progress file (export/import keeps it), migrate with backup, never wipe existing progress.
Update BUSINESS (placement rules), DESIGN, ARCHITECTURE, CHECKLIST.
Commit: "feat: adiciona teste ja sei jogar no aprender". Minor version.
```

---

# Sugestões do Claude (21/12/2026), aguardando aprovação

Passos com ⏸ são sugestões que o Lucas ainda não aprovou: pule todos eles. Quando ele aprovar um, ele tira o ⏸ do título e preenche a data.


## ⏸ 39 · "Telão" mode for club nights and tournaments

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/modo-telao. Claude suggestion approved by Lucas on <date>.

⚠️ NON-REGRESSION: read-only view; nothing in the club or tournament flow changes. Riichi and MCR share it.

Goal: a full-screen view for a TV, projector or a tablet on a stand, so players find their table without asking.
1. Entry: "Mostrar no telão" in the ⋯ menu of the club result and of the tournament round.
2. Layout (HIG: large type, high contrast, no interaction needed): title + round, tables in a grid (auto 2 to 4 columns by width), names in seat order at ≥ 28px on a 1080p screen; tournament shows the round clock (reuse RelogioLcd "tela cheia" variant) and who sits out / staff when steps 35/36 exist.
3. Uses the existing full-screen and keep-awake adapters (telaCheia.ts, telaAcesa.ts). Exit with X, Esc or swipe down. Respects reduced motion.
4. Updates live when the round changes in the same device.
Update DESIGN. Commit: "feat: modo telao para mesas do clube e do torneio". Minor version.
```

## ⏸ 40 · HIG polish: Undo instead of confirm for reversible actions

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: feat/desfazer. Claude suggestion approved by Lucas on <date>.

⚠️ NON-REGRESSION: destructive actions that cannot be rebuilt (delete tournament, wipe progress, import over data) KEEP their confirmation. Only list edits that are trivially reversible change.

Apple HIG: prefer undo over confirmation for actions people take often.
1. Inventory (report the list to Lucas before coding): removing a name from the club list, removing a player from a table seat, clearing a seat's points, removing a staff member, etc.
2. For the approved ones: act immediately and show a toast "Removido · Desfazer" for 5 s (above the bottom bar, as PATTERNS "Aviso passageiro"), keyboard reachable, announced to screen readers.
3. One shared hook/component in src/compartilhado/interface (no copy per screen).
Update DESIGN, PATTERNS. Commit: "feat: desfazer em vez de confirmar nas listas". Minor version.
```

## ⏸ 41 · HIG polish: text size and contrast audit

> Note (8.33.0, `feat/melhoria-ux`): the three contrast pairs that failed (+5 min, Tenpai, hand label) are fixed there, and `scripts/verificar-tema.ts` checks the palettes. The 200% text audit stays in this step: that branch covers up to 150% (Ajustes › Acessibilidade › Tamanho do texto).

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: fix/tamanho-texto-contraste. Claude suggestion approved by Lucas on <date>.

⚠️ NON-REGRESSION: locked screenshots (iPad mini, Pro 13) may only change where a contrast/size bug is fixed; list every changed screenshot in the reply.

1. Browser text zoom at 200% (and Android "large font"): Torneio mesas, Clube lista/resultado, Ranking, Registrar finalizada and Perfil must not cut or overlap text; fix with rem/clamp, never with fixed px heights.
2. Contrast: every text/background pair from the tokens in the 3 themes (claro, escuro, azul) reaches WCAG AA (4.5:1 text, 3:1 large text and icons). Add a check to scripts/verificar-tema.ts that computes the ratios from tokens.css/tema-*.css.
3. Numbers that change (clocks, points, RC values) use tabular figures (`font-variant-numeric: tabular-nums`) so they don't jump.
Update DESIGN (Acessibilidade). Commit: "fix: tamanho de texto e contraste nos temas". Patch version.
```

## ⏸ 42 · Code quality: one test runner + CI on pull requests

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: chore/testes-e-ci. Claude suggestion approved by Lucas on <date>.

⚠️ NON-REGRESSION: no test is removed, skipped or weakened. Deploy (gh-pages) is NOT touched: the CI never pushes and never deploys (GitHub Pages had conflicts with automatic workflows before).

1. `npm test` today chains ~45 scripts with `&&` and stops at the first failure. Replace with scripts/rodar-testes.ts that reads the `test:*` scripts from package.json, runs all of them, prints a summary (passed / failed with names and time) and exits 1 if any failed. Keep each `test:*` script runnable alone.
2. Add .github/workflows/verificar.yml: on pull_request to main, Node LTS, `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. No secrets, no deploy, no write permissions (`permissions: contents: read`).
3. Document in ARCHITECTURE and CHECKLIST.
Commit: "chore: roda todos os testes com resumo e verifica PRs no CI". Patch version.
```

## ⏸ 43 · Docs: split the big `.ai` files by domain

```
Follow .ai/specs/REGRAS-PROMPT.md. Branch: docs/ai-por-dominio. Claude suggestion approved by Lucas on <date>.

⚠️ NON-REGRESSION: docs only, zero code change. No rule is dropped: every line of the old files must exist in the new ones (verify with a script that compares the sets of lines).

Why: BUSINESS.md (~105 KB) and DESIGN.md (~83 KB) are read at the start of every small prompt and eat a large part of the context.
1. Keep BUSINESS.md and DESIGN.md as short indexes (principles + one line per domain file).
2. Move sections to .ai/business/<dominio>.md and .ai/design/<dominio>.md (calculadoras, mesa-e-partida, clube, torneio, ranking-e-estatisticas, apostas, aprender-quiz-treino, perfil-e-gamificacao, mcr, compartilhar).
3. ARCHITECTURE: drop the long version history line (changelog.md is the source); keep only "current version comes from package.json".
4. Update CLAUDE.md and REGRAS-PROMPT.md: read the index + only the domain files the prompt names.
Commit: "docs: divide os arquivos .ai por dominio". Patch version.
```
