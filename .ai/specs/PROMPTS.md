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

## 03 · Analisador na calculadora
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

## 23 · Desafio Amigo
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
