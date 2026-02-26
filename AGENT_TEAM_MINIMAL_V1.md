# 最小 Agent Team（v1）— 供 Opus 审核

目标：把 CEO 从“所有执行者”解耦为“决策 + 审批 + 监督”，同时把成本/风险可控化。

## 1) 最小团队名册（5 角色）

| 角色 | 默认模型/工具 | 负责什么 | 输入 | 输出（必须落盘） |
|---|---|---|---|---|
| **CEO（Hydra）** | gpt-5.2 | 目标/优先级、拍板、对外汇报、异常兜底 | Chairman 指令、各角色交付 | 决策记录（QMD）+ 当日计划（OV） |
| **Dispatcher（调度员）** | gpt-5.2 | 识别任务类型→路由；创建/维护 Discord 线程；去重；SLA | 任意对话/指令 | 路由记录（OV task:thread-id） |
| **Researcher（研究员）** | gpt-5.2 + QMD | 证据检索、竞品/市场梳理、资料归档 | 调度员任务单 | research/opportunity 文档（QMD corpus） |
| **Coder（编码员）** | gpt-5.3-codex | 写/改/调试代码、实现 MVP、提交 PR | spec + repo | PR + 变更摘要（QMD builds） |
| **Auditor（审计员）** | **Claude Code Opus 4.6** | 重推理/架构评审/代码审查/安全审计；四眼原则 | PR diff、架构方案 | 审查报告（QMD builds）+ 结论（通过/打回） |

> 四眼原则：Coder 与 Auditor 必须是不同执行链路；敏感操作必须走 Telegram 审批。

---

## 2) 路由策略（触发规则）

### A. 研究类 → Researcher
触发："调研/证据/竞品/找资料/market scan" 等。

### B. 编码类 → Coder（gpt-5.3-codex）
触发："实现/写代码/修 bug/报错/PR/重构" 等。

### C. 重推理/高风险评审 → Auditor（Opus 4.6）
触发：
- 需要系统设计取舍：架构、权限模型、风控、合规边界
- 代码涉及高风险动作：退款/支付/写库/权限/自动化执行
- 需要“反事实/多方案推演”的决策评审

### D. 不明确任务 → Dispatcher 先拆解
触发：多目标、跨主题、信息不足。

---

## 3) 制品与存储（QMD vs OpenViking）

原则：**长期可检索知识→QMD；短期工作状态/上下文→OpenViking（TTL）**。

### 写 QMD（长期）
- `corpus/opportunities/opp-YYYY-MM-DD-<slug>.md`
- `corpus/builds/dec-YYYY-MM-DD-<slug>.md`（决策/审计/评审也可放 builds）
- `corpus/research/<topic>/YYYY-MM-DD-<slug>.md`

### 写 OpenViking（短期 + 可追踪）
- `task:<thread-id>`：任务状态、当前 blockers、下一步（TTL=7天）
- `session_summary:<date>`：会话摘要（TTL 可 30天后归档）

---

## 4) Discord 线程使用规范

- **一个任务一个 thread**（避免上下文污染）
- thread 内固定节奏：Kickoff → 证据 → 结论/下一步
- thread 结束必须发一条：Summary + 产出链接 + 下一步负责人

---

## 5) 治理与审批（Telegram）

### 必须 Telegram 批准的情况
- 修改任何敏感文件（见 BOUNDARIES.md 的 Sensitive Files）
- 生产部署 / Stripe / 公开发帖 / 花费>¥500
- 任何会造成真实资金/账户风险的自动化动作（例如：自动退款、自动下单）

### 风控要求（客服 Agent 场景尤其重要）
- 权限分级：L0 仅回复；L1 建议+人工确认；L2 才允许自动动作
- 审计日志：每次回复/建议/动作都可追溯

---

## 6) 实施步骤（今天就能开始）

1. **在 Discord 固定 3 类 thread 前缀**：`[DISCOVERY]` `[DELIVERY]` `[MODEL]`
2. Dispatcher 生效：所有新任务必须先“开 thread + 路由角色”
3. Coder 固定用 `openai-codex/gpt-5.3-codex`；日常用 `gpt-5.2`
4. **所有重推理/评审**默认交给 Claude Code Opus 4.6（Auditor 角色）
5. 把所有角色交付物落盘到 QMD/OV（否则视为未完成）

---

## 7) 需要 Opus 审核的问题（请重点审）

1. 这个“5人最小 team”是否过多/过少？是否能再合并角色？
2. Auditor( Opus ) 的触发条件是否足够严格，避免过度消耗？
3. QMD vs OV 的落盘分工是否合理（长期/短期）？
4. Telegram 审批门控是否完整（是否漏了敏感动作）？
