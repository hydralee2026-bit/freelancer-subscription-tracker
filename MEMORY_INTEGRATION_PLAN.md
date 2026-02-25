# MEMORY_INTEGRATION_PLAN.md

## Objective
Build a dual-layer memory system that combines:
- **QMD** for broad corpus discovery/retrieval and dedup checks
- **OpenViking** for agent runtime memory, structured session summaries, and tiered context loading

This plan is additive: OpenViking **does not replace** QMD.

---

## 1) Architecture & Responsibility Split

### QMD (Discovery Layer)
Use for:
- Opportunity discovery across corpus and external-ingested docs
- Historical retrieval over large document sets
- Similarity/dedup checks before creating new opportunities

Primary directories (existing convention):
- `corpus/discovery/`
- `corpus/opportunities/`
- `corpus/builds/`
- `corpus/revenue/`
- `corpus/competitors/`

### OpenViking (Memory Layer)
Use for:
- Decisions and outcomes
- Session summaries and task context
- Heartbeat structured snapshots
- L0/L1/L2 tiered memory loading

Proposed memory layout:
- `memory/identity/`
- `memory/ops/heartbeat/{daily,weekly,monthly}/`
- `memory/opportunities/{inbox,scored,archived}/`
- `memory/decisions/YYYY/MM/`
- `memory/products/<slug>/{overview.md,experiments/,metrics/}`
- `memory/session_summaries/YYYY/MM/`

---

## 2) Unified Metadata Contract

Both systems should store/share this minimal schema for cross-system consistency:

- `id` (stable unique id)
- `type` (decision/opportunity/session_summary/product_snapshot/heartbeat)
- `title`
- `date` (ISO date)
- `source_urls[]`
- `tags[]`
- `confidence` (0.0~1.0)
- `owner`
- `status`
- `created_at` (ISO datetime)
- `updated_at` (ISO datetime)

Rules:
1. Same object id must be preserved across QMD and OpenViking writes.
2. `updated_at` determines latest version on conflict.
3. Keep previous versions for audit (`previous_version_id` optional).

---

## 3) Retrieval & Write Routing

### A) Opportunity Mining Flow
1. Query QMD (last 90 days + topic constraints)
2. Run QMD dedup check (semantic + lexical)
3. Score candidates (urgency/WTP/competition_inverse/build_speed)
4. Write full opportunity report to QMD corpus
5. Write opportunity summary to OpenViking memory

Validation gate (before “Build” verdict):
- >= 30 recent signals (last 90 days)
- >= 10 high-intensity pain signals
- >= 8 explicit willingness-to-pay signals
- customer interviews/pilot confirmations >= 4/10

### B) Decision Recall Flow
1. Query OpenViking first (session_summary + decisions)
2. If insufficient confidence, query QMD for additional evidence
3. Answer format: conclusion -> evidence -> confidence -> unknowns

### C) Heartbeat Flow
1. Generate daily/weekly/monthly metrics snapshot
2. Write structured heartbeat to OpenViking
3. Append key conclusions to QMD weekly/monthly reports for longitudinal search

---

## 4) Tiered Context Loading (OpenViking)

- **L0 (always load):** identity, strategy constraints, current mission
- **L1 (task scoped):** current product status, recent 7-day decisions, latest opportunities
- **L2 (on-demand):** historical archives and deep context

Expected effect:
- lower context token burn
- higher relevance precision
- better explainability of retrieval path

---

## 5) Rollout Plan (5 Days)

### Day 1
- finalize unified schema
- create OpenViking memory directories
- complete one dual-write smoke test (1 decision object)

### Day 2
- integrate opportunity mining pipeline (QMD retrieval -> scoring -> dual-write)

### Day 3
- add session-summary auto-ingestion to OpenViking

### Day 4
- implement retrieval router (OpenViking-first, QMD-fallback)

### Day 5
- validation replay (10 historical questions)
- score accuracy and consistency

---

## 6) Acceptance Criteria

- decision recall accuracy >= 85% on replay set
- opportunity dedup false-positive rate < 10%
- dual-write id consistency >= 98%
- graceful degradation verified (one layer down, system still responds)

---

## 7) Failure Handling

- **QMD unavailable:** use OpenViking for recent memory; mark discovery degraded
- **OpenViking unavailable:** use QMD + temporary summaries; backfill later
- **Write conflict:** latest `updated_at` wins; preserve previous version

---

## 8) Governance

- No fabricated links/dates
- Separate facts from assumptions in all decision/opportunity records
- Include confidence and unknowns in board-facing summaries
- Weekly quality review: stale entries, duplicates, low-confidence records
