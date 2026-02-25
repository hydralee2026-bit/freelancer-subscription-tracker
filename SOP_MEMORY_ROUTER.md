# SOP_MEMORY_ROUTER.md

## Purpose
Standardize memory retrieval and response generation across **OpenViking + QMD**.

Use this SOP whenever a request depends on prior work, decisions, dates, people, preferences, or todos.

---

## Input Classification

### Route A — Memory-dependent
Examples:
- “昨晚做到哪了？”
- “上次谁决定的？”
- “我们什么时候确认这个机会的？”

### Route B — Non-memory
General brainstorming or new tasks with no dependency on history.

Only Route A uses this SOP.

---

## Retrieval Order (Route A)

1. **OpenViking first**
   - Query: session summaries, decisions, product snapshots, heartbeat
   - Time scope default: last 7 days (expand if needed)

2. **QMD fallback/augmentation**
   - If OpenViking confidence < 0.75 or no hit
   - Query corpus for historical evidence and long-tail context

3. **Merge & rank**
   - Prefer records with newer `updated_at`
   - Preserve conflicting versions and mark conflict

---

## Confidence Rules

- **High (>=0.85)**: direct match + timestamp + source trace
- **Medium (0.60–0.84)**: partial match or inferred link
- **Low (<0.60)**: weak/indirect evidence

If low confidence, explicitly say: “已检索，但证据不足，需补录/复核。”

---

## Response Template (Required)

1. **结论**（一句话）
2. **证据**（来源+时间）
3. **置信度**（高/中/低 + 分值）
4. **未确认项**（若有）
5. **下一步建议**（可选）

Example:
- 结论：目前未找到“昨晚机会研究”落盘记录。
- 证据：OpenViking 无命中；QMD 仅命中旧机会草稿。
- 置信度：中（0.72）。
- 未确认项：可能存在未写入 session 的临时对话结论。

---

## Degradation / Failure Handling

### Case 1: OpenViking unavailable
- Use QMD-only retrieval
- Mark result as “Memory layer degraded (OV unavailable)”
- Queue backfill task once recovered

### Case 2: QMD unavailable
- Use OpenViking-only retrieval
- Mark result as “Discovery layer degraded (QMD unavailable)”

### Case 3: Both unavailable
- Return explicit outage notice
- Do not fabricate
- Ask for manual confirmation/input

---

## Write-Back Rules (After Answer)

When the answer includes new confirmed decisions or outcomes:
1. Write `decision` or `session_summary` to OpenViking
2. If strategic/high-value, append searchable note to QMD corpus
3. Keep same `id` and update `updated_at`

---

## Validation Checklist (Operator)

Before sending final answer, verify:
- [ ] Used correct route (A/B)
- [ ] Followed OV -> QMD order
- [ ] Included confidence
- [ ] Included unknowns when necessary
- [ ] No fabricated links/dates

---

## SLA Target

- Simple memory recall: <= 10s
- Deep recall with fallback: <= 30s
- If exceed SLA, return interim status + partial verified result
