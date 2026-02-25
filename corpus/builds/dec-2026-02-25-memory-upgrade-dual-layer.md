# Decision: 启动 QMD + OpenViking 双层记忆升级

- id: dec-2026-02-25-memory-upgrade-dual-layer
- type: decision
- date: 2026-02-25
- status: active
- owner: Kevin
- confidence: 0.90
- tags: [decision, memory, qmd, openviking]

## Decision
采用“双层记忆架构”：
- QMD 负责语料检索与机会发现
- OpenViking 负责会话记忆、决策沉淀与分层加载

## Why
- 保留现有 QMD 能力，避免替换成本
- 增加会话/决策记忆的结构化与可追溯性

## Scope
- 已落盘：MEMORY_INTEGRATION_PLAN.md
- 已落盘：SCHEMA_UNIFIED.json
- 已落盘：SOP_MEMORY_ROUTER.md

## Constraints
OpenViking 需要后续补齐模型环境变量后再完成双写联调。
