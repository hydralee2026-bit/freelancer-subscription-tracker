# MODEL_ROUTING_OPUS46.md

## Goal
Route heavy-reasoning tasks to Claude Code (Opus 4.6), while keeping daily chat on `openai-codex/gpt-5.2`.

## Current baseline
- Default conversation model: `openai-codex/gpt-5.2`
- Coding tasks: `openai-codex/gpt-5.3-codex`

---

## Recommended routing policy

### Route to Opus 4.6 when task matches any of:
1. Portfolio-level strategy review (multiple opportunities comparison)
2. Kill / pivot decisions
3. Complex financial modeling
4. High-uncertainty tradeoff analysis with irreversible impact

### Keep on normal route when:
- Routine Q&A
- Lightweight analysis
- Execution-oriented coding/debugging

---

## Execution pattern (practical)

### Pattern A (manual, stable, recommended first)
- In thread, operator writes: `@Hydra [OPUS] <task>`
- Hydra delegates this task to Claude Code Opus 4.6 (external CLI run)
- Hydra returns concise board summary + risks + assumptions

### Pattern B (semi-auto after validation)
- Add keyword trigger list for auto-delegation:
  - `战略复盘`, `kill/pivot`, `财务模型`, `董事会决策`
- If triggered, Hydra asks one-line confirmation:
  - “检测到重推理任务，是否切到 Opus 4.6 执行？”
- On yes -> delegate to Opus

---

## Safety / control
1. Opus output is advisory, not auto-action.
2. Any production change, budget decision, or launch still requires Chairman approval policy.
3. Every Opus run must log:
   - task intent
   - assumptions
   - output confidence
   - decision taken

---

## Rollout plan (updated by Chairman decision)

### Phase 1
- **Paused for now** (no Opus runtime invocation in production workflow)
- Keep existing routing only:
  - Daily chat: `openai-codex/gpt-5.2`
  - Coding: `openai-codex/gpt-5.3-codex`

### Phase 2 (retained as future option)
- Semi-auto suggestion + explicit confirmation before Opus delegation

### Phase 3 (retained as future option)
- Controlled automation with budget/quality guardrails and fallback routing

---

## Acceptance criteria
- >= 80% heavy-reasoning tasks routed correctly
- < 10% false-positive auto-suggestions
- Every Opus run has auditable log and explicit assumptions
