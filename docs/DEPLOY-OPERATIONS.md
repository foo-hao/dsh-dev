# DSH Desktop 本地部署与回滚操作

本工程除了向上游贡献代码，还会在本机把工作区构建产物部署到已安装的
DSH Desktop（`/Applications/DSH Desktop.app`），以便在真实桌面环境中验证功能。
本文档说明部署操作的两类改动，以及退出确认补丁的修复/回滚脚本的用途、用法与注意事项。

## 背景：部署改了什么

本地部署通常包含两类改动，都直接落在应用安装目录（属本地运维，**不入 git**）：

1. **lib 级部署**：把工作区构建出的 8 个包 lib 目录复制进应用内
   `app.asar.unpacked/node_modules/@deepseek-ai/<包名>/lib`。
   涉及包：`dsh`、`dsh-session-title`、`dsh-session-title-llm`、
   `dsh-session-title-first-prompt-llm`、`dsh-host-apiproxy`、
   `dsh-client-connection`、`dsh-client-runtime`、`dsh-client-ui-workspace`。
2. **就地补丁**：对应用内 JS 文件做就地修改，例如 `scripts/patch.js`、
   `scripts/fixcss.js`（模型选择 UI 改造），以及桌面端 `lib/main.js`
   的 Cmd+Q 退出确认补丁（含其双弹窗修复，见脚本三）。

仓库中只保存**辅助脚本**（部署/回滚工具），部署结果本身不回传 git。

## 部署前置：生成预部署快照

执行部署前，先把将被覆盖的 8 个包原 lib 目录备份到 `deploy-backup/`
（该目录已被 .gitignore 排除，仅存于本机，不会提交）。示例：

```bash
SRC=/Users/zhaoxs/Documents/4dsh/deepseek-harness/packages   # 按实际构建输出调整
for p in dsh dsh-session-title dsh-session-title-llm dsh-session-title-first-prompt-llm \
         dsh-host-apiproxy dsh-client-connection dsh-client-runtime dsh-client-ui-workspace; do
  mkdir -p "deploy-backup/$p"
  cp -R "$SRC/$p/lib" "deploy-backup/$p/"
done
```

> 若 `deploy-backup/` 被误删，**重新部署前必须先重建快照**，否则回滚脚本无法工作。

## 脚本一：deploy-restore.sh（回滚 lib 级部署）

- **用途**：把 8 个包的 lib 从 `deploy-backup/` 还原回应用，撤销一次 lib 级部署。
- **影响路径**：`/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/node_modules/@deepseek-ai/<包名>/lib`
- **用法**：`bash deploy-restore.sh`（脚本可执行，也可 `./deploy-restore.sh`）
- **行为**：
  1. 先校验 8 个备份目录是否齐全；任一缺失则**立即中止且不修改任何文件**；
  2. 逐一 `rm -rf` 目标 lib，再用备份 `cp -R` 还原；
  3. 输出 `RESTORED — restart DSH Desktop to apply`。
- **前置条件**：DSH Desktop 已退出（避免文件占用）；对应用目录有写权限；`deploy-backup/` 快照存在。
- **验证**：重启 DSH Desktop，确认相关功能恢复为部署前行为。

## 脚本三：apply-quit-confirm-fix.sh（修复退出确认双弹窗）

- **背景**：退出确认补丁存在两个真实缺陷——(1) 确认弹窗使用阻塞式
  `dialog.showMessageBoxSync`，退出时会在主线程跑原生模态循环，曾触发
  V8 致命崩溃（`~/Library/Logs/DiagnosticReports/DSH Desktop-2026-08-20-104952.ips`，
  主线程停在 `NSAlert runModal`），第一次退出尝试直接崩掉，用户只能再次退出，
  表现为“要弹两次窗才能退出”；(2) 用户确认后、Cordis 树完成销毁前
  （最长 5 秒），`before-quit` 监听仍保持武装，期间再次 Cmd+Q 会重新弹确认框。
- **修复内容**：把确认改为非阻塞的 `dialog.showMessageBox`（异步回调），
  避免退出时在 JS 主线程上跑模态循环；同时增加 `quitConfirmed` /
  `quitDialogOpen` 两个守卫，弹窗已打开或已确认退出后，后续 Cmd+Q 直接放行，
  不再出现第二个确认弹窗。
- **影响文件**：`/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/lib/main.js`
- **用法**：`bash scripts/apply-quit-confirm-fix.sh`
- **行为**：把带 `dialog.showMessageBoxSync` 的旧补丁块就地替换为异步+守卫版本；
  已修复时输出提示并不做改动（幂等）。旧补丁块不存在时断言失败，不会破坏文件。
- **前置条件**：DSH Desktop 已退出；`main.js` 存在且可写。
- **验证**：`python3 scripts/verify-quit-confirm-fix.py`（静态检查 + 行为模拟，
  覆盖单次退出、弹窗打开时二次 Cmd+Q、确认后销毁期间二次 Cmd+Q、取消后再次退出
  四种场景）；重启 DSH Desktop 后按 Cmd+Q，应只弹一次确认框并正常退出。

## 脚本二：restore-desktop-quit-confirm.sh（回滚退出确认补丁）

- **用途**：撤销桌面端 `lib/main.js` 中的 Cmd+Q 退出确认补丁，
  恢复为直接退出（不再弹「确定要退出 DSH Desktop 吗？」对话框）。
- **影响文件**：`/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/lib/main.js`
- **用法**：`bash restore-desktop-quit-confirm.sh`
- **行为**：用 python3 就地替换，把带确认弹窗的 `beforeQuit`（兼容旧同步版与
  脚本三修复后的异步+守卫版）恢复为直接 `requestQuit(0)`，并还原
  `import { app }` 声明。若两种补丁块都不存在（已还原或从未打过），
  脚本断言失败并退出，**不会破坏文件**。
- **前置条件**：DSH Desktop 已退出；`main.js` 存在且可写。
- **验证**：重启 DSH Desktop 后按 Cmd+Q，应立即退出、不再弹确认框。

## 回滚之后

- 重启 DSH Desktop 使改动生效。
- 如需重新部署：先重建 `deploy-backup/` 快照，再执行部署/补丁步骤。

## 与 git 的关系

- 上述两个回滚脚本及本文档进入 git 并推送到 GitHub，用于记录与复用；
- 应用目录内的部署改动、`deploy-backup/` 快照不入库（见 `.gitignore`）；
- 脚本内含本机绝对路径，定位是**本机运维工具**，不是面向通用分发的产品代码。
