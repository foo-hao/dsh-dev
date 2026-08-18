# DSH 扩展点地图（个人速查）

> 维护说明：本文是官方文档的个人索引，不做复述。事实以官方文档为准（见依据列）。
> 依据：官方 architecture.md「Where new behavior goes」、capability-seams.md、extension cookbook、packages/client/AGENTS.md。

## 想做什么 → 挂哪里

| 目标 | 机制（官方原文） | 依据 |
| --- | --- | --- |
| 新增模型提供方 | 注册适配器到 ctx.llm | architecture.md |
| 新增模型可见能力/工具 | 注册到 ctx.tools，schema 自动进 prompt 组装 | architecture.md |
| 单会话不同能力集 | agent preset 组合（服务行需 isolate realm） | architecture.md |
| 新增 shell 执行 | 注册 ctx.shell 后端；本地实现经 ctx.subprocess 派生 | architecture.md |
| 持久终端 | 注册 ctx.terminals 后端 + dsh-tool-terminal | architecture.md |
| 人类命令（无模型回合即派发） | 注册到 ctx.commands | architecture.md |
| 后台工作 | 注册到 ctx.jobs；job_* 工具收集/停止 | architecture.md |
| 文件系统访问/策略 | 注册 ctx.fs 提供方或监听 fs/* 事件 | architecture.md |
| 进程沙箱 | 用 ctx.sandbox 后端，消费者 spawn 前包 argv | architecture.md |
| 拦截请求/工具/回合 | agent/* 或 tools/* 事件；agent/turn-stopping 停回合 | architecture.md |
| 注入模型可见上下文 | agent.inject()，进下一个 admitted 请求 | architecture.md |
| UI/编辑器集成 | 驱动 ctx.agents，从 session/event 渲染 | architecture.md |
| Web Client 对话节点 | 注册 ConversationNodeDefinition + 键控渲染器 | architecture.md |
| 持久会话状态 | 扩展 SessionEventMap，从日志渲染/回放 | architecture.md |
| 会话标题 | 注册唯一 ctx.sessionTitle 提供方 | architecture.md |
| 同会话目标管理 | ctx.goals + agent/* 事件延续 | architecture.md |
| 分叉活跃会话 | ctx.sessions.fork(...) | architecture.md |
| 作用域限定单 agent | 用该 agent 的 agent.ctx | architecture.md |

## 能力接缝关键服务（capability-seams.md 生成图节选）

- 模型：ctx.llm（适配器注册表）；官方提供方 llm-deepseek（支持自定义 baseURL）、llm-pi-ai
- 工具：ctx.tools（注册表 + 受守卫的执行管线）；钩子点 tools/pre-execute（瀑布式策略层，可用 ctx.tools.guard() 做单调终局否决）、tools/execute、tools/post-execute、tools/result
- 技能：ctx.skills（提供方注册表）；官方 dsh-skill-filesystem
- 设置：ctx.settings（用户设置接缝）；官方 settings-file 提供方
- 凭据：ctx.credentials（凭据接缝）；官方 credentials-local（env/.env）
- 会话：ctx.sessions（内存存储）、ctx.sessionPersistence（jsonl/sqlite 提供方）、ctx.sessionQuery、ctx.sessionTitle、ctx.sessionProjections
- 预设：ctx.agentPresets（每会话 agent 组合）
- 计划：ctx.planMode（计划协作状态）
- 人机问答：ctx.userQuestions
- 命令：ctx.commands（人类命令注册表）
- 与外部工具桥接：packages/hooks 下含 hooks-codex、hooks-claude-code（线协议库）
- 程序化入口：packages/acp（自动化 ACP server）

## 客户端（浏览器侧）插件三注册面

来自 packages/client/AGENTS.md 的新插件清单，缺任一会在不同阶段失败：

1. 工程骨架：package.json（exports 含 . 与 ./client、dsh.client manifest）、tsconfig（extends tsconfig.base.client.json）、tsdown.client.ts、src/invariant.ts
2. 三处注册：tsconfig.client.json 聚合的 references 条目；packages/bundle/web-app/cordis.patch.yml 里的 dsh.client 行；packages/bundle/web-app/package.json 的依赖声明
3. UI 组合只经 ctx.slots.register / ctx.slots.inject；四类 props 共享（Runtime/RenderSlots/Store/inject face）；业务组件不得接触 ctx

## Cookbook 索引（docs/cookbook/）

- extension-cookbook.md：扩展插件形态总览（工具/钩子/UI/服务插件示例）
- adding-a-package.md：新包清单
- adding-a-tool.md：工具定义（defineTool、run_in_background 模式）
- adding-an-llm-adapter.md：LLM 适配器指南
- adding-a-conversation-node.md：对话节点
- adding-a-settings-card.md：设置卡片

## 与对标直接相关的落点（阶段 1 用）

- 回车行为（enterMode）：packages/client/ui-conversation 的 ComposerSubmissionPolicy + InputBar + EnterBehaviorRow；提交策略字段位于 submission-settings.ts
- Codex hook 桥：packages/hooks 的 hooks-codex
- MCP：packages/mcp
- 技能：packages/skill + dsh-skill-filesystem
- 模型：llm-deepseek 的 baseURL 配置（OpenAI 兼容端点验证点）
