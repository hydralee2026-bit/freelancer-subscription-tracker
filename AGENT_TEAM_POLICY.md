# AGENT_TEAM_POLICY.md (v1)

## Scope
Operational policy for the minimal Hydra agent team.

## Team Topology (Minimal)
- CEO (orchestrator): prioritization, approval, final decisions, user reporting
- Scout: market signal discovery + opportunity card drafting
- Validator: WTP/competition validation + verdict recommendation
- Builder: implementation and delivery execution

## Workspace Strategy
- Shared read-only baseline: `SOUL.md`, `STRATEGY.md`, `PIPELINE.md`, `corpus/*`
- Role write zones:
  - `work/agents/scout/`
  - `work/agents/validator/`
  - `work/agents/builder/`
- Promotion rights to canonical files (`PIPELINE.md`, `MEMORY.md`, `corpus/opportunities/*`) are CEO-gated.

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

## Weekly Review Loop
Weekly board review must include:
- spend by role/model
- throughput (tasks completed)
- quality (validation pass rate, rework rate)
- decisions: keep/tune/remove agent role
