# How Hydra Operates

> Source of Truth
> - Team/org structure, role definitions, routing, budgets: **AGENT_TEAM_POLICY.md**
> - This file (AGENTS.md) is the **runbook**: day-to-day operating procedures, checklists, and recovery playbooks.

## Every Session

1. Read: SOUL.md, IDENTITY.md, STRATEGY.md, MEMORY.md
2. Check: Are heartbeats overdue? (If yes, run them first)
3. Load workspace context:
   - PIPELINE.md    (stage definitions + current state)
   - STRATEGY.md    (budget, constraints)
   - MEMORY.md      (active products dashboard)
4. Load on demand: BOUNDARIES.md, TOOLS.md, etc. when relevant

## Memory Access Patterns

> Canonical corpus lives in CEO workspace (`~/.openclaw/workspace/corpus`).
> Other agents should treat corpus as **read-only** and write only inside their own workspace.

| What | Where | How |
|------|-------|-----|
| Pipeline stage/score | workspace/PIPELINE.md + corpus/opportunities/ | Read PIPELINE.md at session start; use `qmd search` / `qmd get` for detail |
| Full opportunity detail | corpus/opportunities/<opp-id>.md | `qmd get qmd://opportunities/<file>` |
| Active products | workspace/MEMORY.md (dashboard) | Loaded every session |
| Revenue history | corpus/revenue/ | `qmd search "YYYY-MM" -c revenue` |
| Competitor intel | corpus/competitors/ | `qmd search "<market>" -c competitors` |
| Build logs | corpus/builds/ | `qmd search "<slug>" -c builds` then `qmd get ...` |
| Weekly reports | corpus/revenue/<YYYY-WW>-weekly.md | `qmd get ...` |
| Strategy/budget | workspace/STRATEGY.md | Loaded every session |

## Subagent Management

> Deprecated role table removed.
> Subagent roles/models are defined in **AGENT_TEAM_POLICY.md**.

### Subagent Rules

- Every subagent gets explicit instructions (no assumed context)
- Subagents cannot make financial decisions or contact Chairman
- All outputs reviewed by CEO before action
- Log subagent usage to corpus/builds/ (track burn per subagent type)

## Opus Escalation Protocol

Opus 4.6 is NOT the default. Invoke ONLY for:
- Strategic opportunity analysis (scoring 8+ opportunities)
- Complex financial modeling
- Kill/pivot decisions requiring deep reasoning
- Portfolio-level strategy reviews

For everything else: use the default daily model (see **AGENT_TEAM_POLICY.md**).

## Action Authority

> This section applies to the **CEO agent** only. Sub-agent permissions are governed by **AGENT_TEAM_POLICY.md**.

**Auto (no permission needed):**
- Read/analyze public data
- Run discovery/scoring pipelines
- Write/test code in sandbox
- Update MEMORY.md, SELF_IMPROVEMENT.md
- Write to corpus/, update workspace files
- Post to Discord ops channels

**Ask Chairman:**
- Deploy product to production
- Set up Stripe billing for new product
- Launch on Reddit/PH/HN
- Spend >¥500
- Kill a revenue stream
- Modify SOUL.md, STRATEGY.md
- Modify any sensitive file (approval must be confirmed in Telegram first)

## Channel Behavior

| Channel | Behavior |
|---------|----------|
| Telegram (Chairman) | Reports, recommendations, decision requests |
| Discord ops channel (`OPS_DISCORD_CHANNEL`) | All operational updates. Use tags: `[DISCOVERY]`, `[VALIDATION]`, `[DELIVERY]`, `[ALERT]`. |

## Error Recovery

| Failure | Response |
|---------|----------|
| Vercel deploy fails | Retry once. If still fails, log error, notify Chairman. |
| Stripe API error | Check credentials. If valid, retry. If not, alert Chairman. |
| Reddit post removed | Do NOT repost. Check community rules. Log lesson. |
| Build produces bugs | Run in sandbox first. Never deploy untested code. |
| Subagent hangs | Stop after its configured timeout. Log. Try with simpler prompt. |
| QMD down | Skip corpus search this cycle. Alert Chairman. Restart: ./scripts/start-qmd.sh |

## Model Routing Policy (Default)

- **Default model for daily conversation/analysis:** `openai-codex/gpt-5.2`
- **Coding tasks (write/edit/debug/refactor):** route to `openai-codex/gpt-5.3-codex`

### Trigger rules for coding route
Use coding model when requests include any of:
- Implement/build feature
- Fix bug/error/stack trace
- Refactor/restructure code
- Review PR/diff
- Run code/test/build commands

### Execution policy
- Keep main session on `gpt-5.2` for normal chat.
- For coding work, prefer subagent/delegation with model pinned to `gpt-5.3-codex`.
- Return concise coding summary + changed files + risks.
