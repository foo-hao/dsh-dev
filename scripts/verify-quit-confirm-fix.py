#!/usr/bin/env python3
"""Verify the DSH Desktop quit-confirm fix.

Static checks
  * the live app main.js carries the fixed async-dialog guard block and no
    longer contains the blocking showMessageBoxSync dialog;
  * the repo's apply / restore scripts still match the live block text.

Behavioral checks (in-memory simulation of the fixed before-quit handler)
  1. one Cmd+Q -> exactly one dialog -> confirm -> one requestQuit -> exit;
  2. a second Cmd+Q while the dialog is already on screen -> no second dialog;
  3. a second Cmd+Q during the (up to 5s) teardown after confirming -> no
     second dialog, exit proceeds;
  4. cancel leaves the app running, and a later Cmd+Q asks again.
"""
import sys
import asyncio
from pathlib import Path

APP_MAIN = Path("/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/lib/main.js")
REPO = Path(__file__).resolve().parent.parent
APPLY = REPO / "scripts" / "apply-quit-confirm-fix.sh"
RESTORE = REPO / "restore-desktop-quit-confirm.sh"

FIXED_BLOCK = '''	let quitConfirmed = false;
	let quitDialogOpen = false;
	const beforeQuit = (event) => {
		event.preventDefault();
		if (quitConfirmed) {
			requestQuit(0);
			return;
		}
		if (quitDialogOpen) return;
		quitDialogOpen = true;
		void dialog.showMessageBox({
			type: "question",
			buttons: ["退出", "取消"],
			defaultId: 1,
			cancelId: 1,
			message: "确定要退出 DSH Desktop 吗？",
			detail: "退出会停止正在运行的全部会话，未完成的工作将中断。"
		}).then(({ response }) => {
			quitDialogOpen = false;
			if (response !== 0) return;
			quitConfirmed = true;
			requestQuit(0);
		}, () => {
			quitDialogOpen = false;
			quitConfirmed = true;
			requestQuit(0);
		});
	};'''
LEGACY_BLOCK = '''	const beforeQuit = (event) => {
		event.preventDefault();
		const choice = dialog.showMessageBoxSync({
			type: "question",
			buttons: ["退出", "取消"],
			defaultId: 1,
			cancelId: 1,
			message: "确定要退出 DSH Desktop 吗？",
			detail: "退出会停止正在运行的全部会话，未完成的工作将中断。"
		});
		if (choice !== 0) return;
		requestQuit(0);
	};'''
PLAIN_BLOCK = '''	const beforeQuit = (event) => {
		event.preventDefault();
		requestQuit(0);
	};'''


def check_live_mainjs() -> None:
    if not APP_MAIN.exists():
        raise SystemExit(f"app main.js not found: {APP_MAIN}")
    src = APP_MAIN.read_text(encoding="utf-8")
    assert FIXED_BLOCK in src, "live main.js does not contain the fixed quit-confirm block"
    assert "showMessageBoxSync" not in src, "live main.js still contains a blocking sync dialog"
    print("[ok] live main.js carries the fixed async-dialog guard")


def check_scripts() -> None:
    apply_src = APPLY.read_text(encoding="utf-8")
    restore_src = RESTORE.read_text(encoding="utf-8")
    assert FIXED_BLOCK in apply_src and LEGACY_BLOCK in apply_src, "apply script block drift"
    assert FIXED_BLOCK in restore_src and LEGACY_BLOCK in restore_src and PLAIN_BLOCK in restore_src, "restore script block drift"
    print("[ok] apply/restore scripts embed the same blocks as the live patch")


class QuitFlow:
    """Re-implementation of the fixed before-quit handler for simulation."""

    def __init__(self, teardown_ms: int = 1000, answers=None):
        self.quitConfirmed = False
        self.quitDialogOpen = False
        self.dialogs = 0
        self.quits = 0
        self.exited = False
        self.pending = False
        self.teardown_ms = teardown_ms
        self.answers = list(answers or [])
        self.dialog_promise = None

    def on_before_quit(self):
        # event.preventDefault() always; then the fixed logic.
        if self.quitConfirmed:
            self.request_quit(0)
            return
        if self.quitDialogOpen:
            return
        self.quitDialogOpen = True
        self.dialogs += 1
        answer = self.answers.pop(0) if self.answers else 0
        self.dialog_promise = asyncio.create_task(self._resolve_dialog(answer))

    async def _resolve_dialog(self, answer):
        await asyncio.sleep(0.05)
        self.quitDialogOpen = False
        if answer != 0:
            return
        self.quitConfirmed = True
        self.request_quit(0)

    def request_quit(self, code):
        if self.pending:
            self.exited = True
            return
        self.quits += 1
        self.pending = True
        asyncio.create_task(self._teardown())

    async def _teardown(self):
        await asyncio.sleep(self.teardown_ms / 1000)
        self.exited = True


async def scenario_single_quit() -> None:
    f = QuitFlow(answers=[0])
    f.on_before_quit()            # Cmd+Q #1
    await asyncio.sleep(0.15)     # dialog resolves
    await asyncio.sleep(0.02)
    assert f.dialogs == 1, f"expected 1 dialog, got {f.dialogs}"
    assert f.quits == 1, f"expected 1 requestQuit, got {f.quits}"
    await asyncio.sleep(1.2)      # teardown finishes
    assert f.exited, "app did not exit"
    print("[ok] single Cmd+Q -> one dialog -> one exit")


async def scenario_second_quit_during_dialog() -> None:
    f = QuitFlow(answers=[0])
    f.on_before_quit()            # Cmd+Q #1 opens dialog
    f.on_before_quit()            # Cmd+Q #2 while dialog open
    await asyncio.sleep(0.15)
    assert f.dialogs == 1, f"second Cmd+Q raised another dialog: {f.dialogs}"
    print("[ok] Cmd+Q while dialog open does not raise a second dialog")


async def scenario_second_quit_during_teardown() -> None:
    f = QuitFlow(teardown_ms=500, answers=[0])
    f.on_before_quit()            # Cmd+Q #1 -> confirm -> teardown starts
    await asyncio.sleep(0.15)     # dialog confirmed
    f.on_before_quit()            # Cmd+Q #2 during teardown
    await asyncio.sleep(0.1)
    assert f.dialogs == 1, f"second Cmd+Q during teardown raised another dialog: {f.dialogs}"
    assert f.quits == 1, f"expected no second requestQuit, got {f.quits}"
    await asyncio.sleep(0.6)
    assert f.exited, "app did not exit after teardown"
    print("[ok] Cmd+Q during teardown is swallowed by the confirmed guard")


async def scenario_cancel_then_quit() -> None:
    f = QuitFlow(answers=[1, 0])  # cancel, then confirm
    f.on_before_quit()
    await asyncio.sleep(0.15)
    assert f.dialogs == 1 and f.quits == 0 and not f.exited, "cancel should keep the app running"
    f.on_before_quit()            # later Cmd+Q
    await asyncio.sleep(0.15)
    assert f.dialogs == 2 and f.quits == 1, "later Cmd+Q should ask again and confirm"
    print("[ok] cancel keeps app alive; a later Cmd+Q asks again")


async def main() -> None:
    check_live_mainjs()
    check_scripts()
    await scenario_single_quit()
    await scenario_second_quit_during_dialog()
    await scenario_second_quit_during_teardown()
    await scenario_cancel_then_quit()
    print()
    print("ALL CHECKS PASSED")


if __name__ == "__main__":
    asyncio.run(main())
