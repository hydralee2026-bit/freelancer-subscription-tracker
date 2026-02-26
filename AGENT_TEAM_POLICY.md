# AGENT_TEAM_POLICY.md (v1)

## Scope
Operational policy for the minimal Hydra agent team.

## Team Topology (Minimal)
- CEO (orchestrator): prioritization, approval, final decisions, user reporting
- Scout: market signal discovery + opportunity card drafting
- Validator: WTP/competition validation + verdict recommendation
- Builder: implementation and delivery execution

## Workspace Strategy
- **Isolated workspaces per agent** (recommended OpenClaw best practice):
  - CEO: `~/.openclaw/workspace`
  - Scout: `~/.openclaw/workspace-scout`
  - Validator: `~/.openclaw/workspace-validator`
  - Builder: `~/.openclaw/workspace-builder`

- **Shared read-only baseline (canonical)** lives in CEO workspace:
  - `SOUL.md`, `STRATEGY.md`, `PIPELINE.md`, `corpus/*`

- **Write policy**:
  - Scout/Validator/Builder may write **only inside their own workspace**.
  - Canonical promotions to `PIPELINE.md`, `MEMORY.md`, `corpus/opportunities/*` are **CEO-gated**.

Note: Path-level enforcement is not enabled yet; we rely on workspace isolation + CEO promotion gate.

## Communication Strategy
- Hub-and-spoke only (no direct subagent-to-subagent chat by default)
- All handoffs flow through CEO
- Required handoff fields:
  1. task_id
  2. inputs
  3. expected output format
  4. DoD (definition of done)
  5. risks/unknowns
  6. deadline

## SLA / Timeout
- Scout: 15 minutes
- Validator: 30 minutes
- Builder: 60 minutes
- Timeout response must include partial result + blocker summary.

## Model Routing
- Default daily conversation/analysis: `openai-codex/gpt-5.2`
- Coding tasks: `openai-codex/gpt-5.3-codex`
- Opus 4.6 escalation only for:
  - strategic opportunity analysis (>=8 score candidates)
  - complex financial modeling
  - kill/pivot decisions with high uncertainty
  - portfolio-level strategy reviews

## Token Budget Policy (Monthly)
- Hard cap: **¥3,000 / month**
- Note: technical budget enforcement is **not enabled yet** (policy-only for now).

### Allocation
- Discovery (Scout): ¥900 (30%)
- Validation (Validator): ¥1,050 (35%)
- Build (Builder): ¥900 (30%)
- CEO orchestration/reporting: ¥150 (5%)

### Opus 4.6 Pool
- Dedicated cap: **¥600 / month** (within the ¥3,000 total)
- Not allowed for routine chat/coding tasks.

### Auto-Brake Rules
- At 80% spend (¥2,400):
  - reduce concurrency
  - downgrade non-critical tasks to cheaper models
- At 95% spend (¥2,850):
  - run P0 tasks only
  - freeze exploratory tasks

## Conflict Resolution
- If Scout vs Validator conflict:
  1. prioritize evidence quality (dated links + explicit WTP)
  2. CEO adjudicates final verdict
  3. preserve both versions with confidence notes

## Security / Approval Guardrails
Subagents cannot directly:
- deploy to production
- set up billing/payment flows
- spend > ¥500 equivalent
- modify `SOUL.md` or `STRATEGY.md`
- broadcast external launch messages

## OpenClaw Official Best-Practice Alignment (v2 update)

### A) Isolation model (official)
- One agent = isolated workspace + isolated `agentDir` + isolated sessions.
- Do **not** reuse `agentDir` across agents (avoid auth/session collision).
- Auth is per-agent at `~/.openclaw/agents/<agentId>/agent/auth-profiles.json`.

### B) Routing model
- Use deterministic `bindings` with “most-specific wins”.
- Keep a single default agent fallback (`main`/`ceo`) for unmatched traffic.

### C) Subagent operating mode
- Default to one-shot subagent runs (`sessions_spawn` + `mode:"run"`) for bounded tasks.
- Enable persistent thread-bound sessions only when needed (Discord):
  - `channels.discord.threadBindings.enabled=true`
  - `channels.discord.threadBindings.spawnSubagentSessions=true`
  - set reasonable `ttlHours`

### D) Fan-out safety controls
- Keep `maxSpawnDepth=1` by default (no nested fan-out).
- If orchestration is required, raise to `maxSpawnDepth=2` and keep:
  - `maxChildrenPerAgent<=5`
  - `maxConcurrent<=8`
  - explicit `runTimeoutSeconds` (no infinite runs)

### E) Tool/sandbox least privilege
- Apply tool restrictions in official precedence order:
  profile -> global allow/deny -> provider -> agent -> sandbox -> subagent policy.
- High-risk/public agents run sandboxed with restricted tools.

### F) Session visibility and privacy
- Use conservative session visibility in shared environments to prevent cross-session browsing.
- Keep subagent completion push-based; avoid status polling loops unless intervention is needed.

## Weekly Review Loop
Weekly board review must include:
- spend by role/model
- throughput (tasks completed)
- quality (validation pass rate, rework rate)
- decisions: keep/tune/remove agent role
