#!/bin/bash
# Apply the double-dialog fix to the DSH Desktop quit-confirm patch in
# lib/main.js. The fix (1) switches the confirmation from a blocking sync
# dialog to a non-blocking async dialog, so quit no longer runs a native
# modal loop on the main thread (the V8 crash context seen in
# ~/Library/Logs/DiagnosticReports/DSH\ Desktop-2026-08-20-104952.ips);
# and (2) arms a "confirmed"/"dialog open" guard so a second Cmd+Q while the
# dialog is already on screen, or during the up-to-5s Cordis teardown after
# confirming, cannot raise a second confirmation dialog.
set -e
F="/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/lib/main.js"

python3 - "$F" <<'PY'
import sys

path = sys.argv[1]
src = open(path, encoding='utf-8').read()

FIXED = '''	let quitConfirmed = false;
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
if FIXED in src:
    print('quit-confirm fix already applied — nothing to do')
    sys.exit(0)

LEGACY = '''	const beforeQuit = (event) => {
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
assert LEGACY in src, 'current quit-confirm patch block not found (already fixed or never patched?)'
open(path, 'w', encoding='utf-8').write(src.replace(LEGACY, FIXED))
print('main.js fixed — restart DSH Desktop to apply')
PY
