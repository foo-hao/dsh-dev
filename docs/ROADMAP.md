# DSH 个人 Agent 系统路线图

> 目标读者：本项目成员。定位：决策记录 + 分阶段执行计划。
> 依据：DSH 官方架构文档、monorepo 源码结构与插件生态的实证检查。

## 目标

**短期（4–8 周）**：以 Codex 为对标基准，把 DSH 的能力打磨成熟。逐项对照 Codex 的成熟功能建立差距清单，通过官方能力、生态插件与自研插件逐项补齐，使 DSH 在同一批真实任务上达到同等成熟度。不替换 Codex，两者长期共存；本项目让 DSH 成为一条自主可控、能力对标 Codex 的第二跑道和插件试验场。

**中长期**：DSH 能力矩阵持续对标 Codex 演进；个人定制全部以插件形态沉淀；电脑操控层（GUI 自动化、应用连接器、自动化调度）作为 DSH 走向通用 agent 系统的深水区持续推进。该方向以 DSH 自身成熟度为目标，不以替换 Codex 为前提。

## 评估结论

两条目标成立，且共用同一底座：DSH 的"万物皆插件"架构正是为此设计。判断依据：

- **官方扩展点完备**：新增模型提供方注册 `ctx.llm` 适配器；新增模型可见能力注册 `ctx.tools`；新增 shell 后端注册 `ctx.shell`；每会话能力组合用 agent preset；会话事实用 SessionEvent；程序化客户端经官方 ACP server 接入。
- **与 Codex 的官方桥接已存在**：`packages/hooks` 含 Claude Code/Codex hook 桥接与线协议库；`packages/mcp` 提供 MCP 客户端；`packages/skill` 提供技能提供方注册。
- **模型接入通路明确**：官方 `llm-deepseek` 适配器支持自定义 baseURL（OpenAI 兼容协议）；OpenAI 直连按 `ctx.llm` 适配器接口补充一个适配插件即可。
- **生态规模可观**：GitHub `dsh-plugin` 主题下 6800+ 仓库、4500+ 带安装清单，含 Codex 历史导入（可续会话）、插件市场、TUI、视觉插件等；桌面端自带 `dsh plugin add` 安装通道与 profile 隔离。
- **自我改造能力内建**：`packages/self-modification` 允许 agent 检视并挂载自己的插件——长期"系统自我进化"目标与该代码库的方向一致。

## 核心策略

**一切定制以插件形态存在，不 fork 核心。** 官方处于 developer preview，接口会演进；自有代码挂官方扩展点、以 dsh-plugin 形态发布，随上游升级的维护成本最低。通用改进优先向上游提 PR，个人专属行为用插件实现。现有以 sed 补丁方式直接修改桌面端编译产物的定制（回车键行为），先迁移为本地构建的正确实现，再以 PR 形式回流上游。

## 分阶段路线

### 阶段 0：基础盘（本周）

1. 开发环境：Node 22.19+/24 与 pnpm 就位，`pnpm install && pnpm run build && pnpm dsh web` 跑通源码级 dev loop。
2. 精读官方 `docs/architecture.md`、`docs/development.md`、`docs/capability-seams.md`，建立"新行为往哪挂"的扩展点地图。
3. 回车键行为：上游已内置"忙碌时回车"设置（queue/steer），缺"空闲时回车=换行"（enterMode）；按上游规范补全该功能并以 PR 回流，本地构建先行启用。

验收：dev loop 跑通；扩展点地图成文；回车功能本地生效且 PR 提交。

### 阶段 1：Codex 对标差距分析（核心短期任务，4–8 周）

1. 建立 Codex ↔ DSH 能力对照矩阵：工具集、会话管理、沙箱与审批、hooks、MCP、skills、AGENTS.md 约定、后台任务、plan 模式、子 agent、GUI 交互、模型接入、历史导入导出。
2. 每项差距标注状态与策略：官方已具备（启用）/ 生态插件可补（安装评估）/ 需自研（插件化）/ 需上游（PR）。
3. 按"先启用、再安装、后自研"的顺序逐项关闭差距。

验收：差距清单全部关闭或明确排期；同一批真实任务双跑产出对比报告。

### 阶段 2：成熟度深水区

1. 模型接入验证：OpenAI 兼容 baseURL 通路，或 `ctx.llm` 适配器插件。
2. 会话互通：Codex 历史导入（dsh-chat-import）；codex exec 桥接双向派活——与 Codex 协作共存，而非替换。
3. 电脑操控层：computer-use/浏览器 MCP 服务器接入；自研 macOS 操控插件（辅助功能/AppleScript 执行器、应用连接器）。
4. 自动化迁移：现有 Codex automations 迁入 DSH 的 schedule/hooks 插件体系。
5. 入口统一：ACP server 对外暴露 agent；托盘/全局快捷键/CLI 作为日常入口。

验收：典型日常任务（文件整理、浏览器操作、跨应用工作流）在 DSH 内完成闭环。

### 阶段 3：长期演进

个人插件清单固化、随官方版本跟进；通用能力以 dsh-plugin 主题发布，回馈社区生态。

## 立即行动清单

- [x] 定位 Node（v24.14.0）与 corepack，确认可用
- [ ] `pnpm install && pnpm run build && pnpm dsh web` 跑通 dev loop
- [ ] 精读 architecture / development / capability-seams 三份文档
- [ ] 回车行为补全为上游 PR（本地构建先行）
- [ ] 产出 Codex ↔ DSH 差距清单
