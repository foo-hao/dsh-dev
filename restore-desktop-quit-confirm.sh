#!/bin/bash
# Rollback the Cmd+Q confirmation patch in the DSH Desktop plugin main.js.
# Handles both the original sync-dialog patch and the fixed async-dialog
# patch from apply-quit-confirm-fix.sh; restores the direct-exit behavior.
set -e
F="/Applications/DSH Desktop.app/Contents/Resources/app.asar.unpacked/lib/main.js"

python3 - "$F" <<'PY'
import sys

path = sys.argv[1]
src = open(path, encoding='utf-8').read()
src = src.replace('import { app, dialog } from "electron";', 'import { app } from "electron";')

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
PLAIN = '''	const beforeQuit = (event) => {
		event.preventDefault();
		requestQuit(0);
	};'''
if FIXED in src:
    src = src.replace(FIXED, PLAIN)
elif LEGACY in src:
    src = src.replace(LEGACY, PLAIN)
else:
    raise SystemExit('patch block not found (already restored?)')
open(path, 'w', encoding='utf-8').write(src)
print('main.js restored — restart DSH Desktop to apply')
PY
